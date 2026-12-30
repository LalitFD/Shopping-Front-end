import React, { useEffect, useState, useRef } from "react";
import { io } from "socket.io-client";
import axios from "axios";
import Sidebar from "../Sidebar/Sidebar";
import Avatar from "../Avatar";
import { BASE_URL } from "../../api/End_Points";
import { getAuthHeaders, getStoredUser } from "../../utils/helpers";
import "./Message.css";

function Message() {
  const currentUser = getStoredUser();
  const [users, setUsers] = useState([]);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const socketRef = useRef(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (!currentUser?._id) {
      setLoading(false);
      return;
    }

    const fetchUsers = async () => {
      try {
        const res = await axios.get(`${BASE_URL}/users`, {
          withCredentials: true,
          headers: getAuthHeaders()
        });
        const list = Array.isArray(res.data) ? res.data : res.data?.users || [];
        const others = list.filter((u) => u._id !== currentUser._id);
        setUsers(others);
        if (others.length > 0 && !selectedUser) {
          startChat(others[0]);
        }
      } catch (err) {
        console.error("Error fetching users:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser?._id]);

  useEffect(() => {
    if (!currentUser?._id) return;
    const socket = io(BASE_URL, { withCredentials: true });
    socketRef.current = socket;

    socket.emit("register", currentUser._id);
    socket.on("online_users", (ids) => setOnlineUsers(ids));

    return () => {
      socket.disconnect();
    };
  }, [currentUser?._id]);

  useEffect(() => {
    const socket = socketRef.current;
    if (!socket || !currentUser?._id) return;

    const handleReceive = (data) => {
      if (!selectedUser) return;
      const isRelevant =
        (data.senderId === selectedUser._id && data.receiverId === currentUser._id) ||
        (data.senderId === currentUser._id && data.receiverId === selectedUser._id);

      if (isRelevant) {
        setMessages((prev) => {
          const dup = prev.some(
            (m) =>
              m.text === data.text &&
              (m.senderId?._id || m.senderId) === data.senderId &&
              Math.abs(new Date(m.createdAt || Date.now()) - new Date(data.createdAt || Date.now())) < 1500
          );
          if (dup) return prev;
          return [...prev, { ...data, createdAt: data.createdAt || new Date() }];
        });
      }
    };

    socket.on("receive_private_message", handleReceive);
    return () => socket.off("receive_private_message", handleReceive);
  }, [selectedUser, currentUser?._id]);

  const startChat = async (user) => {
    setSelectedUser(user);
    setMessages([]);
    try {
      const res = await axios.get(`${BASE_URL}/Msg/messages/${user._id}`, {
        withCredentials: true,
        headers: getAuthHeaders()
      });
      setMessages(res.data?.data || []);
    } catch {
      setMessages([]);
    }
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    const text = message.trim();
    if (!text || !selectedUser || sending) return;

    setSending(true);
    try {
      const res = await axios.post(
        `${BASE_URL}/Msg/messages/${selectedUser._id}`,
        { text },
        { withCredentials: true, headers: getAuthHeaders() }
      );
      if (res.data?.success) {
        const msgObj = {
          senderId: currentUser._id,
          receiverId: selectedUser._id,
          text,
          createdAt: new Date()
        };
        socketRef.current?.emit("private_message", msgObj);
        setMessages((prev) => [...prev, msgObj]);
        setMessage("");
      }
    } catch (err) {
      console.error("Send failed:", err);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="app-shell">
      <Sidebar />

      <main className="app-main dm-shell">
        <aside className="dm-list-pane">
          <header className="dm-list-head">
            <h1>Messages</h1>
            <span>{users.length} contacts</span>
          </header>

          <div className="dm-user-list">
            {loading ? (
              <p className="dm-list-empty">Loading chats...</p>
            ) : users.length === 0 ? (
              <p className="dm-list-empty">No other users found yet.</p>
            ) : (
              users.map((u) => {
                const online = onlineUsers.includes(u._id);
                const active = selectedUser?._id === u._id;
                return (
                  <button
                    key={u._id}
                    className={`dm-user-row ${active ? "active" : ""}`}
                    onClick={() => startChat(u)}
                  >
                    <div className="dm-avatar-wrap">
                      <Avatar user={u} size={42} />
                      {online && <span className="dm-status-dot" />}
                    </div>
                    <div className="dm-user-meta">
                      <strong>{u.name}</strong>
                      <span>{online ? "Active now" : `@${u.username}`}</span>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </aside>

        <section className="dm-chat-pane">
          {!selectedUser ? (
            <div className="dm-empty-chat">
              <i className="bi bi-chat-dots" />
              <h3>Your inbox</h3>
              <p>Select someone from the left to start chatting in real time.</p>
            </div>
          ) : (
            <>
              <header className="dm-chat-head">
                <Avatar user={selectedUser} size={40} />
                <div>
                  <strong>
                    {selectedUser.name}{" "}
                    {selectedUser.isVerified && <i className="bi bi-patch-check-fill dm-verified" />}
                  </strong>
                  <span>
                    {onlineUsers.includes(selectedUser._id) ? "Online" : "Offline"} · @{selectedUser.username}
                  </span>
                </div>
              </header>

              <div className="dm-messages">
                {messages.length === 0 ? (
                  <div className="dm-no-msgs">
                    Say hi to {selectedUser.name.split(" ")[0]}!
                  </div>
                ) : (
                  messages.map((msg, idx) => {
                    const senderId = msg.senderId?._id || msg.senderId;
                    const mine = senderId === currentUser._id;
                    return (
                      <div key={msg._id || idx} className={`dm-bubble-row ${mine ? "mine" : ""}`}>
                        <div className={`dm-bubble ${mine ? "mine" : ""}`}>
                          <p>{msg.text}</p>
                          {msg.createdAt && (
                            <time>
                              {new Date(msg.createdAt).toLocaleTimeString([], {
                                hour: "2-digit",
                                minute: "2-digit"
                              })}
                            </time>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              <form className="dm-composer" onSubmit={sendMessage}>
                <input
                  type="text"
                  placeholder={`Message @${selectedUser.username}...`}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  disabled={sending}
                />
                <button type="submit" disabled={!message.trim() || sending}>
                  <i className="bi bi-send-fill" />
                </button>
              </form>
            </>
          )}
        </section>
      </main>
    </div>
  );
}

export default Message;
