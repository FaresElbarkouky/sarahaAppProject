import joi from "joi";
import { generalFields } from "../../Middlewares/validation.middleware.js";
import { logoutEnum } from "../../Utils/token/token.utils.js";
import { fileValidation } from "../../Utils/multer/local.multer.js";



export const shareProfileValidation = {
  params: joi.object({
    userId: generalFields.id.required(),
  }),
};


export const updateProfileValidation = {
  body: joi.object({
    firstName: generalFields.firstName,
    lastName: generalFields.lastName,
    phone : generalFields.phone,
    gender : generalFields.gender,
  }),
};

export const freezeAccountValidation = {
  params: joi.object({
   userId : generalFields.id,
  }),
};

export const restoreAccountValidation = {
  params: joi.object({
   userId : generalFields.id.required(),
  }),
};


export const hardDeleteAccountValidation = {
  params: joi.object({
   userId : generalFields.id.required(),
  }),
};

export const updatePasswordValidation ={
  body : joi.object({
    flag : joi.string().valid(...Object.values(logoutEnum)).default(logoutEnum.stayLoggedIn),
    oldPassword : generalFields.password.required(),
    password : generalFields.password.not(joi.ref("oldPassword")),
    confirmPassword : generalFields.confirmPassword,
    
  }),
};

export const profileImageValidation = {
  file: joi.object({
    fieldname: joi.string().valid("image").required(),
    originalname: joi.string().required(),
    encoding: joi.string().required(),
    mimetype: joi.string().required(),
    images: fileValidation.images,
    size: joi.number().max(5 * 1024 * 1024).required(),
    path: joi.string().required(),
    filename: joi.string().required(),
    finalPath: joi.string(),
    destination: joi.string().required(),
  }).required(),
};

export const coverImagesValidation = {
  files: joi.array()
  .items(
    joi.object({
    fieldname: joi.string().valid("images").required(),
    originalname: joi.string().required(),
    encoding: joi.string().required(),
    mimetype: joi.string().required(),
    images: fileValidation.images,
    size: joi.number().max(5 * 1024 * 1024).required(),
    path: joi.string().required(),
    filename: joi.string().required(),
    finalPath: joi.string().required(),
    destination: joi.string().required(),
  }).required(),
)
.required()

};