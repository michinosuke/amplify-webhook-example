import { NextApiRequest, NextApiResponse } from 'next';
import { Server as ServerIO } from 'socket.io';
import { Server as NetServer } from 'http';
import { Socket as NetSocket } from 'net';

export interface NextApiResponseServerIO extends NextApiResponse {
  socket: NetSocket & {
    server: NetServer & {
      io: ServerIO;
    };
  };
}

interface MessageData {
  username: string;
  message: string;
  timestamp: string;
}

const SocketHandler = (req: NextApiRequest, res: NextApiResponseServerIO) => {
  if (res.socket.server.io) {
    console.log('Socket is already running');
  } else {
    console.log('Socket is initializing');
    const io = new ServerIO(res.socket.server, {
      path: '/api/socket',
      addTrailingSlash: false,
      cors: {
        origin: "*",
        methods: ["GET", "POST"]
      }
    });
    res.socket.server.io = io;

    io.on('connection', (socket) => {
      console.log('A user connected:', socket.id);

      socket.on('join', (username: string) => {
        console.log(`User ${username} joined with socket ${socket.id}`);
        socket.broadcast.emit('user_joined', {
          username,
          message: `${username}さんが参加しました`,
          timestamp: new Date().toLocaleString('ja-JP'),
          type: 'system'
        });
      });

      socket.on('send_message', (data: MessageData) => {
        console.log('Message received:', data);
        // 送信者を含む全員にメッセージを送信
        io.emit('receive_message', {
          ...data,
          timestamp: new Date().toLocaleString('ja-JP'),
          type: 'user'
        });
      });

      socket.on('disconnect', () => {
        console.log('User disconnected:', socket.id);
      });
    });
  }
  res.end();
};

export default SocketHandler;
