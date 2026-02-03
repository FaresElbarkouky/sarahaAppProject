import {Router} from "express";
import * as messageService from "./message.service.js";
import {cloudFileUpload} from "../../Utils/multer/cloud.multer.js"
import { fileValidation } from "../../Utils/multer/local.multer.js";
import {validation} from "../../Middlewares/validation.middleware.js";
import {authentication, tokenTypeEnum} from "../../Middlewares/authentication.middlewares.js";;
import { getMessageValidation, sendMessageValidation } from "./message.validation.js";
const router = Router();

router.post("/:reciverId/send-message",
    cloudFileUpload({validation:[...fileValidation.images]}).array(
        "attachments",
        3
    ),
    validation(sendMessageValidation),
    messageService.sendMessages);

    
router.post("/:reciverId/sender",
    authentication({tokenType:tokenTypeEnum.access}),
    cloudFileUpload({validation:[...fileValidation.images]}).array(
        "attachments",
        3
    ),
    validation(sendMessageValidation),
    messageService.sendMessages);

router.get("/:userId/get-message",
    authentication({tokenType:tokenTypeEnum.access}),
    validation(getMessageValidation),
    messageService.getMessages);


export default router;