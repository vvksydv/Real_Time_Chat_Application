import express from "express";
import morgan from "morgan";
import connect from './db/db.js';
import userRouter from './routes/user.routes.js';
import cookieParser from "cookie-parser";
import cors from "cors";
import projectRoutes from './routes/project.routes.js';
const app=express();
connect();

app.use(cors({
    origin: 'http://localhost:5173',  // Allow requests from your frontend
    credentials: true                // If you need to send cookies or authorization headers
}));

app.use(morgan('dev'));
app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({extended:true}));
app.use('/user',userRouter);
app.use('/project',projectRoutes);
app.get('/',(req,res)=>{
    res.send('helo guys');
});



export default app;
