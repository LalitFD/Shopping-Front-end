import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import Sidebar from "../Sidebar/Sidebar";
import Avatar from "../Avatar";
import End_Points, { BASE_URL } from "../../api/End_Points";
import { getAuthHeaders, getStoredUser } from "../../utils/helpers";
import "./Profile.css";

function Profile() {
  const navigate = useNavigate();
  const storedUser = getStoredUser();

  const [profile, setProfile] = useState(storedUser);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPost, setSelectedPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [loadingComments, setLoadingComments] = useState(false);

  useEffect(() => {
    const loadProfileData = async () => {
      try {
        const [profileRes, postsRes] = await Promise.allSettled([
          axios.get(`${BASE_URL}/profile`, {
            withCredentials: true,
            headers: getAuthHeaders()
          }),
          axios.get(End_Points.SINGLE_POST, {
            withCredentials: true,
            headers: getAuthHeaders()
          })
        ]);

        if (profileRes.status === "fulfilled" && profileRes.value.data?.userProfile) {
          const fresh = profileRes.value.data.userProfile;
          setProfile(fresh);
          sessionStorage.setItem(
            "Social-User",
            JSON.stringify({ ...fresh, token: storedUser?.token })
          );
        }
        if (postsRes.status === "fulfilled") {
          setPosts(postsRes.value.data?.posts || []);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    loadProfileData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openPostModal = async (post) => {
    setSelectedPost(post);
    setLoadingComments(true);
    try {
      const res = await axios.get(`${BASE_URL}/api/getComments/${post._id}`, {
        withCredentials: true,
        headers: getAuthHeaders()
      });
      setComments(res.data?.comments || []);
    } catch {
      setComments([]);
    } finally {
      setLoadingComments(false);
    }
  };

  const handleLike = async (postId, e) => {
    e.stopPropagation();
    try {
      await axios.put(
        `${BASE_URL}/api/like/${postId}`,
        {},
        { withCredentials: true, headers: getAuthHeaders() }
      );
      setPosts((prev) =>
        prev.map((post) => {
          if (post._id !== postId) return post;
          const liked = post.likes?.some((l) => (l.user?._id || l.user) === profile?._id);
          return {
            ...post,
            likes: liked
              ? post.likes.filter((l) => (l.user?._id || l.user) !== profile._id)
              : [...(post.likes || []), { user: profile._id }]
          };
        })
      );
    } catch {
      toast.error("Failed to update like");
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem("Social-User");
    navigate("/");
    window.location.reload();
  };

  return (
    <div className="app-shell">
      <Sidebar />

      <main className="app-main pf-page">
        <div className="pf-inner">
          <section className="pf-header-card">
            <div className="pf-avatar-wrap" onClick={() => navigate("/profileUpdate")} title="Change profile photo">
              <Avatar user={profile} size={96} />
              <span className="pf-avatar-edit">
                <i className="bi bi-camera-fill" />
              </span>
            </div>

            <div className="pf-info">
              <div className="pf-top-row">
                <div>
                  <div className="pf-username-row">
                    <h1>@{profile?.username || "user"}</h1>
                    {profile?.isVerified && <i className="bi bi-patch-check-fill" />}
                  </div>
                  <p className="pf-fullname">{profile?.name}</p>
                </div>

                <div className="pf-actions">
                  <button className="pf-btn-secondary" onClick={() => navigate("/editProfile")}>
                    Edit profile
                  </button>
                  <button className="pf-btn-ghost" onClick={handleLogout}>
                    Log out
                  </button>
                </div>
              </div>

              <div className="pf-stats">
                <div><strong>{posts.length}</strong><span>posts</span></div>
                <div onClick={() => navigate("/Notification")} style={{ cursor: "pointer" }}>
                  <strong>{profile?.followers?.length || 0}</strong><span>followers</span>
                </div>
                <div onClick={() => navigate("/Notification")} style={{ cursor: "pointer" }}>
                  <strong>{profile?.following?.length || 0}</strong><span>following</span>
                </div>
              </div>

              <p className="pf-bio">{profile?.bio || "No bio yet. Add one in Edit profile!"}</p>
            </div>
          </section>

          <section className="pf-posts-section">
            <div className="pf-section-head">
              <h2><i className="bi bi-grid-3x3" /> Posts</h2>
              <button className="pf-btn-primary" onClick={() => navigate("/createPost")}>
                <i className="bi bi-plus-lg" /> New Post
              </button>
            </div>

            {loading ? (
              <div className="pf-empty">Loading posts...</div>
            ) : posts.length === 0 ? (
              <div className="pf-empty">
                <i className="bi bi-camera" />
                <h3>Share your first post</h3>
                <p>Photos and videos you share will appear on your profile grid.</p>
                <button className="pf-btn-primary" onClick={() => navigate("/createPost")}>
                  Create Post
                </button>
              </div>
            ) : (
              <div className="pf-grid">
                {posts.map((post) => {
                  const media = post.media?.[0];
                  const liked = post.likes?.some((l) => (l.user?._id || l.user) === profile?._id);
                  return (
                    <div
                      key={post._id}
                      className="pf-tile"
                      onClick={() => openPostModal(post)}
                    >
                      {media?.type === "video" ? (
                        <video src={media.url} className="pf-tile-media" />
                      ) : (
                        <img src={media?.url} alt={post.caption || "Post"} className="pf-tile-media" />
                      )}
                      <div className="pf-tile-overlay">
                        <span onClick={(e) => handleLike(post._id, e)}>
                          <i className={`bi ${liked ? "bi-heart-fill text-like" : "bi-heart-fill"}`} />
                          {post.likes?.length || 0}
                        </span>
                        <span>
                          <i className="bi bi-chat-fill" />
                          {post.comments?.length || 0}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </main>

      {selectedPost && (
        <div className="pf-modal-backdrop" onClick={() => setSelectedPost(null)}>
          <div className="pf-modal" onClick={(e) => e.stopPropagation()}>
            <div className="pf-modal-media">
              {selectedPost.media?.[0]?.type === "video" ? (
                <video src={selectedPost.media[0].url} controls />
              ) : (
                <img src={selectedPost.media?.[0]?.url} alt={selectedPost.caption || "Post"} />
              )}
            </div>
            <div className="pf-modal-side">
              <div className="pf-modal-head">
                <div className="pf-modal-user">
                  <Avatar user={profile} size={34} />
                  <strong>@{profile?.username}</strong>
                </div>
                <button className="pf-modal-close" onClick={() => setSelectedPost(null)}>
                  <i className="bi bi-x-lg" />
                </button>
              </div>
              {selectedPost.caption && <p className="pf-modal-caption">{selectedPost.caption}</p>}
              <div className="pf-modal-comments">
                {loadingComments ? (
                  <p className="pf-muted">Loading comments...</p>
                ) : comments.length === 0 ? (
                  <p className="pf-muted">No comments yet.</p>
                ) : (
                  comments.map((c, idx) => (
                    <div key={c._id || idx} className="pf-comment-row">
                      <Avatar user={c.user} size={28} />
                      <div>
                        <strong>{c.user?.username || "user"}</strong> {c.text}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Profile;
