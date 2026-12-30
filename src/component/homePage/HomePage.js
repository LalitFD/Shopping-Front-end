import { useNavigate } from "react-router-dom";
import { isUserExist } from "../auth/Auth";
import "./HomePage.css";

const HomePage = () => {
  const navigate = useNavigate();
  const loggedIn = isUserExist();

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  const handleLogOut = () => {
    sessionStorage.removeItem("Social-User");
    navigate("/");
    window.location.reload();
  };

  return (
    <div className="lp-hero-wrap" id="home">
      <div className="lp-ambient-glow" />

      <header className="lp-nav">
        <button className="lp-brand" onClick={() => scrollToSection("home")}>
          <span className="brand-mark">
            Social<span className="brand-mark-dot">.</span>
          </span>
        </button>

        <nav className="lp-nav-links" aria-label="Primary navigation">
          <button onClick={() => scrollToSection("home")}>Home</button>
          <button onClick={() => scrollToSection("features")}>Features</button>
          <button onClick={() => scrollToSection("about")}>About</button>
          <button onClick={() => scrollToSection("contact")}>Contact</button>
        </nav>

        <div className="lp-nav-actions">
          {!loggedIn ? (
            <>
              <button className="lp-btn-ghost" onClick={() => navigate("/log-in")}>
                Log in
              </button>
              <button className="lp-btn-primary" onClick={() => navigate("/sign-up")}>
                Get Started
              </button>
            </>
          ) : (
            <>
              <button className="lp-btn-ghost" onClick={handleLogOut}>
                Log out
              </button>
              <button className="lp-btn-primary" onClick={() => navigate("/Main")}>
                Open Feed
              </button>
            </>
          )}
        </div>
      </header>

      <section className="lp-hero">
        <div className="lp-hero-copy">
          <div className="lp-pill">
            <span className="lp-pill-dot" />
            Real-time stories, posts, reels & chat
          </div>

          <h1 className="lp-title">
            Share moments with the people who <span className="lp-accent">matter.</span>
          </h1>

          <p className="lp-subtitle">
            A fast, distraction-free social space built for creators and close circles.
            Post high-res stories, discover inspiring voices, listen to music, and chat live.
          </p>

          <div className="lp-cta-row">
            <button
              className="lp-btn-primary lp-btn-lg"
              onClick={() => navigate(loggedIn ? "/Main" : "/sign-up")}
            >
              {loggedIn ? "Explore Feed" : "Create Free Account"}
              <i className="bi bi-arrow-right" />
            </button>
            <button
              className="lp-btn-secondary lp-btn-lg"
              onClick={() => navigate(loggedIn ? "/discover" : "/log-in")}
            >
              {loggedIn ? "Discover People" : "Demo Sign In"}
            </button>
          </div>

          <div className="lp-social-proof">
            <div className="lp-avatar-stack">
              {["A", "M", "R", "S"].map((letter, idx) => (
                <span key={letter} className={`lp-stack-item lp-stack-${idx}`}>
                  {letter}
                </span>
              ))}
            </div>
            <div className="lp-proof-text">
              <strong>Demo ready on localhost</strong>
              <span>Use demo@social.app / demo1234</span>
            </div>
          </div>
        </div>

        <div className="lp-hero-visual" aria-hidden="true">
          <div className="lp-mockup-window">
            <div className="lp-mockup-topbar">
              <div className="lp-mockup-dots">
                <span />
                <span />
                <span />
              </div>
              <span className="lp-mockup-url">social.app/feed</span>
            </div>

            <div className="lp-mockup-stories">
              {[
                { label: "Alex", color: "#22c55e" },
                { label: "Maya", color: "#3b82f6" },
                { label: "Rohan", color: "#f59e0b" },
                { label: "Sofia", color: "#ec4899" }
              ].map((s) => (
                <div key={s.label} className="lp-mock-story">
                  <div className="lp-mock-ring">
                    <div className="lp-mock-avatar" style={{ background: s.color }}>
                      {s.label[0]}
                    </div>
                  </div>
                  <span>{s.label}</span>
                </div>
              ))}
            </div>

            <div className="lp-mockup-post">
              <div className="lp-mock-post-head">
                <div className="lp-mock-mini-av" style={{ background: "#22c55e" }}>
                  A
                </div>
                <div>
                  <div className="lp-mock-name">alexrivera</div>
                  <div className="lp-mock-meta">Golden hour · 12m ago</div>
                </div>
              </div>
              <div className="lp-mock-media">
                <div className="lp-mock-media-glow" />
                <i className="bi bi-camera" />
                <span>Live Creator Feed</span>
              </div>
              <div className="lp-mock-actions">
                <span><i className="bi bi-heart-fill lp-heart" /> 128</span>
                <span><i className="bi bi-chat" /> 18</span>
                <span><i className="bi bi-bookmark" /></span>
              </div>
            </div>
          </div>

          <div className="lp-float-card lp-float-chat">
            <span className="lp-online-dot" />
            <div>
              <strong>Maya Chen</strong>
              <span>See you at 9am for coffee!</span>
            </div>
          </div>

          <div className="lp-float-card lp-float-like">
            <i className="bi bi-heart-fill" />
            <span>Rohan liked your post</span>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
