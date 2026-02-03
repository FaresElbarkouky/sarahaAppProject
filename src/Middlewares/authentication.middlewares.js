import { verifyToken }  from "../Utils/token/token.utils.js";
import * as dbservice from "../DB/dbService.js";
import {UserModel} from "../DB/Models/user.model.js"; 
import {getSignature} from "../Utils/token/token.utils.js";
import { TokenModel } from "../DB/Models/token.model.js";
import { login } from "../Modules/Auth/auth.service.js";

export const tokenTypeEnum = {
        access: "access",
        refresh: "refresh",
};

const decodedToken = async ({
    authorization,
    tokenType = tokenTypeEnum.access,
    next,
})=> {

     if(!authorization)
        return next(new Error(" authorization is not provided",{cause:400}));  

    const [bearer,token] = authorization.split(" ") || [];
    if(!bearer || !token)
        return next(new Error("In Valid Token",{cause:400}));  
  
 
    let signature = await getSignature({
        signatureLevel: bearer,
    });

 const decoded = verifyToken ({
        token,
        signature:tokenType=== tokenTypeEnum.access
        ?signature.accessSignature
        :signature.refreshSignature,
      });
      
if (
  decoded.jti &&
  await dbservice.findOne({
    model: TokenModel,
    filters: {
      jti: decoded.jti,
    },
  })) 
  return next(new Error("Token Is Revoked",{cause : 401}));

    const user = await dbservice.findById({
        model: UserModel,
        id: decoded._id,
    });
    
    if(!user) return next(new Error ("In Valid User ID",{cause:404}));
    if (user.changeCredentialsTime?.getTime() > decoded.iat * 1000) {
  return next(new Error("Token is Expired", { cause: 401 }));
};
   return {user,decoded};
};
export const authentication  = ({tokenType= tokenTypeEnum.access})=> {
    return async (req,res,next)=>{

        const{user,decoded} = await decodedToken({
            authorization: req.headers.authorization,
            tokenType,
            next,
        })|| {};
        req.user = user;
        req.decoded = decoded ;
        return next();
    };
};

export const authorization=({accessRoles = [ ]})=>{
    return async (req,res,next)=>{
        if(!accessRoles.includes(req.user.role))
            return next(new Error("Unauthorized",{cause:403}));
        return next();
    };
};




