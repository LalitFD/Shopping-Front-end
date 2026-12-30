import React, { useState, useRef, useEffect } from "react";
import { Play, Heart, Volume2, VolumeX, Plus } from "lucide-react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../Sidebar/Sidebar";
import Avatar from "../Avatar";
import { BASE_URL } from "../../api/End_Points";
import "./Reel.css";

const ReelsComponent = () => {
  const navigate = useNavigate();
  const [reelsData, setReelsData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [likedIds, setLikedIds] = useState({});
  const videoRef = useRef(null);

  useEffect(() => {
    const fetchReels = async () => {
      try {
        const res = await fetch(`${BASE_URL}/reel/reels`);
        const data = await res.json();
        setReelsData(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchReels();
  }, []);

  useEffect(() => {
    if (videoRef.current) {
      isPlaying ? videoRef.current.play().catch(() => {}) : videoRef.current.pause();
    }
  }, [currentIndex, isPlaying]);

  const currentReel = reelsData[currentIndex];

  return (
    <div className="app-shell">
      <Sidebar />

      <main className="app-main reels-page">
        <div className="reels-topbar">
          <div>
            <h1>Reels</h1>
            <p>Short vertical videos from creators you follow.</p>
          </div>
          <button className="reels-upload-btn" onClick={() => navigate("/create-reel")}>
            <Plus size={18} />
            Create Reel
          </button>
        </div>

        {loading ? (
          <div className="reels-state">Loading reels...</div>
        ) : reelsData.length === 0 ? (
          <div className="reels-state">
            <i className="bi bi-camera-reels" />
            <h3>No reels uploaded yet</h3>
            <p>Upload a short video clip to launch the reels feed.</p>
            <button className="reels-upload-btn" onClick={() => navigate("/create-reel")}>
              <Plus size={18} />
              Upload first reel
            </button>
          </div>
        ) : (
          <div className="reels-stage">
            <div className="reels-phone-frame">
              <video
                ref={videoRef}
                src={currentReel.videoUrl}
                className="reels-video"
                loop
                muted={isMuted}
                playsInline
                autoPlay
                onClick={() => setIsPlaying((p) => !p)}
              />

              {!isPlaying && (
                <div className="reels-paused" onClick={() => setIsPlaying(true)}>
                  <Play size={48} color="#fff" fill="#fff" />
                </div>
              )}

              <div className="reels-side-actions">
                <button
                  className={`reels-icon-btn ${likedIds[currentReel._id] ? "liked" : ""}`}
                  onClick={() =>
                    setLikedIds((prev) => ({ ...prev, [currentReel._id]: !prev[currentReel._id] }))
                  }
                >
                  <Heart
                    size={22}
                    fill={likedIds[currentReel._id] ? "#f43f5e" : "none"}
                    color={likedIds[currentReel._id] ? "#f43f5e" : "#fff"}
                  />
                </button>
                <button className="reels-icon-btn" onClick={() => setIsMuted((m) => !m)}>
                  {isMuted ? <VolumeX size={22} /> : <Volume2 size={22} />}
                </button>
              </div>

              <div className="reels-caption-overlay">
                <div className="reels-creator">
                  <Avatar user={currentReel.createdBy} size={34} />
                  <strong>{currentReel.createdBy?.name || "Creator"}</strong>
                </div>
                <p>{currentReel.description}</p>
              </div>
            </div>

            {reelsData.length > 1 && (
              <div className="reels-pager">
                <button
                  disabled={currentIndex === 0}
                  onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                >
                  <i className="bi bi-chevron-up" />
                </button>
                <span>
                  {currentIndex + 1} / {reelsData.length}
                </span>
                <button
                  disabled={currentIndex === reelsData.length - 1}
                  onClick={() => setCurrentIndex((i) => Math.min(reelsData.length - 1, i + 1))}
                >
                  <i className="bi bi-chevron-down" />
                </button>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
};

export default ReelsComponent;
