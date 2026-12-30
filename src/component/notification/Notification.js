import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../Sidebar/Sidebar";
import Avatar from "../Avatar";
import axios from "axios";
import { BASE_URL } from "../../api/End_Points";
import { getAuthHeaders } from "../../utils/helpers";
import "./Notification.css";

function Notification() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("followers");
  const [data, setData] = useState({ followers: [], following: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios
      .get(`${BASE_URL}/connection`, { withCredentials: true, headers: getAuthHeaders() })
      .then((res) => setData(res.data || { followers: [], following: [] }))
      .catch((err) => console.error("Error fetching connections:", err))
      .finally(() => setLoading(false));
  }, []);

  const currentList = data[activeTab] || [];

  return (
    <div className="app-shell">
      <Sidebar />

      <main className="app-main conn-page">
        <div className="conn-inner">
          <header className="conn-head">
            <h1>Connections</h1>
            <p>Track your followers and the people you follow.</p>
          </header>

          <div className="conn-stats">
            <div className="conn-stat-card">
              <strong>{data.followers?.length || 0}</strong>
              <span>Followers</span>
            </div>
            <div className="conn-stat-card">
              <strong>{data.following?.length || 0}</strong>
              <span>Following</span>
            </div>
          </div>

          <div className="conn-tabs">
            {["followers", "following"].map((type) => (
              <button
                key={type}
                className={`conn-tab ${activeTab === type ? "active" : ""}`}
                onClick={() => setActiveTab(type)}
              >
                {type.charAt(0).toUpperCase() + type.slice(1)} ({data[type]?.length || 0})
              </button>
            ))}
          </div>

          <div className="conn-list">
            {loading ? (
              <div className="conn-empty">Loading connections...</div>
            ) : currentList.length === 0 ? (
              <div className="conn-empty">
                <i className="bi bi-people" />
                <p>No {activeTab} yet.</p>
              </div>
            ) : (
              currentList.map((user) => (
                <div key={user._id} className="conn-card">
                  <Avatar user={user} size={46} />
                  <div className="conn-card-meta">
                    <div className="conn-name-row">
                      <strong>{user.name}</strong>
                      {user.isVerified && <i className="bi bi-patch-check-fill" />}
                    </div>
                    <span>@{user.username}</span>
                  </div>
                  <button className="conn-msg-btn" onClick={() => navigate("/Message")}>
                    <i className="bi bi-chat-dots" /> Message
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default Notification;
