import React from "react";
import { getAvatarColor, getInitials } from "../utils/helpers";
import End_Points from "../api/End_Points";

function Avatar({ user, size = 40, border, onClick, className = "" }) {
  const name = user?.name || user?.username || "User";
  const imageName = user?.profile?.imageName;
  const style = {
    width: `${size}px`,
    height: `${size}px`,
    fontSize: `${Math.max(12, Math.round(size * 0.38))}px`,
    background: getAvatarColor(name),
    border: border || "1px solid rgba(255,255,255,0.1)",
    cursor: onClick ? "pointer" : "default"
  };

  if (imageName) {
    const src = /^https?:\/\//i.test(imageName)
      ? imageName
      : `${End_Points.PROFILE_IMAGE}/${imageName}`;
    return (
      <img
        src={src}
        alt={name}
        className={`ui-avatar ${className}`}
        style={style}
        onClick={onClick}
        onError={(e) => {
          e.currentTarget.style.display = "none";
        }}
      />
    );
  }

  return (
    <div className={`ui-avatar ${className}`} style={style} onClick={onClick} title={name}>
      {getInitials(name)}
    </div>
  );
}

export default Avatar;

