import  userModel from "../model/model.user.js";


// file: services/user.service.js

export const createUser=async({
    name, // <-- Add name
    email,password
})=>{
    if(!name||!email||!password){ // <-- Add name to check
        throw new Error('Name, Email and password are required');
    }
    const hashPassword=await userModel.hashPassword(password);
    const user=await userModel.create({
        name, // <-- Add name here
        email,
        password: hashPassword,
    });

    return user;
}

export const getAllUsers = async (userId) => {
    const users = await userModel.find({ _id: { $ne: userId } });
    return users;
  };
  