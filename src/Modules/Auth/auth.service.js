
import * as dbService from "../../DB/dbService.js";
import { UserModel,providers } from "../../DB/Models/user.model.js";
import { successResponse } from "../../Utils/successResponse.utils.js";
import { hash, compare } from "../../Utils/hashing/hash.utils.js";
import {encrypt} from "../../Utils/encryption/encryption.utils.js"; 
import {getNewLoginCredentials, logoutEnum} from "../../Utils/token/token.utils.js";
import {OAuth2Client} from "google-auth-library" ;
import {emailEvent} from "../../Utils/events/event.utils.js"
import {customAlphabet} from "nanoid";
import {TokenModel} from "../../DB/Models/token.model.js";


export const signup = async (req, res, next) => {
    const { firstName, lastName, email, password,confirmPassword, gender, phone, role } = req.body;

   
    const existingUser = await dbService.findOne({ model: UserModel, filter: { email } });
    if (existingUser)
        return next(new Error("User already exists", { cause: 409 }));

    
    const hashedPassword = await hash({ plainText: password });
    
    const encryptedPhone = encrypt( phone);
    
const code = customAlphabet("0123456789",6)();
const hashOTP = await hash({plainText:code}); 


emailEvent.emit("confirmEmail",{  to: email,otp: code,firstName});    
    
    const user = await dbService.create({
        model: UserModel,
        data: [{
            firstName,
            lastName,
            email,
            password: hashedPassword,
            gender,
            phone:encryptedPhone,
            role,
            confirmEmailOTP:hashOTP,
        }],
    });

    return successResponse({
        res,
        statusCode: 201,
        message: "User created successfully",
        data: user,
    });
};

export const login = async (req, res, next) => {
    const { email, password } = req.body;

    const user = await dbService.findOne({
        model: UserModel,
        filter: { email },
    });
    
    if (!user)
        return next(new Error("User not found", { cause: 401 }));

    const isMatch = await compare({ plainText: password, hash: user.password });
    if (!isMatch)
        return next(new Error("Invalid password", { cause: 401 }));
    if(!user.confirmEmail)
         return next(new Error("In-valid email or user already verified",{cause:401}));

    const NewCredentials = await getNewLoginCredentials(user);

    return successResponse({
        res,
        statusCode: 200,
        message: "User logged in successfully",
        data: {NewCredentials},
    });
};

export const logout = async (req,res,next) =>{
  const {flag} = req.body;
  
  let status = 200;
  switch(flag){
    case logoutEnum.logoutFromAllDevices:
      
      await dbService.updateOne({
        model : UserModel,
        filters :{_id: req.user._id},
        data : {
          changeCredentialsTime : Date.now(),
        },
      });
      break;
      default:
         
  await dbService.create({
  model: TokenModel,
  data: [
    {
      jti: req.decoded.jti,
      userId: req.user._id,
      expiresIn: Date.now() - req.decoded.exp,
    },
  ],
});
    break;
    status = 201;
  };

 

return successResponse({
  res,
  statusCode: status,
  message: "User logged out successfully",
});
};

export const confirmEmail = async (req,res,next)=>{
    const {email,otp} = req.body;
    const user = await dbService.findOne({
        model: UserModel,
        filter: {
            email,
            confirmEmail: {$exists:false},
            confirmEmailOTP: {$exists:true},
        },
    });
    if(!user) return next(new Error("In-valid email or user already verified",{cause:401}));

    if (!await compare({plainText:otp,hash:user.confirmEmailOTP }))
    return next(new Error("In-valid OTP",{cause:400}));
    await dbService.updateOne({
        model:UserModel,
        filters:{email},
        data:{
            confirmEmail: Date.now(),
            $unset:{confirmEmailOTP:true},
            $inc :{__v:1},
        },
    });
    return successResponse({
        res,
        statusCode:200,
        message:"Email Confirmed Successfully",
        
    });

};

async function verifyGoogleAccount({idToken}){
 const client = new OAuth2Client();
 const ticket = await client.verifyIdToken({
      idToken,
      audience: process.env.CLINT_ID,  
  });
  const payload = ticket.getPayload();
 
  return payload;
}

export const loginWithGmail = async (req,res,next) =>{
 const{idToken} = req.body;
 const {email, email_verified, picture ,given_name ,family_name} =
   await verifyGoogleAccount({idToken});

  if(!email_verified)
    return next (new Error("Email not verified by google", {cause:401}));

  const user = await dbService.findOne({
    model :UserModel,
    filter : {email},
  });

  if(user){
    if(user.provider === providers.google){
      const NewCredentials = await getNewLoginCredentials(user);
    return successResponse({
        res,
        statusCode: 200,
        message: "User logged in successfully",
        data: {NewCredentials},
    });

    }
  }

  const newUser = await dbService.create({
    model : UserModel,
    data : [{
        email,
        firstName: given_name,
        lastName: family_name,
        photo: picture,
        provider: providers.google,
        comfirmEmail: Date.now(),

    }],
  });
     
      const NewCredentials = await getNewLoginCredentials(user);
    
      return successResponse({
        res,
        statusCode: 201,
        message: "User created successfully",
        data: {NewCredentials},
    });
}; 
export const refreshToken = async (req, res, next) => {
    const user = req.user;
      const NewCredentials = await getNewLoginCredentials(user);

    return successResponse({
        res,
        statusCode: 200,
        message: "User logged in successfully",
        data: {NewCredentials},
    });
    
};
 

export const forgetPassword = async (req, res, next) => {
  const { email } = req.body;

  const otp = await customAlphabet("0123456789", 6)();
  const hashOTP = await hash({ plainText: otp });

  const user = await dbService.findOneAndUpdate({
      model: UserModel,
      filters: {
        email,
        provider: providers.system,
        confirmEmail: { $exists: true },
        deletedAt: { $exists: false },
      },
      data: {
        forgetPasswordOTP: hashOTP,
      },
    });
if (!user)
    return next(
        new Error("User Not Found Or Email Not Confirmed", { cause: 404 })
    );

emailEvent.emit("forgetPassword", {
    to: user.email,
    firstName: user.firstName,
      otp,
});

return successResponse({
    res,
    statusCode: 200,
    message: "Check Your Inbox",
});

};


export const resetPassword = async (req, res, next) => {
  const { email, otp,password } = req.body;

  const user = await dbService.findOne({
      model: UserModel,
      filters: {
        email,
        provider: providers.system,
        confirmEmail: { $exists: true },
        deletedAt: { $exists: false },
        forgetPasswordOTP : {$exists : true},
      },
    });
if (!user)
    return next(new Error("Invalid account", { cause: 404 }));
if (!await compare({ plainText: otp, hash: user.forgetPasswordOTP })) {
  return next(new Error("Invalid OTP", { cause: 400 }));
}

const hashedPassword = await hash({plainText : password});
await dbService.updateOne({
    model : UserModel,
    filters : {email},
    data: {
      $set: { password: hashedPassword },
      $unset: { forgetPasswordOTP: 1 },
      $inc: { __v: 1 },
  },
});

return successResponse({
    res,
    statusCode: 200,
    message: "password reset successfully",
});

};