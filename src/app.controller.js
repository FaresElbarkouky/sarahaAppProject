import authRouter from "./Modules/Auth/auth.controller.js"
import connectDB from "./DB/connection.js";     
import userRouter from "./Modules/User/user.controller.js";
import messageRouter from "./Modules/Messages/message.controller.js";
import { globalErrorHandler} from "./Utils/errorHandler.utils.js";
import cors from "cors";
import path from "path"; 
import { attachRoutingWithlogger } from "./Utils/logger/logger.js";
import { corsOptions } from "./Utils/cors/cors.utils.js";
import helmet from "helmet";
import {rateLimit}from "express-rate-limit";
const bootstrap = async(app,express) =>{
    app.use(express.json());
    app.use(cors(corsOptions()));
    app.use(helmet());
    
  const limiter = rateLimit({
    windowMs: 60*1000,  
    limit : 3,
    message:{
      statusCode:429,
      message:"Too many requests from this IP , please try again ",
    },
  });

    await connectDB();
    app.use(limiter);

    app.get("/",(req,res)=>{
        res.status(200).json({message:"Swlcome to Saraha App"});
    });

    attachRoutingWithlogger(app, "/api/auth", authRouter, "auth.log");
    attachRoutingWithlogger(app, "/api/user", userRouter, "users.log");
    attachRoutingWithlogger(app, "/api/message", messageRouter, "messages.log");
    app.use("/uploads",express.static(path.resolve("./src/uploads"))); 
    app.use("/api/auth",authRouter);
    app.use("/api/user",userRouter)
    app.use("/api/message",messageRouter)
    app.all("/*dummy",(req,res,next)=>{
    return next(new Error("Not Found Handler",{cause:404}));
  });

  app.use(globalErrorHandler);
};


export default bootstrap; 
