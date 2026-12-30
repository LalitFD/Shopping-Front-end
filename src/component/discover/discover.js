import { useEffect, useState } from "react";
import Sidebar from "../Sidebar/Sidebar";
import Avatar from "../Avatar";
import axios from "axios";
import { toast } from "react-toastify";
import End_Points from "../../api/End_Points";
import { getAuthHeaders } from "../../utils/helpers";
import "./discover.css";

function Discover() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [followLoading, setFollowLoading] = useState(null);

  const fetchUsers = async (searchTerm = "") => {
    try {
      setLoading(true);
      const res = await axios.get(End_Points.DISCOVER, {
        params: searchTerm.trim() ? { query: searchTerm.trim() } : {},
        withCredentials: true,
        headers: getAuthHeaders()
      });
      setResults(res.data?.users || []);
    } catch (err) {
      toast.error(err.response?.data?.error || "Could not load users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers("");
  }, []);

  const handleFollow = async (userId) => {
    try {
      setFollowLoading(userId);
      const res = await axios.post(
        `${End_Points.FOLLOW}${userId}`,
        {},
        { withCredentials: true, headers: getAuthHeaders() }
      );
      toast.success(res.data.message || "Updated");
      setResults((prev) =>
        prev.map((u) =>
          u._id === userId ? { ...u, isFollowed: res.data.isFollowed ?? !u.isFollowed } : u
        )
      );
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed to update follow status");
    } finally {
      setFollowLoading(null);
    }
  };

  return (
    <div className="app-shell">
      <Sidebar />

      <main className="app-main discover-page">
        <div className="discover-inner">
          <header className="discover-head">
            <h1>Discover People</h1>
            <p>Find creators, friends, and builders across Social.</p>
          </header>

          <form
            className="discover-search"
            onSubmit={(e) => {
              e.preventDefault();
              fetchUsers(query);
            }}
          >
            <i className="bi bi-search" />
            <input
              type="text"
              placeholder="Search by name, @username, or bio..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            {query && (
              <button
                type="button"
                className="discover-clear"
                onClick={() => {
                  setQuery("");
                  fetchUsers("");
                }}
              >
                <i className="bi bi-x-lg" />
              </button>
            )}
            <button type="submit" className="discover-submit" disabled={loading}>
              Search
            </button>
          </form>

          {loading ? (
            <div className="discover-state">Loading people...</div>
          ) : results.length === 0 ? (
            <div className="discover-state">
              <i className="bi bi-people" />
              <p>No users matched your search.</p>
            </div>
          ) : (
            <div className="discover-grid">
              {results.map((user) => (
                <div key={user._id} className="discover-card">
                  <div className="discover-card-top">
                    <Avatar user={user} size={56} />
                    <button
                      onClick={() => handleFollow(user._id)}
                      disabled={followLoading === user._id}
                      className={`discover-follow-btn ${user.isFollowed ? "following" : ""}`}
                    >
                      {followLoading === user._id
                        ? "..."
                        : user.isFollowed
                        ? "Following"
                        : "Follow"}
                    </button>
                  </div>

                  <div className="discover-card-body">
                    <div className="discover-name-row">
                      <h3>{user.name}</h3>
                      {user.isVerified && <i className="bi bi-patch-check-fill" />}
                    </div>
                    <span className="discover-handle">@{user.username}</span>
                    <p className="discover-bio">{user.bio || "New on Social."}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default Discover;
