import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import Sidebar from "../Sidebar/Sidebar";
import Avatar from "../Avatar";
import End_Points from "../../api/End_Points";
import { getAuthHeaders, getStoredUser } from "../../utils/helpers";
import "./Creat-Post.css";

function CreatePost() {
  const navigate = useNavigate();
  const userData = getStoredUser();

  const [caption, setCaption] = useState("");
  const [media, setMedia] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setMedia(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!media) {
      toast.warn("Please select an image or video");
      return;
    }
    if (!caption.trim()) {
      toast.warn("Please add a caption");
      return;
    }
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("media", media);
      formData.append("caption", caption.trim());

      await axios.post(End_Points.CREATE_POST, formData, {
        withCredentials: true,
        headers: { "Content-Type": "multipart/form-data", ...getAuthHeaders() }
      });

      toast.success("Post published!");
      navigate("/Main");
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed to publish post");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-shell">
      <Sidebar />
      <main className="app-main form-page-wrap">
        <div className="composer-card">
          <div className="composer-head">
            <h1>Create Post</h1>
            <p>Share a photo or video with your followers.</p>
          </div>

          <div className="composer-author">
            <Avatar user={userData} size={42} />
            <div>
              <strong>{userData?.name}</strong>
              <span>@{userData?.username}</span>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="composer-form">
            <textarea
              placeholder="Write a caption for your post..."
              rows={3}
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              disabled={loading}
            />

            {previewUrl ? (
              <div className="composer-preview">
                {media?.type?.startsWith("video/") ? (
                  <video src={previewUrl} controls />
                ) : (
                  <img src={previewUrl} alt="Preview" />
                )}
                <button
                  type="button"
                  className="composer-remove"
                  onClick={() => {
                    setMedia(null);
                    setPreviewUrl(null);
                  }}
                >
                  <i className="bi bi-x-lg" />
                </button>
              </div>
            ) : (
              <label className="composer-dropzone">
                <i className="bi bi-cloud-arrow-up" />
                <strong>Click to upload photo or video</strong>
                <span>JPG, PNG, WEBP, or MP4</span>
                <input
                  type="file"
                  accept="image/*,video/*"
                  hidden
                  onChange={handleFileChange}
                  disabled={loading}
                />
              </label>
            )}

            <div className="composer-actions">
              <button type="button" className="form-btn-ghost" onClick={() => navigate("/Main")}>
                Cancel
              </button>
              <button type="submit" className="form-btn-primary" disabled={loading}>
                {loading ? "Publishing..." : "Publish Post"}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}

export default CreatePost;
