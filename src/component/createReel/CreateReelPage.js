import React, { useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import Sidebar from "../Sidebar/Sidebar";
import Avatar from "../Avatar";
import { BASE_URL } from "../../api/End_Points";
import { getAuthHeaders, getStoredUser } from "../../utils/helpers";
import "../createPost/Creat-Post.css";

function CreateReel() {
  const navigate = useNavigate();
  const user = getStoredUser();
  const [description, setDescription] = useState("");
  const [video, setVideo] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleVideoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setVideo(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!video || !description.trim()) {
      toast.warn("Please select a video and write a description");
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("description", description.trim());
      formData.append("video", video);

      await axios.post(`${BASE_URL}/reel/reels`, formData, {
        headers: { "Content-Type": "multipart/form-data", ...getAuthHeaders() },
        withCredentials: true
      });

      toast.success("Reel published!");
      navigate("/reel");
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed to upload reel");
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
            <h1>Create Reel</h1>
            <p>Upload a vertical clip to share on the Reels feed.</p>
          </div>

          <div className="composer-author">
            <Avatar user={user} size={42} />
            <div>
              <strong>{user?.name}</strong>
              <span>@{user?.username}</span>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="composer-form">
            <textarea
              placeholder="Write a description..."
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />

            {preview ? (
              <div className="composer-preview">
                <video src={preview} controls />
                <button
                  type="button"
                  className="composer-remove"
                  onClick={() => {
                    setVideo(null);
                    setPreview(null);
                  }}
                >
                  <i className="bi bi-x-lg" />
                </button>
              </div>
            ) : (
              <label className="composer-dropzone">
                <i className="bi bi-camera-reels" />
                <strong>Choose a video file</strong>
                <span>MP4, MOV, or WEBM</span>
                <input type="file" accept="video/*" hidden onChange={handleVideoChange} />
              </label>
            )}

            <div className="composer-actions">
              <button type="button" className="form-btn-ghost" onClick={() => navigate("/reel")}>
                Cancel
              </button>
              <button type="submit" className="form-btn-primary" disabled={loading}>
                {loading ? "Uploading..." : "Post Reel"}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}

export default CreateReel;
