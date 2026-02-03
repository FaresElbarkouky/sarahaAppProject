import joi from "joi";
import { generalFields } from "../../Middlewares/validation.middleware.js";
import { fileValidation } from "../../Utils/multer/local.multer.js";

export const sendMessageValidation = {
    
        params : joi.object({
            reciverId : generalFields.id
        }).required(),

        body: joi.object({
          content : joi.string().min(2).max(20000),
        }),
    
    files: joi.array().items(joi.object({
        fieldname: joi.string().valid("attachments").required(),
        originalname: joi.string().required(),
        encoding: joi.string().required(),
        mimetype: joi.string().valid(...fileValidation.images).required(),
        size: joi.number().max(5 * 1024 * 1024).required(),
        path: joi.string().required(),
        filename: joi.string().required(),
        destination: joi.string().required(),
      }))
    
      .min(0).max(3)
};

export const getMessageValidation = {
  params: joi
    .object({
      userId: generalFields.id.required(),
    })
    .required(),
};