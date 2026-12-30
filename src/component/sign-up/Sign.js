import { toast } from "react-toastify";
import "./Sign.css";
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import End_Points from "../../api/End_Points";
import axios from "axios";

function Sign() {
  const navigate = useNavigate();
  const [state, setState] = useState({
    name: "",
    email: "",
    username: "",
    password: ""
  });
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      setIsLoading(true);
      const response = await axios.post(End_Points.SIGN_UP, state);
      toast.success(response.data.message || "Account created!");
      setState({ name: "", email: "", username: "", password: "" });
      navigate("/log-in");
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not create account.");
    } finally {
      setIsLoading(false);
    }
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
            <h2>Join a cleaner social space.</h2>
            <p>
              Create your profile in seconds and start sharing photos, stories, reels, and live chats with your friends.
            </p>
          </div>

          <div className="auth-feature-list">
            <div><i className="bi bi-check-circle-fill" /> Free account, instant access</div>
            <div><i className="bi bi-check-circle-fill" /> Clean, distraction-free dark UI</div>
            <div><i className="bi bi-check-circle-fill" /> Local uploads &amp; live Socket.io</div>
          </div>
        </div>

        <div className="auth-form-panel">
          <div className="auth-form-header">
            <span className="auth-eyebrow">Get started</span>
            <h1>Create your account</h1>
            <p>Pick a username and start exploring Social.</p>
          </div>

          <form onSubmit={handleSubmit} className="auth-form">
            <label className="auth-field">
              <span>Full name</span>
              <input
                type="text"
                placeholder="Alex Rivera"
                value={state.name}
                onChange={(e) => setState({ ...state, name: e.target.value })}
                required
              />
            </label>

            <label className="auth-field">
              <span>Username</span>
              <input
                type="text"
                placeholder="alexrivera"
                value={state.username}
                onChange={(e) => setState({ ...state, username: e.target.value })}
                required
              />
            </label>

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
                placeholder="Create a strong password"
                value={state.password}
                onChange={(e) => setState({ ...state, password: e.target.value })}
                required
              />
            </label>

            <button type="submit" className="auth-submit-btn" disabled={isLoading}>
              {isLoading ? "Creating account..." : "Create Account"}
            </button>
          </form>

          <div className="auth-switch">
            Already have an account? <Link to="/log-in">Sign in</Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Sign;
