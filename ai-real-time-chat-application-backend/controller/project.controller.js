// backend/controller/project.controller.js
import projectModel from "../model/project.model.js";
import * as projectService from "../services/project.service.js";
import { validationResult } from 'express-validator';
import userModel from '../model/model.user.js';

// --- NEW --- Import the new message service
import * as messageService from "../services/message.service.js";

// ... (createProject, getAllProject, addUserToProject, getProjectById functions remain unchanged)
export const createProject = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }
    try {
        const { name } = req.body;
        const loggedInUser = await userModel.findOne({ email: req.user.email });
        const userId = loggedInUser._id;
        const newProject = await projectService.createProject({ name, userId });
        res.status(201).json(newProject);
    } catch (err) {
        console.log(err);
        res.status(400).send(err.message);
    }
};

export const getAllProject = async (req, res) => {
    try {
        const loggedInUser = await userModel.findOne({ email: req.user.email });
        const allUserProjects = await projectService.getAllProjectByUserId({
            userId: loggedInUser._id
        });
        return res.status(200).json({
            projects: allUserProjects
        });
    } catch (err) {
        console.log(err);
        res.status(400).json({ error: err.message });
    }
};

export const addUserToProject = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }
    try {
        const { projectId, users } = req.body
        const loggedInUser = await userModel.findOne({
            email: req.user.email
        })
        const project = await projectService.addUsersToProject({
            projectId,
            users,
            userId: loggedInUser._id
        })
        return res.status(200).json({
            project,
        })
    } catch (err) {
        console.log(err)
        res.status(400).json({ error: err.message })
    }
};

export const getProjectById = async (req, res) => {
    const { projectId } = req.params;
    try {
        const project = await projectService.getProjectById({ projectId });
        return res.status(200).json({ project });
    } catch (err) {
        console.log(err);
        res.status(400).json({ error: err.message });
    }
};


// --- NEW --- Controller to get all messages for a project
export const getProjectMessagesController = async (req, res) => {
    const { projectId } = req.params;
    try {
        // You could add an extra check here to ensure the requesting user
        // is part of the project before returning messages.

        const messages = await messageService.getMessagesByProjectId({ projectId });
        return res.status(200).json({ messages });
    } catch (err) {
        console.log(err);
        res.status(400).json({ error: err.message });
    }
};