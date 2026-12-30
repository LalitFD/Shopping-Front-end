import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import Avatar from "../Avatar";
import { BASE_URL } from "../../api/End_Points";
import { getAuthHeaders, getStoredUser } from "../../utils/helpers";

function Story() {
  const { userId } = useParams();
  const navigate = useNavigate();
  const userData = getStoredUser();

  const [userStories, setUserStories] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [timeLeft, setTimeLeft] = useState(10);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const fetchUserStories = async () => {
      try {
        const res = await fetch(`${BASE_URL}/story/stories/user/${userId}`);
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          setUserStories(data);
          setTimeLeft(data[0]?.media?.duration || 10);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    if (userId) fetchUserStories();
    else setLoading(false);
  }, [userId]);

  const currentStory = userStories[currentIndex];

  useEffect(() => {
    if (!currentStory) return;
    const duration = currentStory?.media?.duration || 10;
    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        const next = prev - 0.1;
        setProgress(Math.min(100, ((duration - next) / duration) * 100));
        if (next <= 0) {
          if (currentIndex < userStories.length - 1) {
            setCurrentIndex((i) => i + 1);
            setProgress(0);
            return userStories[currentIndex + 1]?.media?.duration || 10;
          }
          navigate("/Main");
          return 0;
        }
        return next;
      });
    }, 100);
    return () => clearInterval(interval);
  }, [currentStory, currentIndex, userStories, navigate]);

  const handleDelete = async () => {
    if (!currentStory?._id) return;
    try {
      await axios.delete(`${BASE_URL}/story/stories/${currentStory._id}`, {
        withCredentials: true,
        headers: getAuthHeaders()
      });
      toast.success("Story deleted");
      const remaining = userStories.filter((s) => s._id !== currentStory._id);
      if (remaining.length === 0) navigate("/Main");
      else {
        setUserStories(remaining);
        setCurrentIndex(Math.min(currentIndex, remaining.length - 1));
      }
    } catch {
      toast.error("Failed to delete story");
    }
  };

  if (loading) {
    return (
      <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", background: "#08090c", color: "#9ca3af" }}>
        Loading story...
      </div>
    );
  }

  if (!currentStory) {
    return (
      <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", background: "#08090c", color: "#9ca3af", gap: 16 }}>
        <div style={{ textAlign: "center" }}>
          <p>No active stories found.</p>
          <button
            onClick={() => navigate("/Main")}
            style={{ padding: "8px 16px", borderRadius: 10, border: "none", background: "#22c55e", color: "#052e16", fontWeight: 700, cursor: "pointer" }}
          >
            Back to Feed
          </button>
        </div>
      </div>
    );
  }

  const rawUrl = currentStory.media?.url || "";
  const mediaUrl = /^https?:\/\//i.test(rawUrl) ? rawUrl : `${BASE_URL}${rawUrl}`;
  const canDelete = currentStory.author?._id === userData?._id;

  return (
    <div style={{ position: "fixed", inset: 0, background: "#050608", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 2000 }}>
      <div style={{ position: "relative", width: "min(440px, 95vw)", height: "min(88vh, 760px)", borderRadius: 20, overflow: "hidden", background: "#000", border: "1px solid rgba(255,255,255,0.12)" }}>
        {/* Progress */}
        <div style={{ position: "absolute", top: 12, left: 12, right: 12, display: "flex", gap: 4, zIndex: 10 }}>
          {userStories.map((_, idx) => (
            <div key={idx} style={{ flex: 1, height: 3, borderRadius: 4, background: "rgba(255,255,255,0.28)", overflow: "hidden" }}>
              <div
                style={{
                  height: "100%",
                  background: "#fff",
                  width: idx < currentIndex ? "100%" : idx === currentIndex ? `${progress}%` : "0%"
                }}
              />
            </div>
          ))}
        </div>

        {/* Header */}
        <div style={{ position: "absolute", top: 26, left: 14, right: 14, display: "flex", alignItems: "center", justifyContent: "space-between", zIndex: 10 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, color: "#fff" }}>
            <Avatar user={currentStory.author} size={36} />
            <div>
              <strong style={{ display: "block", fontSize: "0.9rem" }}>{currentStory.author?.name || "User"}</strong>
              <span style={{ fontSize: "0.74rem", opacity: 0.78 }}>{Math.ceil(timeLeft)}s left</span>
            </div>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            {canDelete && (
              <button
                onClick={handleDelete}
                style={{ width: 34, height: 34, borderRadius: "50%", border: "none", background: "rgba(0,0,0,0.55)", color: "#f87171", cursor: "pointer" }}
                title="Delete story"
              >
                <i className="bi bi-trash3" />
              </button>
            )}
            <button
              onClick={() => navigate("/Main")}
              style={{ width: 34, height: 34, borderRadius: "50%", border: "none", background: "rgba(0,0,0,0.55)", color: "#fff", cursor: "pointer" }}
              title="Close"
            >
              <i className="bi bi-x-lg" />
            </button>
          </div>
        </div>

        {/* Media */}
        {currentStory.media?.type === "video" ? (
          <video src={mediaUrl} autoPlay controls style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        ) : (
          <img src={mediaUrl} alt="Story" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        )}

        {/* Click zones */}
        {currentIndex > 0 && (
          <button
            onClick={() => {
              setCurrentIndex((i) => i - 1);
              setProgress(0);
              setTimeLeft(userStories[currentIndex - 1]?.media?.duration || 10);
            }}
            style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", width: 36, height: 36, borderRadius: "50%", border: "none", background: "rgba(0,0,0,0.5)", color: "#fff", cursor: "pointer" }}
          >
            <i className="bi bi-chevron-left" />
          </button>
        )}
        {currentIndex < userStories.length - 1 && (
          <button
            onClick={() => {
              setCurrentIndex((i) => i + 1);
              setProgress(0);
              setTimeLeft(userStories[currentIndex + 1]?.media?.duration || 10);
            }}
            style={{ position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)", width: 36, height: 36, borderRadius: "50%", border: "none", background: "rgba(0,0,0,0.5)", color: "#fff", cursor: "pointer" }}
          >
            <i className="bi bi-chevron-right" />
          </button>
        )}
      </div>
    </div>
  );
}

export default Story;
