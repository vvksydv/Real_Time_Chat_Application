// backend/index.js
import http from 'http';
import { Server } from 'socket.io';
import app from './app.js';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import projectModel from './model/project.model.js';
import dotenv from 'dotenv';
import * as messageService from './services/message.service.js';
import * as aiService from './services/ai.service.js';
import userModel from './model/model.user.js';

dotenv.config();
const server = http.createServer(app);
const port = process.env.PORT || 3000;

const io = new Server(server, {
  cors: {
    origin: '*',
  },
});

io.use(async (socket, next) => {
    // ... (This authentication part is perfect, no changes needed)
    try {
        const token = socket.handshake.auth?.token || socket.handshake.headers.authorization?.split(' ')[1];
        const projectId = socket.handshake.query.projectId;
        if (!token) return next(new Error('Authentication error: Token not provided'));
        if (!mongoose.Types.ObjectId.isValid(projectId)) return next(new Error('Invalid projectId'));
        const decoded = jwt.verify(token, "default_Secret_key");
        if (!decoded) return next(new Error('Authentication error: Invalid token'));
        const project = await projectModel.findOne({ _id: projectId, users: decoded._id });
        if (!project) return next(new Error('Access denied: User not a member of this project'));
        socket.user = decoded;
        socket.project = project;
        next();
    } catch (error) {
        console.log("Socket Auth Error:", error.message);
        next(new Error('Authentication error'));
    }
});

io.on('connection', (socket) => {
  const roomId = socket.project._id.toString();
  socket.join(roomId);
  console.log(`User ${socket.user.name || socket.user.email} connected to project ${socket.project.name}`);

  socket.emit('connected', {
    message: `You are successfully connected to project: ${socket.project.name}`,
    projectId: socket.project._id,
  });

  // --- This is the section with the improvement ---
  socket.on('project-message', async (data) => {
    try {
      // 1. Save and broadcast the user's message (no change here)
      const userMessage = await messageService.createMessage({
        content: data.content,
        senderId: socket.user._id,
        projectId: socket.project._id,
      });
      io.to(roomId).emit('project-message', userMessage);
      
      // 2. Check if the message is an AI command
      if (data.content.trim().toLowerCase().startsWith('@ai')) {
        const prompt = data.content.substring(3).trim();
        const aiSenderId = socket.project.users[0];
        
        // --- CHANGE 1: Create a temporary placeholder ID ---
        const placeholderId = new mongoose.Types.ObjectId().toString();

        // --- CHANGE 2: Immediately broadcast a "thinking" message ---
        // This gives the user instant feedback.
        const thinkingMessage = {
            _id: placeholderId, // Use the temporary ID
            content: 'Thinking...',
            sender: await userModel.findById(aiSenderId).select('name email _id'), // Populate sender info
            project: socket.project._id,
            isAIMessage: true,
            createdAt: new Date().toISOString()
        };
        io.to(roomId).emit('project-message', thinkingMessage);

        // 3. Get the actual response from the AI service (this can take time)
        const aiResponseText = await aiService.getGeminiResponse(prompt);
        
        // 4. Save the FINAL AI response to the database
        const finalAiMessage = await messageService.createMessage({
            content: aiResponseText,
            senderId: aiSenderId, 
            projectId: socket.project._id,
            isAIMessage: true
        });

        // --- CHANGE 3: Broadcast an "update" event instead of a new message ---
        // This tells the frontend to find the "thinking" message by its placeholderId
        // and replace it with the final, complete message from the database.
        io.to(roomId).emit('update-ai-message', {
            placeholderId: placeholderId,
            finalMessage: finalAiMessage,
        });
      }
    } catch (error) {
      console.error('Error handling project message:', error);
      socket.emit('message-error', { error: 'Could not process your message.' });
    }
  });

  socket.on('disconnect', () => {
    console.log(`User ${socket.user.name || socket.user.email} disconnected`);
    socket.leave(roomId);
  });
});

server.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});