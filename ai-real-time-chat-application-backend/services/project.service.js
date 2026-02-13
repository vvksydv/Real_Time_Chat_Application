import mongoose from "mongoose";
import projectModel from "../model/project.model.js";

export const createProject=async({
    name,userId
})=>{
    if(!name){
        throw new Error('Name is required')
    }
    if(!userId){
        throw new Error('User is required')
    }
let project;
try{
  project= await projectModel.create({
        name,
        users: [userId]

    });
    project=await projectModel.createIndexes({users:1})
}
catch(error){
    if(error.code===11000){
        throw new Error('Project name already exists');
    }
    throw error;
}


return project;

}


export const getAllProjectByUserId=async ({userId})=>{
    if(!userId){
throw new Error('userid is required')
    }
  const allUserProjects =await projectModel.find({
    users:userId
  })
  return allUserProjects
}

export const addUsersToProject = async ({ projectId, users, userId }) => {
  if (!projectId || !mongoose.Types.ObjectId.isValid(projectId)) {
    throw new Error("Invalid or missing projectId");
  }

  if (!Array.isArray(users) || users.length === 0) {
    throw new Error("Users array is required and must not be empty");
  }

  if (users.some(id => !mongoose.Types.ObjectId.isValid(id))) {
    throw new Error("Invalid userId(s) in users array");
  }

  if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
    throw new Error("Invalid or missing userId");
  }

  const project = await projectModel.findOne({
    _id: projectId,
    users: userId,
  });

  if (!project) {
    throw new Error("User does not belong to this project");
  }

  const updatedProject = await projectModel.findOneAndUpdate(
    { _id: projectId },
    { $addToSet: { users: { $each: users } } },
    { new: true }
  );

  return updatedProject;
};
  


  export const getProjectById=async({projectId})=>{
    if(!projectId){
        throw new Error("projectId is required")

    }
if(!mongoose.Types.ObjectId.isValid(projectId)){
    throw new Error("Invalid projectID")
}
const project= await projectModel.findOne({
    _id:projectId
}).populate('users')
return project

  }