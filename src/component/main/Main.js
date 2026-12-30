import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import Sidebar from "../Sidebar/Sidebar";
import Avatar from "../Avatar";
import End_Points, { BASE_URL } from "../../api/End_Points";
import { formatRelativeTime, getAuthHeaders, getStoredUser } from "../../utils/helpers";
import "./Main.css";

function Main() {
  const navigate = useNavigate();
  const userData = getStoredUser();

  const [stories, setStories] = useState([]);
  const [posts, setPosts] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [loadingPosts, setLoadingPosts] = useState(true);
  const [menuOpen, setMenuOpen] = useState(null);
  const [commentOpen, setCommentOpen] = useState(null);
  const [commentText, setCommentText] = useState({});
  const [submittingComment, setSubmittingComment] = useState(false);

  useEffect(() => {
    if (!userData?._id) {
      navigate("/log-in");
      return;
    }

    const fetchAll = async () => {
      try {
        const [storiesRes, postsRes, usersRes] = await Promise.allSettled([
          axios.get(End_Points.GET_STORIES),
          axios.get(End_Points.GET_ALL_POST),
          axios.get(End_Points.DISCOVER, {
            withCredentials: true,
            headers: getAuthHeaders()
          })
        ]);

        if (storiesRes.status === "fulfilled") {
          setStories(storiesRes.value.data || []);
        }
        if (postsRes.status === "fulfilled") {
          setPosts(postsRes.value.data?.posts || []);
        }
        if (usersRes.status === "fulfilled") {
          setSuggestions((usersRes.value.data?.users || []).slice(0, 5));
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoadingPosts(false);
      }
    };

    fetchAll();
  }, [navigate, userData?._id]);

  const groupedStories = Object.values(
    stories.reduce((acc, story) => {
      const authorId = story.author?._id;
      if (!authorId) return acc;
      if (!acc[authorId]) acc[authorId] = { author: story.author, stories: [] };
      acc[authorId].stories.push(story);
      return acc;
    }, {})
  );

  const isLikedByCurrentUser = (post) =>
    post.likes?.some((like) => (like.user?._id || like.user) === userData?._id) || false;

  const handleDelete = async (postId) => {
    try {
      await axios.delete(`${BASE_URL}/api/deletePost/${postId}`, {
        withCredentials: true,
        headers: getAuthHeaders()
      });
      setPosts((prev) => prev.filter((p) => p._id !== postId));
      setMenuOpen(null);
      toast.success("Post deleted");
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed to delete post");
    }
  };

  const handleLike = async (postId) => {
    try {
      await axios.put(
        `${BASE_URL}/api/like/${postId}`,
        {},
        { withCredentials: true, headers: getAuthHeaders() }
      );
      setPosts((prev) =>
        prev.map((post) => {
          if (post._id !== postId) return post;
          const liked = isLikedByCurrentUser(post);
          return {
            ...post,
            likes: liked
              ? post.likes.filter((l) => (l.user?._id || l.user) !== userData._id)
              : [...(post.likes || []), { user: userData._id }]
          };
        })
      );
    } catch {
      toast.error("Please sign in again to like posts");
    }
  };

  const handleCommentSubmit = async (e, postId) => {
    e.preventDefault();
    const text = (commentText[postId] || "").trim();
    if (!text) return;

    setSubmittingComment(true);
    try {
      const res = await axios.post(
        `${BASE_URL}/api/comment/${postId}`,
        { text },
        { withCredentials: true, headers: getAuthHeaders() }
      );
      if (res.data?.comments) {
        setPosts((prev) =>
          prev.map((p) => (p._id === postId ? { ...p, comments: res.data.comments } : p))
        );
      }
      setCommentText((prev) => ({ ...prev, [postId]: "" }));
      toast.success("Comment posted");
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed to add comment");
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleFollowToggle = async (targetId) => {
    try {
      const res = await axios.post(
        `${End_Points.FOLLOW}${targetId}`,
        {},
        { withCredentials: true, headers: getAuthHeaders() }
      );
      setSuggestions((prev) =>
        prev.map((u) =>
          u._id === targetId ? { ...u, isFollowed: res.data.isFollowed ?? !u.isFollowed } : u
        )
      );
      toast.success(res.data.message || "Updated");
    } catch {
      toast.error("Could not update follow status");
    }
  };

  if (!userData) return null;

  return (
    <div className="app-shell">
      <Sidebar />

      <main className="app-main feed-layout">
        <div className="feed-column">
          {/* Stories Strip */}
          <section className="stories-bar" aria-label="Stories">
            <button className="story-tile" onClick={() => navigate("/createStory")}>
              <div className="story-ring-add">
                <i className="bi bi-plus-lg" />
              </div>
              <span className="story-name">Your story</span>
            </button>

            {groupedStories.map(({ author }) => (
              <button
                key={author._id}
                className="story-tile"
                onClick={() => navigate(`/user-stories/${author._id}`)}
              >
                <div className="story-ring">
                  <div className="story-ring-inner">
                    <Avatar user={author} size={56} border="none" />
                  </div>
                </div>
                <span className="story-name">{(author.name || author.username).split(" ")[0]}</span>
              </button>
            ))}
          </section>

          {/* Feed Posts */}
          {loadingPosts ? (
            <div className="feed-loading">Loading your feed...</div>
          ) : posts.length === 0 ? (
            <div className="feed-empty">
              <i className="bi bi-images" />
              <h3>No posts yet</h3>
              <p>Be the first to share a photo or video with your network.</p>
              <button className="lp-btn-primary" onClick={() => navigate("/createPost")}>
                Create Post
              </button>
            </div>
          ) : (
            <div className="feed-list">
              {posts.map((post) => {
                const liked = isLikedByCurrentUser(post);
                const media = post.media?.[0];
                const isOwner = post.author?._id === userData._id;
                const isCommentsOpen = commentOpen === post._id;

                return (
                  <article key={post._id} className="post-card">
                    <header className="post-head">
                      <div className="post-author">
                        <Avatar user={post.author} size={40} />
                        <div className="post-author-meta">
                          <div className="post-author-row">
                            <strong>{post.author?.username || post.author?.name || "user"}</strong>
                            {post.author?.isVerified && (
                              <i className="bi bi-patch-check-fill post-verified" title="Verified" />
                            )}
                          </div>
                          <span>{formatRelativeTime(post.createdAt)}</span>
                        </div>
                      </div>

                      {isOwner && (
                        <div className="post-menu-wrap">
                          <button
                            className="post-icon-btn"
                            onClick={() => setMenuOpen(menuOpen === post._id ? null : post._id)}
                            aria-label="Post options"
                          >
                            <i className="bi bi-three-dots" />
                          </button>
                          {menuOpen === post._id && (
                            <div className="post-dropdown">
                              <button onClick={() => handleDelete(post._id)}>
                                <i className="bi bi-trash3" /> Delete post
                              </button>
                            </div>
                          )}
                        </div>
                      )}
                    </header>

                    {media && (
                      <div className="post-media-box">
                        {media.type === "video" ? (
                          <video controls className="post-media-el">
                            <source src={media.url} type="video/mp4" />
                          </video>
                        ) : (
                          <img src={media.url} alt={post.caption || "Post"} className="post-media-el" />
                        )}
                      </div>
                    )}

                    <div className="post-actions-bar">
                      <button
                        className={`post-action-btn ${liked ? "liked" : ""}`}
                        onClick={() => handleLike(post._id)}
                      >
                        <i className={`bi ${liked ? "bi-heart-fill" : "bi-heart"}`} />
                        <span>{post.likes?.length || 0}</span>
                      </button>

                      <button
                        className={`post-action-btn ${isCommentsOpen ? "active" : ""}`}
                        onClick={() => setCommentOpen(isCommentsOpen ? null : post._id)}
                      >
                        <i className="bi bi-chat" />
                        <span>{post.comments?.length || 0}</span>
                      </button>

                      <button
                        className="post-action-btn"
                        onClick={() => {
                          navigator.clipboard?.writeText(window.location.href);
                          toast.info("Link copied");
                        }}
                        aria-label="Share"
                      >
                        <i className="bi bi-send" />
                      </button>
                    </div>

                    <div className="post-body">
                      {post.caption && (
                        <p className="post-caption">
                          <strong>{post.author?.username || "user"}</strong> {post.caption}
                        </p>
                      )}

                      {post.tags?.length > 0 && (
                        <div className="post-tags">
                          {post.tags.map((tag) => (
                            <span key={tag}>#{tag}</span>
                          ))}
                        </div>
                      )}

                      {!isCommentsOpen && post.comments?.length > 0 && (
                        <button
                          className="post-view-comments"
                          onClick={() => setCommentOpen(post._id)}
                        >
                          View all {post.comments.length} comment{post.comments.length > 1 ? "s" : ""}
                        </button>
                      )}
                    </div>

                    {isCommentsOpen && (
                      <div className="post-comments-drawer">
                        <div className="post-comments-list">
                          {post.comments?.length > 0 ? (
                            post.comments.map((c, idx) => (
                              <div key={c._id || idx} className="post-comment-item">
                                <Avatar user={c.user} size={28} />
                                <div>
                                  <strong>{c.user?.username || c.user?.name || "user"}</strong>{" "}
                                  <span>{c.text}</span>
                                </div>
                              </div>
                            ))
                          ) : (
                            <p className="post-no-comments">No comments yet. Start the conversation!</p>
                          )}
                        </div>

                        <form
                          className="post-comment-form"
                          onSubmit={(e) => handleCommentSubmit(e, post._id)}
                        >
                          <input
                            type="text"
                            placeholder="Write a comment..."
                            value={commentText[post._id] || ""}
                            onChange={(e) =>
                              setCommentText((prev) => ({ ...prev, [post._id]: e.target.value }))
                            }
                          />
                          <button type="submit" disabled={submittingComment}>
                            Post
                          </button>
                        </form>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Sidebar */}
        <aside className="feed-right">
          <div className="right-profile-card" onClick={() => navigate("/profile")}>
            <Avatar user={userData} size={46} />
            <div className="right-profile-meta">
              <strong>{userData.name}</strong>
              <span>@{userData.username}</span>
            </div>
            <button
              className="right-switch-btn"
              onClick={(e) => {
                e.stopPropagation();
                navigate("/profile");
              }}
            >
              View
            </button>
          </div>

          <div className="right-panel">
            <div className="right-panel-head">
              <h3>Suggested for you</h3>
              <button onClick={() => navigate("/discover")}>See all</button>
            </div>

            <div className="suggestion-list">
              {suggestions.length === 0 ? (
                <p className="suggestion-empty">No suggestions right now.</p>
              ) : (
                suggestions.map((u) => (
                  <div key={u._id} className="suggestion-row">
                    <div className="suggestion-user">
                      <Avatar user={u} size={38} />
                      <div className="suggestion-meta">
                        <strong>{u.name}</strong>
                        <span>@{u.username}</span>
                      </div>
                    </div>
                    <button
                      className={`suggestion-follow-btn ${u.isFollowed ? "following" : ""}`}
                      onClick={() => handleFollowToggle(u._id)}
                    >
                      {u.isFollowed ? "Following" : "Follow"}
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          <button className="right-msg-cta" onClick={() => navigate("/Message")}>
            <i className="bi bi-chat-dots-fill" />
            <span>Open Messages</span>
            <i className="bi bi-arrow-right ms-auto" />
          </button>

          <p className="right-footer">
            About · Privacy · Terms · Help · © {new Date().getFullYear()} Social.
          </p>
        </aside>
      </main>
    </div>
  );
}

export default Main;
