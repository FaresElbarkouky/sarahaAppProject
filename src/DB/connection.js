import mongoose from "mongoose";
const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URL, {
            serverSelectionTimeoutMS: 5000, 
        });
        console.log("database connected successfully");
    } catch (error) {
        console.log("database connection failed:", error.message);
       
    }
};
export default connectDB;