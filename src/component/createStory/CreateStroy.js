import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import Sidebar from "../Sidebar/Sidebar";
import Avatar from "../Avatar";
import End_Points from "../../api/End_Points";
import { getAuthHeaders, getStoredUser } from "../../utils/helpers";
import "../createPost/Creat-Post.css";

function CreateStory() {
  const userData = getStoredUser();
  const navigate = useNavigate();

  const [type, setType] = useState("image");
  const [duration, setDuration] = useState(10);
  const [media, setMedia] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setMedia(file);
    setType(file.type.startsWith("video/") ? "video" : "image");
    setPreview(URL.createObjectURL(file));
  };

    const handleSubmit = async (e) => {
      e.preventDefault();
      if (!media) {
        toast.warn("Please select a media file");
        return;
      }

      setLoading(true);
      try {
        const formData = new FormData();
        formData.append("media", media);
        formData.append("type", type);
        formData.append("duration", duration);

        await axios.post(End_Points.CREATE_STORY, formData, {
          withCredentials: true,
          headers: { "Content-Type": "multipart/form-data", ...getAuthHeaders() }
        });

        toast.success("Story shared!");
        navigate("/Main");
      } catch (err) {
        toast.error(err.response?.data?.error || "Failed to create story");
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
                <h1>Create Story</h1>
                <p>Stories stay live for 24 hours.</p>
              </div>

                    <div className="composer-author">
                      <Avatar user={userData} size={42} />
                      <div>
                        <strong>{userData?.name}</strong>
                        <span>@{userData?.username}</span>
                      </div>
                    </div>

                    <form onSubmit={handleSubmit} className="composer-form">
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                        <label className="form-field">
                          <span>Type</span>
                          <select value={type} onChange={(e) => setType(e.target.value)}>
                            <option value="image">Image</option>
                            <option value="video">Video</option>
                          </select>
                        </label>

                        <label className="form-field">
                          <span>Duration (seconds)</span>
                          <input
                            type="number"
                            min="5"
                            max="30"
                            value={duration}
                            onChange={(e) => setDuration(e.target.value)}
                          />
                        </label>
                      </div>

                        {preview ? (
                          <div className="composer-preview">
                            {type === "video" ? (
                              <video src={preview} controls />
                            ) : (
                              <img src={preview} alt="Story preview" />
                            )}
                            <button
                              type="button"
                              className="composer-remove"
                              onClick={() => {
                                setMedia(null);
                                setPreview(null);
                              }}
                            >
                              <i className="bi bi-x-lg" />
                            </button>
                          </div>
                        ) : (
                          <label className="composer-dropzone">
                            <i className="bi bi-clock-history" />
                            <strong>Upload a story photo or clip</strong>
                            <span>Visible for 24 hours</span>
                            <input type="file" accept="image/*,video/*" hidden onChange={handleFileChange} />
                          </label>
                        )}

                      <div className="composer-actions">
                        <button type="button" className="form-btn-ghost" onClick={() => navigate("/Main")}>
                          Cancel
                        </button>
                        <button type="submit" className="form-btn-primary" disabled={loading}>
                          {loading ? "Sharing..." : "Share Story"}
                        </button>
                      </div>
                    </form>
                  </div>
              </main>
            </div>
            );
}

            export default CreateStory;
