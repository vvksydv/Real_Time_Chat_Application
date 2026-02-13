import jwt from "jsonwebtoken";
import redisClient from "../services/redis.service.js";
import dotenv from 'dotenv';

// Load environment variables from .env file
dotenv.config();

export const authUser=async(req,res,next )=>{
    try{
        const token = req.cookies.token || req.header('Authorization')?.replace('Bearer ', '');

        if(!token){
            return res.status(401).send({error:'Unauthorized User'});

        }

        const isBLacklisted=await redisClient.get(token);
        if (isBLacklisted) {
            res.clearCookie('token');
            return res.status(401).send({ error: 'Unauthorized User' });
        }
    
        const decoded = jwt.verify(token,"default_Secret_key");

        req.user=decoded;
        next();
        

    }catch(error){
        res.status(401).send({error:'Please authenticate'});

    }
   
}


