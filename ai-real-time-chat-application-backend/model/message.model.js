// backend/model/message.model.js
import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema({
    content: {
        type: String,
        required: true,
        trim: true,
    },
    sender: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User', // Reference to the User model
        required: true,
    },
    project: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Project', // Reference to the Project model
        required: true,
    },
    isAIMessage: {
        type: Boolean,
        default: false, // Flag to identify AI-generated messages
    }
}, {
    timestamps: true // Automatically adds createdAt and updatedAt fields
});

messageSchema.index({ project: 1, createdAt: 1 }); // Index for efficient querying of messages by project

const Message = mongoose.model('Message', messageSchema);

export default Message;