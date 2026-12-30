import "./Service.css";

const features = [
  {
    icon: "bi-camera",
    title: "Posts & Stories",
    description:
      "Share high-resolution photos, short videos, and 24-hour stories that keep your circle up to date."
  },
  {
    icon: "bi-chat-dots",
    title: "Real-Time Chat",
    description:
      "Instant one-on-one messaging powered by Socket.io with live online presence indicators."
  },
  {
    icon: "bi-compass",
    title: "Discover Creators",
    description:
      "Search people by name, handle, or bio and build your network with one-click follow controls."
  },
  {
    icon: "bi-music-note-beamed",
    title: "Music & Reels",
    description:
      "Stream curated soundtracks and explore vertical reels without leaving your social workspace."
  }
];

function Service() {
  return (
    <section className="lp-section" id="features">
      <div className="lp-section-inner">
        <span className="lp-eyebrow">Features</span>
        <h2 className="lp-section-title">
          Everything you need to connect &amp; <span className="lp-accent">create</span>
        </h2>
        <p className="lp-section-sub">
          Designed to feel fast, calm, and cohesive across every screen — from sharing your first story to chatting live.
        </p>

        <div className="lp-features-grid">
          {features.map((f) => (
            <div className="lp-feature-card" key={f.title}>
              <div className="lp-feature-icon">
                <i className={`bi ${f.icon}`} />
              </div>
              <h3>{f.title}</h3>
              <p>{f.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Service;
