import mongoose from 'mongoose';
import dotenv from 'dotenv';

// Load environment variables from .env file
dotenv.config();

function connect() {
   // Check if the URI is loaded correctly

    mongoose.connect(process.env.MONGO_URI)
        .then(() => {
            console.log("Connected to database");
        })
        .catch(err => {
            console.log("Error connecting to database:", err);
        });
}

export default connect;
