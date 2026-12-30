import React, { useState } from "react";
import Sidebar from "../component/Sidebar/Sidebar";
import "./Music.css";
import first from "./first.mp3";
import second from "./second.mp3";
import third from "./third.mp3";
import fourth from "./fourth.mp3";
import fifth from "./fifth.mp3";
import sixth from "./six.mp3";
import eighth from "./eight.mp3";
import ninth from "./nine.mp3";

const defaultSongs = [
  { name: "Hum Tumse Na Kuch Keh", artist: "Hariharan, Krishnan Nair", src: first, color: "#15803d" },
  { name: "Ankhiyon Ke Jharokhon", artist: "Hemlata", src: second, color: "#0369a1" },
  { name: "Ajib Dastan Hai Yeh", artist: "Lata Mangeshkar", src: third, color: "#7e22ce" },
  { name: "Dil Bekarar Tha", artist: "Anuradha Paudwal", src: fourth, color: "#be123c" },
  { name: "Ek Pyaar Ka Nagma Hai", artist: "Lata Mangeshkar", src: fifth, color: "#0f766e" },
  { name: "Jane Kaha Gaye Woh Din", artist: "Shankar-Jaikishan", src: sixth, color: "#b45309" },
  { name: "Kah Do Ki Tum Ho Meri", artist: "Anuradha Paudwal", src: eighth, color: "#1d4ed8" },
  { name: "Ye Galiya Ye Chaubara", artist: "Lata Mangeshkar", src: ninth, color: "#4338ca" }
];

function Music() {
  const [searchQuery, setSearchQuery] = useState("");
  const filtered = defaultSongs.filter(
    (s) =>
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.artist.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="app-shell">
      <Sidebar />
      <main className="app-main music-page">
        <div className="music-inner">
          <header className="music-head">
            <div>
              <h1>Music</h1>
              <p>Stream classic tracks bundled directly with Social.</p>
            </div>
            <div className="music-search">
              <i className="bi bi-search" />
              <input
                type="text"
                placeholder="Filter by song or artist..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </header>

          <div className="music-grid">
            {filtered.map((track) => (
              <article key={track.name} className="music-tile">
                <div
                  className="music-cover"
                  style={{
                    background: `radial-gradient(circle at top left, ${track.color}, #111318 85%)`
                  }}
                >
                  <i className="bi bi-music-note-beamed" />
                </div>
                <div className="music-info">
                  <h3>{track.name}</h3>
                  <span>{track.artist}</span>
                  <audio controls className="music-audio" preload="none">
                    <source src={track.src} type="audio/mpeg" />
                  </audio>
                </div>
              </article>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}

export default Music;
