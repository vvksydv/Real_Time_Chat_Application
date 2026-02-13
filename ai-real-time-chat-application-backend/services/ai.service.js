// backend/services/ai.service.js

import { GoogleGenerativeAI } from "@google/generative-ai";

// Initialize with your API key from your .env file
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

/**
 * Gets a response from the Gemini Pro model for a given prompt.
 * @param {string} prompt The user's question or prompt for the AI.
 * @returns {Promise<string>} The text response from the Gemini API.
 */
export const getGeminiResponse = async (prompt) => {
    // Ensure you have a prompt to prevent unnecessary API calls
    if (!prompt) {
        return "It looks like you didn't ask a question. How can I help?";
    }

    try {
        const model = genAI.getGenerativeModel({ model: "gemini-pro" });
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();
        return text;
    } catch (error) {
        console.error("Error fetching from Gemini API:", error);
        // Provide a user-friendly error message
        return "Sorry, I'm having trouble connecting to my brain right now. Please try again later.";
    }
};