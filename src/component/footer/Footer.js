import "./Footer.css";

function Footer() {
  return (
    <footer className="lp-footer">
      <div className="lp-footer-inner">
        <span className="brand-mark" style={{ fontSize: "1.4rem" }}>
          Social<span className="brand-mark-dot">.</span>
        </span>
        <p className="lp-footer-copy">
          Modern social networking for posts, stories, reels, music, and live messaging.
        </p>
        <p className="lp-footer-meta">© {new Date().getFullYear()} Social. All rights reserved.</p>
      </div>
    </footer>
  );
}

export default Footer;
