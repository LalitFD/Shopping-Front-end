import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import Sidebar from "../Sidebar/Sidebar";
import End_Points from "../../api/End_Points";
import { getAuthHeaders, getStoredUser } from "../../utils/helpers";
import "./EditProfile.css";

function EditProfile() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [bio, setBio] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const userData = getStoredUser();
    if (userData) {
      setName(userData.name || "");
      setUsername(userData.username || "");
      setBio(userData.bio || "");
    }
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !username.trim()) {
      toast.error("Name and username are required");
      return;
    }

    try {
      setLoading(true);
      const res = await axios.put(
        End_Points.EDIT_PROFILE,
        { name: name.trim(), username: username.trim(), bio: bio.trim() },
        { withCredentials: true, headers: getAuthHeaders() }
      );

      const current = getStoredUser() || {};
      const updatedUser = res.data.updatedUser || res.data.user;
      sessionStorage.setItem(
        "Social-User",
        JSON.stringify({ ...current, ...updatedUser, token: current.token })
      );

      toast.success("Profile updated!");
      navigate("/profile");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update profile");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-shell">
      <Sidebar />
      <main className="app-main form-page-wrap">
        <div className="form-card">
          <div className="form-card-head">
            <button className="form-back-btn" onClick={() => navigate("/profile")}>
              <i className="bi bi-arrow-left" />
            </button>
            <div>
              <h1>Edit Profile</h1>
              <p>Update how others see you across Social.</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="form-stack">
            <label className="form-field">
              <span>Full name</span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your full name"
                required
              />
            </label>

            <label className="form-field">
              <span>Username</span>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="username"
                required
              />
            </label>

            <label className="form-field">
              <div className="form-label-row">
                <span>Bio</span>
                <small>{bio.length}/150</small>
              </div>
              <textarea
                rows={4}
                maxLength={150}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Tell people a little about yourself..."
              />
            </label>

            <div className="form-actions">
              <button type="button" className="form-btn-ghost" onClick={() => navigate("/profile")}>
                Cancel
              </button>
              <button type="submit" className="form-btn-primary" disabled={loading}>
                {loading ? "Saving..." : "Save changes"}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}

export default EditProfile;
