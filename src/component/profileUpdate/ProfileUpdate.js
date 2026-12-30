import React, { useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import Sidebar from "../Sidebar/Sidebar";
import End_Points from "../../api/End_Points";
import { getAuthHeaders, getStoredUser } from "../../utils/helpers";
import "../editProfile/EditProfile.css";

function ProfileUpdate() {
  const navigate = useNavigate();
  const [selectedFile, setSelectedFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [isUploading, setIsUploading] = useState(false);

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error("File size must be under 5MB");
      return;
    }
    setSelectedFile(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleUpdate = async () => {
    if (!selectedFile) {
      toast.warning("Please select an image");
      return;
    }
    setIsUploading(true);
    const formData = new FormData();
    formData.append("imageName", selectedFile);

    try {
      const res = await axios.post(End_Points.PROFILE_UPDATE, formData, {
        headers: { "Content-Type": "multipart/form-data", ...getAuthHeaders() },
        withCredentials: true
      });

      const current = getStoredUser() || {};
      const next = {
        ...current,
        profile: { ...(current.profile || {}), imageName: res.data.imageName }
      };
      sessionStorage.setItem("Social-User", JSON.stringify(next));

      toast.success("Profile photo updated!");
      navigate("/profile");
    } catch {
      toast.error("Failed to update profile photo");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="app-shell">
      <Sidebar />
      <main className="app-main form-page-wrap">
        <div className="form-card" style={{ textAlign: "center" }}>
          <div className="form-card-head" style={{ textAlign: "left" }}>
            <button className="form-back-btn" onClick={() => navigate("/profile")}>
              <i className="bi bi-arrow-left" />
            </button>
            <div>
              <h1>Update Profile Photo</h1>
              <p>Choose a JPG, PNG, or GIF under 5MB.</p>
            </div>
          </div>

          <div
            style={{
              width: 140,
              height: 140,
              borderRadius: "50%",
              margin: "0 auto 1.5rem",
              background: "var(--surface)",
              border: "2px dashed var(--border-strong)",
              overflow: "hidden",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "var(--text-muted)"
            }}
          >
            {preview ? (
              <img src={preview} alt="Preview" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            ) : (
              <i className="bi bi-image" style={{ fontSize: "2rem" }} />
            )}
          </div>

          <label className="form-btn-ghost" style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
            <i className="bi bi-upload" />
            {selectedFile ? selectedFile.name : "Choose image"}
            <input type="file" accept="image/*" hidden onChange={handleFileChange} disabled={isUploading} />
          </label>

          <div className="form-actions" style={{ justifyContent: "center", marginTop: "2rem" }}>
            <button className="form-btn-ghost" onClick={() => navigate("/profile")} disabled={isUploading}>
              Cancel
            </button>
            <button
              className="form-btn-primary"
              onClick={handleUpdate}
              disabled={!selectedFile || isUploading}
            >
              {isUploading ? "Uploading..." : "Save photo"}
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}

export default ProfileUpdate;
