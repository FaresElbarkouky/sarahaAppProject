import * as dbService from '../../DB/dbService.js'
import { UserModel } from '../../DB/Models/user.model.js'
import { cloudinaryConfig } from '../../Utils/multer/cloudinary.js'
import  { MessageModel } from '../../DB/Models/message.model.js'
import { successResponse } from '../../Utils/successResponse.utils.js'

export const sendMessages = async (req,res,next)=>{
    const {reciverId}= req.params;
    const {content} = req.body;
if (
    !(await dbService.findOne({
        model: UserModel,
        filter:{
            _id: reciverId,
            deletedAt: {$exists: false},
            confirmedEmail: {$exists: true},
        },
    }))
)
return next (new Error("Invalid Recipient Account",{cause: 404}));

    const attachments = [];
    if (req.files) {
      for (const file of req.files) {
       const { secure_url, public_id } =
        await cloudinaryConfig().uploader.upload(file.path, {
        folder: 'Sara7App/Messages/${reciverId}',
      });
    attachments.push({ secure_url, public_id });
  }
}

const message =  await dbService.create({
    model : MessageModel,
    data : [{
        content,
        attachments,
        reciverId,
        senderId: req.user?._id,
        },
    ],
});

return successResponse({
    res,
    statusCode:201,
    message: "Message Sent Successfully",
    data: {message},
});
};

export const getMessages = async (req,res,next)=>{


return successResponse({
    res,
    statusCode:201,
    message: "Message Sent Successfully",
    data: {message},
});
};