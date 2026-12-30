import "./Aboutus.css";

const stats = [
  { value: "4K+", label: "Moments Shared" },
  { value: "99.9%", label: "Socket Uptime" },
  { value: "<40ms", label: "Chat Delivery" },
  { value: "24/7", label: "Live Feed Sync" }
];

function Aboutus() {
  return (
    <section className="lp-about-section" id="about">
      <div className="lp-about-inner">
        <div className="lp-about-copy">
          <span className="lp-eyebrow">About Social.</span>
          <h2 className="lp-section-title">
            Built for genuine conversations, not noisy <span className="lp-accent">algorithms.</span>
          </h2>
          <p className="lp-about-p">
            Social. brings posts, ephemeral stories, short-form reels, music playback, and private chat together under one clean, modern dark interface.
          </p>
          <p className="lp-about-p">
            Whether you are sharing daily snapshots with close friends or building a creative community, every interaction stays crisp, fast, and intentional.
          </p>

          <div className="lp-about-chips">
            <span><i className="bi bi-globe2" /> Global Community</span>
            <span><i className="bi bi-lightning-charge" /> Instant Updates</span>
            <span><i className="bi bi-shield-check" /> JWT &amp; Cookie Auth</span>
          </div>
        </div>

        <div className="lp-stats-grid">
          {stats.map((s) => (
            <div className="lp-stat-box" key={s.label}>
              <div className="lp-stat-val">{s.value}</div>
              <div className="lp-stat-lbl">{s.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Aboutus;
