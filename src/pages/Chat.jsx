import React, {useEffect, useState} from 'react'
import io from 'socket.io-client';
import { useNavigate } from 'react-router-dom'
import '../css/chat.css'
import { instance } from '../utlis/axios';

const socket = io('http://localhost:4000', {
  withCredentials: true
});

export default function Chat() {
  const [room, setRoom] = useState('');
  const [joinedRoom, setJoinedRoom] = useState('');
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([]);
  const [username, setUsername] = useState('');
  const [savedUsername, setSavedUsername] = useState('');
  const [isOnline, setIsOnline] = useState(false);

  const navigate = useNavigate()
  
 useEffect(() => {
  socket.on("joinedRoom", () => {
    setIsOnline(true);
  });

  socket.on("leftRoom", () => {
    setIsOnline(false);
    setMessages((prev) => [...prev, { system: true, text: "🚪 You left the room." }]);
  });

  socket.on("disconnect", () => {
    setIsOnline(false);
    setMessages((prev) => [...prev, { system: true, text: "❌ You have been disconnected." }]);
  });

  socket.on("chat message", (msg) => {
    if (msg.room === joinedRoom) {
      setMessages((prev) => [...prev, msg]);
    }
  });

  socket.on("systemMessage", (msg) => {
    setMessages((prev) => [...prev, { system: true, text: msg.text }]);
  });

  return () => {
    socket.off("joinedRoom");
    socket.off("leftRoom");
    socket.off("disconnect");
    socket.off("chat message");
    socket.off("systemMessage");
  };
}, [joinedRoom]);

const joinRoom = async () => {
  if (room.trim() && savedUsername.trim()) {
    socket.emit("joinRoom", { room, username: savedUsername });
    setJoinedRoom(room);

    try {
      const res = await fetch(`http://localhost:4000/api/messages/getMessages?room=${room}`);
      const data = await res.json();
      if (data.success) {
        setMessages(data.data);
      }
    } catch (err) {
      console.error("Error fetching messages:", err);
    }

    setMessages((prev) => [
      ...prev,
      { system: true, text: `✅ You joined room: ${room}` }
    ]);
  }
};

const leaveRoom = () => {
  if (joinedRoom) {
    socket.emit("leaveRoom"); 
    setMessages((prev) => [
      ...prev,
      { system: true, text: "🚪 You left the room." }
    ]);
    setJoinedRoom('');
    setIsOnline(false);
  }
};


  const sendMessage = async (e) => {
    e.preventDefault();
    if (!message.trim() || !joinedRoom) return;

    try {
      const res = await fetch("http://localhost:4000/api/messages/createMessage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sender: savedUsername,
          text: message,
          room: joinedRoom
        })
      });

      const data = await res.json();
      if (data.success) {
        socket.emit("chat message", { ...data.data, room: joinedRoom });
      }

      setMessage("");
    } catch (err) {
      console.error("Error sending message:", err);
    }
  };

  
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

    if(res.data.success) {
      localStorage.removeItem("user");
      localStorage.removeItem("token");
      localStorage.removeItem("expiresAt");

      navigate('/')
    }

  }

   



  return (


 <div className="container-fluid">
  <div className="row">
  

    <div className="col-12 col-md-12">
      <div className="card shadow-lg rounded-4">
        <div className="card-body">
          <h3 className="text-center mb-3 fw-bold text-primary">
            React Socket.IO Chat with Rooms
          </h3>

          <div className="d-flex align-items-center justify-content-center mb-3">
            <span
              className={`me-2 badge rounded-circle ${
                isOnline ? "bg-success" : "bg-danger"
              }`}
              style={{ width: "12px", height: "12px" }}
            ></span>
            <span className="fw-semibold">
              {isOnline ? "Online" : "Offline"}
            </span>
          </div>

          {!savedUsername ? (
            <div className="input-group mb-3">
              <input
                type="text"
                className="form-control"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter your name"
              />
              <button
                className="btn btn-primary"
                onClick={() => setSavedUsername(username)}
              >
                Set Name
              </button>
            </div>
          ) : !joinedRoom ? (
            <div className="input-group mb-3">
              <input
                type="text"
                className="form-control"
                value={room}
                onChange={(e) => setRoom(e.target.value)}
                placeholder="Enter room name"
              />
              <button className="btn btn-success" onClick={joinRoom}>
                Join Room
              </button>
            </div>
          ) : (
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h6 className="mb-0 text-secondary">
                <strong>Room:</strong> {joinedRoom} |{" "}
                <strong>User:</strong> {savedUsername}
              </h6>
                <div className="d-flex gap-2">
                    <button
                    className="btn btn-outline-danger btn-sm"
                    onClick={leaveRoom}
                    >
                    Leave Room
                    </button>

                    <button
                    className="btn btn-outline-secondary btn-sm"
                    onClick={logout}
                    >
                    Logout
                    </button>
                </div>
            </div>
          )}

          <ul
            className="list-unstyled chat-box border rounded-3 p-3 mb-3"
            style={{
              height: "350px",
              overflowY: "auto",
              background: "#f9f9f9",
            }}
          >
            {messages.map((msg, index) => (
              <li
                key={index}
                className={
                  msg.system
                    ? "text-muted small fst-italic mb-2"
                    : msg.sender === savedUsername
                    ? "d-flex justify-content-end mb-2"
                    : "d-flex justify-content-start mb-2"
                }
              >
                {msg.system ? (
                  <span>🔔 {msg.text}</span>
                ) : (
                  <div
                    className={`p-2 rounded-3 ${
                      msg.sender === savedUsername
                        ? "bg-primary text-white"
                        : "bg-light border"
                    }`}
                    style={{ maxWidth: "70%" }}
                  >
                    <strong>{msg.sender}: </strong>
                    {msg.text}
                  </div>
                )}
              </li>
            ))}
          </ul>

          {joinedRoom && (
            <form className="d-flex input-box" onSubmit={sendMessage}>
              <input
                type="text"
                className="form-control me-2"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Type your message..."
              />
              <button type="submit" className="btn btn-primary">
                Send
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  </div>
</div> 


  )
}

