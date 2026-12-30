import { useState } from "react";
import "./Login.css";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import End_Points from "../../api/End_Points";
import { toast } from "react-toastify";

function Login() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [state, setState] = useState({
    email: "",
    password: ""
  });

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!state.email.trim() || !state.password) {
      toast.error("Please enter both email and password");
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(End_Points.LOG_IN, state, { withCredentials: true });
      const { user, token, message } = response.data;

      sessionStorage.setItem("Social-User", JSON.stringify({ ...user, token }));
      toast.success(message || "Welcome back!");
      navigate("/Main");
    } catch (err) {
      toast.error(err.response?.data?.message || "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = () => {
    setState({ email: "demo@social.app", password: "demo1234" });
  };

  return (
    <div className="auth-shell">
      <div className="auth-glow" />

      <div className="auth-card">
        <div className="auth-brand-panel">
          <Link to="/" className="auth-logo">
            <span className="brand-mark">
              Social<span className="brand-mark-dot">.</span>
            </span>
          </Link>

          <div className="auth-brand-copy">
            <h2>Your circle, without the noise.</h2>
            <p>
              Share photos and stories, discover creators, stream music, and message friends in real time.
            </p>
          </div>

          <div className="auth-feature-list">
            <div><i className="bi bi-check-circle-fill" /> Instant Socket.io messaging</div>
            <div><i className="bi bi-check-circle-fill" /> 24-hour visual stories</div>
            <div><i className="bi bi-check-circle-fill" /> Vertical reels &amp; curated music</div>
          </div>
        </div>

        <div className="auth-form-panel">
          <div className="auth-form-header">
            <span className="auth-eyebrow">Welcome back</span>
            <h1>Sign in to Social.</h1>
            <p>Enter your credentials to jump back into your feed.</p>
          </div>

          <form onSubmit={handleSubmit} className="auth-form">
            <label className="auth-field">
              <span>Email address</span>
              <input
                type="email"
                placeholder="you@example.com"
                value={state.email}
                onChange={(e) => setState({ ...state, email: e.target.value })}
                required
              />
            </label>

            <label className="auth-field">
              <span>Password</span>
              <input
                type="password"
                placeholder="Enter your password"
                value={state.password}
                onChange={(e) => setState({ ...state, password: e.target.value })}
                required
              />
            </label>

            <button type="submit" className="auth-submit-btn" disabled={loading}>
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>

          <button type="button" className="auth-demo-btn" onClick={fillDemo}>
            <i className="bi bi-magic" />
            Use demo account (demo@social.app)
          </button>

          <div className="auth-switch">
            Don&apos;t have an account? <Link to="/sign-up">Create one</Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
