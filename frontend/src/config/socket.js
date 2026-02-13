import { io } from "socket.io-client";

let socket;

export const initializeSocket = (projectId) => {
  const token = localStorage.getItem('token');

  console.log("token")
  if (!token) {
    console.error('No token found!');
    return;
  }
  console.log(token)

  if (!projectId) {
    console.error('No projectId provided for socket connection!');
    return;
  }

  socket = io('http://localhost:3000', {
    auth: {
      token,
    },
    query: {
      projectId,
    },
  });

  socket.on('connect', () => {
    console.log('Connected to Socket.IO server:', socket._id);
  });

  socket.on('connect_error', (err) => {
    console.error('Connection error:', err.message);
  });
};

export const sendMessage = (event, data) => {
  if (socket) {
    socket.emit(event, data);
  }
};

export const receiveMessage = (event, callback) => {
  if (socket) {
    socket.on(event, callback);
  }
};
