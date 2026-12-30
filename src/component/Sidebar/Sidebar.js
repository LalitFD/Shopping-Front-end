import { NavLink, useNavigate } from "react-router-dom";
import { useState } from "react";
import Avatar from "../Avatar";
import { getStoredUser } from "../../utils/helpers";
import "./Sidebar.css";

const navItems = [
  { to: "/Main", icon: "bi-house-door", activeIcon: "bi-house-door-fill", label: "Feed" },
  { to: "/discover", icon: "bi-compass", activeIcon: "bi-compass-fill", label: "Discover" },
  { to: "/Reel", icon: "bi-play-btn", activeIcon: "bi-play-btn-fill", label: "Reels" },
  { to: "/Message", icon: "bi-chat-dots", activeIcon: "bi-chat-dots-fill", label: "Messages" },
  { to: "/Music", icon: "bi-music-note-beamed", activeIcon: "bi-music-note-beamed", label: "Music" },
  { to: "/Notification", icon: "bi-people", activeIcon: "bi-people-fill", label: "Connections" },
  { to: "/profile", icon: "bi-person", activeIcon: "bi-person-fill", label: "Profile" }
];

function Sidebar() {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const user = getStoredUser();

  const handleLogout = () => {
    sessionStorage.removeItem("Social-User");
    navigate("/");
    window.location.reload();
  };

  return (
    <>
      {/* Mobile top bar */}
      <div className="sn-mobile-bar">
        <button
          className="sn-mobile-toggle"
          onClick={() => setIsOpen(!isOpen)}
          aria-label="Toggle navigation"
        >
          <i className={`bi ${isOpen ? "bi-x-lg" : "bi-list"}`} />
        </button>
        <span className="brand-mark sn-mobile-logo" onClick={() => navigate("/Main")}>
          Social<span className="brand-mark-dot">.</span>
        </span>
        <button
          className="sn-mobile-create"
          onClick={() => navigate("/createPost")}
          aria-label="Create post"
        >
          <i className="bi bi-plus-lg" />
        </button>
      </div>

      {isOpen && <div className="sn-backdrop" onClick={() => setIsOpen(false)} />}

      <aside className={`sn-sidebar ${isOpen ? "open" : ""}`}>
        <div className="sn-top">
          <div className="sn-brand" onClick={() => { navigate("/Main"); setIsOpen(false); }}>
            <span className="brand-mark">
              Social<span className="brand-mark-dot">.</span>
            </span>
          </div>

          <nav className="sn-nav" aria-label="Main navigation">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setIsOpen(false)}
                className={({ isActive }) => `sn-link ${isActive ? "active" : ""}`}
              >
                {({ isActive }) => (
                  <>
                    <i className={`bi ${isActive ? item.activeIcon : item.icon}`} />
                    <span>{item.label}</span>
                  </>
                )}
              </NavLink>
            ))}

            <NavLink
              to="/createPost"
              onClick={() => setIsOpen(false)}
              className="sn-create-cta"
            >
              <i className="bi bi-plus-circle-fill" />
              <span>Create Post</span>
            </NavLink>
          </nav>
        </div>

        <div className="sn-bottom">
          {user && (
            <div className="sn-user-pill" onClick={() => { navigate("/profile"); setIsOpen(false); }}>
              <Avatar user={user} size={36} />
              <div className="sn-user-meta">
                <strong>{user.name || "User"}</strong>
                <span>@{user.username || "account"}</span>
              </div>
            </div>
          )}

          <button className="sn-logout-btn" onClick={handleLogout}>
            <i className="bi bi-box-arrow-right" />
            <span>Log out</span>
          </button>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
