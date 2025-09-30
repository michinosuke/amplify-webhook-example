"use client";

import { useState, useEffect, useRef } from "react";
import { io, Socket } from "socket.io-client";
import "./../app/app.css";

interface Message {
  username: string;
  message: string;
  timestamp: string;
  type: 'user' | 'system';
}

export default function App() {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputMessage, setInputMessage] = useState("");
  const [username, setUsername] = useState("");
  const [isJoined, setIsJoined] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const connectSocket = () => {
    const newSocket = io({
      path: '/api/socket',
    });

    newSocket.on('connect', () => {
      console.log('Connected to server');
      setSocket(newSocket);
    });

    newSocket.on('receive_message', (data: Message) => {
      setMessages(prev => [...prev, data]);
    });

    newSocket.on('user_joined', (data: Message) => {
      setMessages(prev => [...prev, data]);
    });

    newSocket.on('disconnect', () => {
      console.log('Disconnected from server');
    });

    return newSocket;
  };

  const handleJoin = () => {
    if (username.trim()) {
      const newSocket = connectSocket();
      newSocket.emit('join', username);
      setIsJoined(true);
    }
  };

  const handleSendMessage = () => {
    if (inputMessage.trim() && socket) {
      socket.emit('send_message', {
        username,
        message: inputMessage,
        timestamp: new Date().toLocaleString('ja-JP')
      });
      setInputMessage("");
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      if (isJoined) {
        handleSendMessage();
      } else {
        handleJoin();
      }
    }
  };

  if (!isJoined) {
    return (
      <main className="chat-container">
        <div className="join-form">
          <h1>チャットに参加</h1>
          <div className="input-group">
            <input
              type="text"
              placeholder="ユーザー名を入力してください"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              onKeyPress={handleKeyPress}
              className="username-input"
            />
            <button onClick={handleJoin} disabled={!username.trim()}>
              参加
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="chat-container">
      <div className="chat-header">
        <h1>チャット - {username}</h1>
      </div>
      <div className="messages-container">
        {messages.map((msg, index) => (
          <div key={index} className={`message ${msg.type}`}>
            <div className="message-header">
              <span className="username">{msg.username}</span>
              <span className="timestamp">{msg.timestamp}</span>
            </div>
            <div className="message-content">{msg.message}</div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>
      <div className="input-container">
        <input
          type="text"
          placeholder="メッセージを入力..."
          value={inputMessage}
          onChange={(e) => setInputMessage(e.target.value)}
          onKeyPress={handleKeyPress}
          className="message-input"
        />
        <button onClick={handleSendMessage} disabled={!inputMessage.trim()}>
          送信
        </button>
      </div>
    </main>
  );
}
