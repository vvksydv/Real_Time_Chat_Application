import userModel from "../model/model.user.js";
import * as userService from "../services/user.service.js"

import { validationResult } from "express-validator";
import redisClient from "../services/redis.service.js";

export const createUsercontroller=async(req,res)=>{
const errors=validationResult(req);
if(!errors.isEmpty()){
    return res.status(400).json({error:errors.array()});

}

try{
    const user=await userService.createUser(req.body);
    const token=await user.generateJWT();
    delete user._doc.password;
    res.status(201).send(user).json({user,token});
}
catch(error){
    res.status(400).send(error.message);
}



}

export const loginController=async(req,res)=>{
   
   const errors=validationResult(req);
   if(!errors.isEmpty()){
    return res.status(400).json({error:errors.array()});
   }



    try{
        const {email,password}=req.body;
        const user=await userModel.findOne({email}).select('+password');
        if(!user){
          return res.status(401).json({
                error:'Invalid credentials'
            })
        }
const isMatch=await user.isValidPassword(password)
if(!isMatch){
    return res.status(401).json({
        error:'Invalid credentials'
    })
}
    const token=await user.generateJWT();
    delete user._doc.password;
    res.status(200).json({user,token});

    }
    catch(err){
        console.error(err);
        res.status(400).send(err.message);
    }
}

export const profileController=async(req,res)=>{
    console.log(req.user);
    res.status(200).json({
        user:req.user
    })
}


export const  logoutController= async (req,res)=>{
    try{
const token=req.cookies.token||req.header.authorization.split(' ')[1];
redisClient.set(token,'logout','EX',60*60*24);
res.status(200).json({
    message:'Logged out successfuly'
});

    } catch(err){
console.log(err);
res.status(400).send(err.message);
    }
}



export const getAllUsersController=async(req,res)=>{
    try{
      const loggedInUser=await userModel.findOne({
        email:req.user.email
      })
      const allUsers = await userService.getAllUsers(loggedInUser._id);

return res.status(200).json({
    users:allUsers
})
    }
    catch(err){
console.log("error")
res.status(400).json({error:err.message})
    }
  }