import joi from "joi";
import { Types } from "mongoose";

 
export const generalFields = {
        firstName: joi.string().min(3).max(20).required(),
        lastName: joi.string().min(3).max(20).required(),
        email :  joi.string().email({
            minDomainSegments:2,
            maxDomainSegments:5,
            tlds:{allow:["com","net","edu","io","gov","org"]},
        }).required(),
        password : joi.string().required().pattern(/^[A-Za-z\d@#$!%*?&]{8,20}$/),
        confirmPassword: joi.ref("password"),
        gender:joi.string().valid("male","female").default("male"),
        role: joi.string().valid("USER","ADMIN").default("USER"),
        phone : joi.string().pattern(/(^002|\+2)?01[0125]\d{8}$/),
        id:joi.string().custom((value, helper) => {
           return ( Types.ObjectId.isValid(value) || helper.message("Invalid ObjectId format")
       );
    }),
    file:{
        fieldname: joi.string(),
        originalname: joi.string(),
        encoding: joi.string(),
        mimetype: joi.string(),
        size: joi.number().positive(),
        path: joi.string(),
        filename: joi.string(),
        finalPath: joi.string(),
        destination: joi.string()
        },
        otp : joi.string().pattern(/^\d{6}/),

     
}; 

export const validation =(schema) =>{
   return (req,res,next)=>{

        const validationError = [];

        for(const key of Object.keys(schema)){
         const validationResults = schema[key].validate(req[key],{abortEarly: false});
        if (validationResults.error) 
           validationError.push({key,details:validationResults.error.details})
    
    };
        if (validationError.length)
            return res.status(400).json({error:"Validation error",details:validationError});
         return next();                
    };
};
