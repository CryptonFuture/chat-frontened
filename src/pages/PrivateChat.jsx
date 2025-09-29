import React, { useState, useEffect } from "react";
import io from "socket.io-client";
import { instance } from "../utlis/axios";
import { useNavigate } from "react-router-dom";
import '../css/privateChat.css'
import EmojiPicker from "emoji-picker-react";


const socket = io("http://localhost:4000", { withCredentials: true });

export default function PrivateChat() {
  const [selectedUser, setSelectedUser] = useState(null);
  const [users, setUsers] = useState([]);
  const [message, setMessage] = useState("");
  const [file, setFile] = useState(null);
  const [messages, setMessages] = useState([]);
  const [savedUsername, setSavedUsername] = useState("");
  const [savedUserImage , setsavedUserImage] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [showEmojiPickerFor, setShowEmojiPickerFor] = useState(null);

  const handleReaction = (msgId, emoji) => {
    console.log("Reacted:", msgId, emoji);
    setShowEmojiPickerFor(null);
  };

  let typingTimeout;
  const [onlineUsers, setOnlineUsers] = useState([]);

  const navigate = useNavigate();

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      const user = JSON.parse(storedUser);
      setSavedUsername(user.username);
      setsavedUserImage(user.image)
       socket.emit("user_online", user.username);
    }
  }, []);

  useEffect(() => {
  socket.on("online_users", (onlineUsersList) => {
    setUsers((prevUsers) =>
      prevUsers.map((u) => {
        const onlineUser = onlineUsersList.find(
          (ou) => ou.username === u.username
        );
        return onlineUser
          ? { ...u, online: onlineUser.online }
          : { ...u, online: false };
      })
    );
    setOnlineUsers(onlineUsersList);
  });

  return () => socket.off("online_users");
}, []);

  const fetchUser = async () => {
    const res = await instance.get("/api/user/getUser");
    setUsers(res.data.data);
  };

  useEffect(() => {
    fetchUser();
  }, []);

  useEffect(() => {
    if (selectedUser) {
      instance
        .get(`/api/chat/getChatMsg?sender=${savedUsername}&receiver=${selectedUser.username}`)
        .then((res) => setMessages(res.data))
        .catch((err) => console.error(err));
    }
  }, [selectedUser, savedUsername]);

  useEffect(() => {
    socket.on("private_message", (msg) => {
      if (
        (msg.sender === savedUsername && msg.receiver === selectedUser?.username) ||
        (msg.sender === selectedUser?.username && msg.receiver === savedUsername)
      ) {
        setMessages((prev) => [...prev, msg]);
      }
    });
    return () => socket.off("private_message");
    
  }, [selectedUser, savedUsername]);

 
  const sendPrivateMessage = async (e, user) => {
    e.preventDefault();
    if (!message.trim() && !file) return;

    setLoading(true);
    const formData = new FormData();
    formData.append("sender", savedUsername);
    formData.append("receiver", user.username);
    if (message) formData.append("text", message);
    if (file) formData.append("file", file);

    try {
      
      const res = await instance.post("/api/chat/createChatMsg", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      if (res.data.success) {
        socket.emit("private_message", res.data.message);
        setMessage("");
        setFile(null);
        setIsTyping(false);

        socket.emit("stopTyping");

        if (typingTimeout) clearTimeout(typingTimeout);

      }
    } catch (err) {
      console.error("Error sending message:", err);
    } finally {
      setLoading(false); // ✅ loader off
    }
  };

  //   useEffect(() => {
  //   socket.on("update_users", (updatedUsers) => {
  //     setUsers(updatedUsers);
  //   });

  //   return () => {
  //     socket.off("update_users");
  //   };
  // }, []);

  // useEffect(() => {
  //   if (savedUsername) {
  //     socket.emit("register_user", savedUsername);
  //   }
  // }, [savedUsername]);

  const logout = async () => {

    const storedUser = localStorage.getItem("user");
    if (!storedUser) {
      console.error("No user found in localStorage");
      return;
    }

    const user = JSON.parse(storedUser);
    const id = user.id;

    console.log(id);

    const res = await instance.post(`/api/user/logout?id=${id}`)

    if (res.data.success) {
      localStorage.removeItem("user");

      navigate('/')
    }

  }

   useEffect(() => {
    socket.on("typing", () => setIsTyping(true));
    socket.on("stopTyping", () => setIsTyping(false));

    return () => {
      socket.off("typing");
      socket.off("stopTyping");
    };
  }, []);

const handleInputChange = (e) => {
  const text = e.target.value;
  setMessage(text);

  if (text.length > 0) {
    socket.emit("typing");
    setIsTyping(true);

    if (typingTimeout) clearTimeout(typingTimeout);

  } else {
    socket.emit("stopTyping");
    setIsTyping(false);
     if (typingTimeout) clearTimeout(typingTimeout);
  }
};

  return (
    <div className="container-fluid bg-black text-light vh-100">
      <div className="row h-100">
        <div className="col-3">
          <div className="card bg-dark text-light shadow-sm rounded-3 h-100 border-0">
            <div className="card-body p-3">
             <div className="d-flex justify-content-between align-items-center mb-3">
                <div className="d-flex align-items-center">
                  <img
                    src={savedUserImage ? `http://localhost:4000${savedUserImage}` : "/default-avatar.png"} 
                    alt="User Avatar"
                    className="rounded-circle me-2"
                    style={{ width: "40px", height: "40px", objectFit: "cover" }}
                  />
                  <h6 className="fw-bold text-info mb-0">{savedUsername}</h6>
                </div>

                <button
                  className="btn btn-sm btn-primary rounded-pill shadow-sm"
                  onClick={logout}
                >
                  🚪 Logout
                </button>
              </div>


              <div className="input-group mb-3 shadow-sm">
                <span style={{ borderRadius: "50px 0px 0px 50px" }} className="input-group-text bg-light border-0 text-secondary">
                  🔍
                </span>
                <input
                  type="text"
                  className="form-control form-control-lg bg-light text-black border-0"
                  placeholder="Search users..."
                  value={searchTerm}
                  style={{
                    borderRadius: "0 50px 50px 0",
                  }}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>

             <ul className="list-group list-group-flush">
              {users
                .filter((user) =>
                  user.username.toLowerCase().includes(searchTerm.toLowerCase())
                ).length === 0 ? (
                  <li className="list-group-item text-center border-0 bg-dark text-light">
                    No record found
                  </li>
                ) : (
                  users
                    .filter((user) =>
                      user.username.toLowerCase().includes(searchTerm.toLowerCase())
                    )
                    .map((user, index) => (
                      <li
                        key={index}
                        className="list-group-item d-flex align-items-center border-0 bg-dark text-light"
                        onClick={() => setSelectedUser(user)}
                        style={{ cursor: "pointer" }}
                      >
                        <div className="d-flex flex-column text-start">
                          <div className="d-flex align-items-center">
                            <div style={{ position: "relative", width: "40px", height: "40px" }}>
                              <img
                                src={`http://localhost:4000${user.image}` || "/default-avatar.png"}
                                alt={user.username}
                                className="rounded-circle"
                                style={{ width: "40px", height: "40px", objectFit: "cover" }}
                              />
                              <span
                                className={`position-absolute rounded-circle ${user.online ? "bg-success" : "bg-secondary"}`}
                                style={{
                                  width: "10px",
                                  height: "10px",
                                  top: "0px",
                                  right: "0px",
                                  border: "2px solid white",
                                }}
                              ></span>
                            </div>

                            <div className="d-flex justify-content-between align-items-center w-100 ms-2">
                              <div className="d-flex flex-column">
                                <span className="fw-semibold">{user.username}</span>
                                <small
                                  style={{ fontSize: 12 }}
                                  className={user.online ? "text-success" : "text-muted"}
                                >
                                  {user.online ? "Online" : "Offline"}
                                </small>
                              </div>
                            </div>
                          </div>
                        </div>
                      </li>
                    ))
                )}
            </ul>

            </div>
          </div>
        </div>

        <div className="col-9">
          <div className="card bg-dark text-light shadow-lg rounded-4 h-100 border-0">
            <div className="card-body d-flex flex-column">
              <h5 className="text-info">
                {selectedUser ? `Chat with ${selectedUser.username}` : "Select a user"}
              </h5>
             {selectedUser ? (
              
  <>
  
    <ul
      className="list-unstyled p-3 mb-3 bg-black rounded-3 border border-secondary"
      style={{ height: "350px", overflowY: "auto" }}
    >
      {messages.map((msg, i) => (
        <li
          key={i}
          className={`mb-2 d-flex ${
            msg.sender === savedUsername
              ? "justify-content-end"
              : "justify-content-start"
          }`}
        >
          <div
            className={`chat-bubble ${
              msg.sender === savedUsername ? "sent" : "received"
            }`}
          >
            <div className="d-flex justify-content-between align-items-center mb-1">
              <strong className="sender-name">{msg.sender}</strong>
              <small
                className="text-muted ms-2"
                style={{ fontSize: "0.75rem" }}
              >
                {msg.time}
              </small>
            </div>
            {msg.text && <span>{msg.text}</span>}
            {msg.fileUrl && (
              <>
                {msg.fileType.startsWith("image/") ? (
                  <a
                    href={`http://localhost:4000${msg.fileUrl}`}
                    download
                    target="_blank"
                    rel="noreferrer"
                  >
                    <img
                      src={`http://localhost:4000${msg.fileUrl}`}
                      alt="attachment"
                      style={{
                        maxWidth: "200px",
                        display: "block",
                        marginTop: "5px",
                        borderRadius: "8px",
                        cursor: "pointer",
                      }}
                    />
                  </a>
                ) : (
                  <a
                    href={`http://localhost:4000${msg.fileUrl}`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-decoration-none text-warning fw-bold"
                    download
                  >
                    📎 Download File
                  </a>
                )}
              </>
            )}
             
            {/* {msg.sender !== savedUsername && (
              <div className="mt-2">
                <button
                  className="btn btn-sm btn-outline-light"
                  onClick={() =>
                    setShowEmojiPickerFor(
                      showEmojiPickerFor === i ? null : i
                    )
                  }
                >
                  😊
                </button>

                {showEmojiPickerFor === i && (
                  <div
                    style={{
                      position: "absolute",
                      bottom: "40px",
                      left: "10px",
                      zIndex: 2000,
                    }}
                  >
                    <EmojiPicker
                      onEmojiClick={(emojiData) =>
                        handleReaction(i, emojiData.emoji)
                      }
                    />
                  </div>
                )}
              </div>
            )} */}
            
          </div>
        </li>
      ))}

      {isTyping && (
        <li className="d-flex justify-content-start">
          <div className="chat-bubble received typing-indicator">
            <span></span>
            <span></span>
            <span></span>
          </div>
        </li>
      )}
    </ul>

    <form
      onSubmit={(e) => sendPrivateMessage(e, selectedUser)}
      className="d-flex mt-auto"
    >
      <button
        type="button"
        className="btn btn-outline-light me-2"
        style={{ borderRadius: 50 }}
        onClick={() => setShowEmojiPicker(!showEmojiPicker)}
      >
        😀
      </button>

      {showEmojiPicker && (
        <div
          style={{
            position: "absolute",
            bottom: "60px",
            left: "10px",
            zIndex: 1000,
          }}
        >
          <EmojiPicker
            onEmojiClick={(emojiData) =>
              setMessage((prev) => prev + emojiData.emoji)
            }
          />
        </div>
      )}

      <input
        type="text"
        className="form-control form-control-lg shadow-sm me-2 bg-black text-light border border-secondary"
        value={message}
        style={{ borderRadius: 50 }}
        onChange={handleInputChange}
        placeholder="Type message..."
        disabled={loading}
      />
      <input
        type="file"
        id="fileInput"
        style={{ display: "none" }}
        onChange={(e) => setFile(e.target.files[0])}
      />
      <label
        htmlFor="fileInput"
        style={{ borderRadius: 50 }}
        className="btn btn-outline-light me-2 mb-0"
      >
        📎
      </label>
      <button
        style={{ borderRadius: 50 }}
        type="submit"
        className="btn btn-primary"
        disabled={loading}
      >
        {loading ? (
          <div
            className="spinner-border spinner-border-sm text-light"
            role="status"
          >
            <span className="visually-hidden">Sending...</span>
          </div>
        ) : (
          "Send"
        )}
      </button>
    </form>
  </>
    ) : (
      <div className="d-flex flex-column justify-content-center align-items-center h-100 text-center">
        <i className="fas fa-comments text-secondary mt-3" style={{ fontSize: "3rem" }}></i>
        <h5 className="mt-3 text-muted">No Chat Selected</h5>
        <p className="text-muted" style={{ fontSize: "0.9rem" }}>
          Select a user from the list to start chatting
        </p>
      </div>
    )}

            </div>
          </div>
        </div>
      </div>
    </div>


  );
}
