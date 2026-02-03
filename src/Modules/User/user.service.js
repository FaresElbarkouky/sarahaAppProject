
import { decrypt, encrypt } from "../../Utils/encryption/encryption.utils.js";
import { successResponse } from "../../Utils/successResponse.utils.js";
import * as dbService from "../../DB/dbService.js";
import { roles, UserModel } from "../../DB/Models/user.model.js";
import { compare, hash } from "../../Utils/hashing/hash.utils.js";
import { logoutEnum } from "../../Utils/token/token.utils.js";
import { TokenModel } from "../../DB/Models/token.model.js";
import {destroyCloudinary, uploadCloudinary} from "../../Utils/multer/cloud.multer.js";
export const getSingleUser = async(req,res,next)=>{
     
    req.user.phone = decrypt(req.user.phone);
    const user = await dbService.findById({
    model: UserModel,
    id: req.user._id,
    populate: [{ path: "messages" }],
    });
    return successResponse({
        res,
        statusCode:200,
        message:"user fetched successfully",
        data:{user},
    });
};

 export const shareProfile =async (req,res,next)=>{
    const {userId} = req.params;

    const user = await dbService.findOne({
        model : UserModel,
        filters:{_id : userId,confirmEmail:{$exists : true}},
    });

        return user
        ? successResponse({
            res,
            statusCode : 200,
            message : "user fetched successfully",
            data : {user},
           })
          : next(new Error("Invalid or not verfied account",{cause:404}));  
       

};

 export const updateProfile =async (req,res,next)=>{
    if (req.body.phone)
        req.body.phone = await encrypt(req.body.phone);

    const updatedUser = await dbService.findOneAndUpdate({
        model : UserModel,
        filters:{_id:req.user._id},
        data : req.body, 
    });

        return updatedUser
        ? successResponse({
            res,
            statusCode : 200,
            message : "user updated successfully",
            data : {updatedUser},
           })
          : next(new Error("Invalid account",{cause:404}));  
       

};

 export const freezeACcount =async (req,res,next)=>{

    const {userId} = req.params;
    
    if(userId && req.user.role !== roles.admin)
        return next(
    new Error("you are not authorized to freeze this account" , {cause : 403})
   );

    const updatedUser = await dbService.findOneAndUpdate({
      model: UserModel,
      filters: {_id: userId || req.user._id, deletedAt: { $exists: false } },
       data : {
            $unset : {
            restoredAt : "",
            restoredBy : "",
            },
            $set:{
            deletedAt : Date.now(),
            deletedBy: req.user._id,
            },
  },
});

return updatedUser
  ? successResponse({
      res,
      statusCode: 200,
      message: "User frozen successfully",
      data: { updatedUser },
    })
  : next(new Error("Invalid Account", { cause: 404 }));
  
};

 export const restoreAccountByAdmin =async (req,res,next)=>{

    const {userId} = req.params;
    
    const updateUser = await dbService.findOneAndUpdate({
        model : UserModel,
        filters : {
            _id : userId,
            deletedAt : {$exists : true},
            deletedBy : {$ne : userId},
        },
        data : {
            $unset : {
            deletedAt : true,
            deletedBy : true,
            },
            restoreAt : Date.now(),
            restoredBy: req.user._id,
        },

    });
    
    return updateUser
      ? successResponse({
         res,
        statusCode: 200,
         message: "account restored successfully",
         data: { updateUser },
    })
  : next(new Error("Invalid Account", { cause: 404 }));
   

};

 export const restoreAccountByUser =async (req,res,next)=>{

    const {userId} = req.params;
    
    const updateUser = await dbService.findOneAndUpdate({
        model : UserModel,
        filters : {
            _id : userId,
            deletedAt : {$exists : true},
            
        },
        data : {
            $unset : {
            deletedAt : "",
            deletedBy : "",
            },
            $set:{
            restoredAt: Date.now(),
            restoredBy: req.user._id,
            },
        },

    });
    
    return updateUser
      ? successResponse({
         res,
         statusCode: 200,
         message: "account restored successfully",
         data: { updateUser },
    })
  : next(new Error("Invalid Account", { cause: 404 }));
   

};

 export const hardDeleteAccount =async (req,res,next)=>{

    const {userId} = req.params;
    
    const User = await dbService.deleteOne({
        model : UserModel,
        filters : {
            _id : userId,
            deletedAt : {$exists : true},  
        },
        
    });
    
    return User.deletedCount
      ? successResponse({
         res,
         statusCode: 200,
         message: "account deleted successfully",
         
    })
  : next(new Error("Invalid Account", { cause: 404 }));
   
};

 export const updatePassword =async (req,res,next)=>{

    const {oldPassword,password,flag} = req.body;
    let updatedData = {};

switch (flag) {
  case logoutEnum.logoutFromAllDevices:
    updatedData.changeCredentialsTime = Date.now();
    break;

  case logoutEnum.logout:
    await dbService.create({
      model: TokenModel,
      data: [
        {
          jti: req.decoded.jti,
          userId: req.user._id,
          expiresIn: Date.now() + req.decoded.iat,
        },
      ],
    });
    break;

  default:
    break;
}
    
    if(!await compare ({plainText:oldPassword,hash: req.user.password}))
        return next (new Error("old password is incorrect"),{cause:400});
    
     const user = await dbService.findOneAndUpdate({
        model : UserModel,
        filters : {
            _id : req.user._id,
        },
        data: {
            password : await hash({plainText:password}),
            ...updatedData,
        },
    });

    return user
      ? successResponse({
         res,
         statusCode: 200,
         message: "password updated successfully",
         data : {user},
         
    })
  : next(new Error("Invalid data", { cause: 404 }));
   
};

 export const updateProfileImage =async (req,res,next)=>{

const { secure_url, public_id } = await uploadCloudinary(
  req.file.path,
  `Sara7a-App/Users/${req.user._id}`
);

const user = await dbService.findOneAndUpdate({
   model: UserModel,
   filters: { _id: req.user._id },
   data: {
    profileCloudImage: {public_id,secure_url},
   },
});
 if(req.user.profileCloudImage?.public_id){
     await destroyCloudinary(req.user.profileCloudImage?.public_id);
 }
  return successResponse({
         res,
         statusCode: 200,
         message: "profile image updated successfully",
         data : {user},
});
 };

 export const updateCoverImages = async (req, res, next) => {
  
 const attachments = []
 for (const file of req.files){
  const { secure_url, public_id } = await uploadCloudinary(
 file.path,
  `Sara7a-App/Users/${req.user._id}`
);
  attachments.push({ secure_url, public_id });
 }

 const user = await dbService.findOneAndUpdate({
   model: UserModel,
   filters: { _id: req.user._id },
   data: {
    coverCloudImages: attachments ,
   },
});

  return successResponse({
    res,
    statusCode: 200,
    message: "cover Image Updated successfully",
    data: user,
  });
};
