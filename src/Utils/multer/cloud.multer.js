import multer from "multer";
import { cloudinaryConfig } from "./cloudinary.js";

export const cloudFileUpload = ({ validation = [] }) => {
  const storage = multer.diskStorage({});

  const fileFilter = (req, file, cb) => {
    if (validation.includes(file.mimetype)) {
      cb(null, true);
    } else {
      return cb(new Error("Invalid File Type"), false);
    }
  };  

  return multer({
    fileFilter,
    storage,
  });
};


export const uploadCloudinary = (filePath, folder) => {
  return cloudinaryConfig().uploader.upload(filePath, {
    folder, 
  });
};


export const destroyCloudinary = (publicId) => {
  return cloudinaryConfig().uploader.destroy(publicId);
};