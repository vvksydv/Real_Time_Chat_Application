// backend/services/message.service.js
import Message from '../model/message.model.js';
import mongoose from 'mongoose';

/**
 * Creates and saves a new message.
 * @param {object} messageData - The data for the new message.
 * @param {string} messageData.content - The message text.
 * @param {string} messageData.senderId - The ID of the user sending the message.
 * @param {string} messageData.projectId - The ID of the project the message belongs to.
 * @param {boolean} [messageData.isAIMessage=false] - Flag if the message is from the AI.
 * @returns {Promise<object>} The saved message document, populated with sender info.
 */
export const createMessage = async ({ content, senderId, projectId, isAIMessage = false }) => {
    if (!content || !senderId || !projectId) {
        throw new Error('Content, senderId, and projectId are required');
    }

    const message = await Message.create({
        content,
        sender: senderId,
        project: projectId,
        isAIMessage,
    });

    // Populate sender details to send back to the client immediately
    return await message.populate({
        path: 'sender',
        select: 'name email _id' // Select the fields you want to show
    });
};

/**
 * Retrieves all messages for a given project, sorted by creation time.
 * @param {object} params - The parameters for fetching messages.
 * @param {string} params.projectId - The ID of the project.
 * @returns {Promise<Array<object>>} An array of message documents.
 */
export const getMessagesByProjectId = async ({ projectId }) => {
    if (!projectId || !mongoose.Types.ObjectId.isValid(projectId)) {
        throw new Error('A valid projectId is required');
    }

    const messages = await Message.find({ project: projectId })
        .populate({
            path: 'sender',
            select: 'name email _id' // Populate sender details
        })
        .sort({ createdAt: 'asc' }); // Sort by oldest first

    return messages;
};