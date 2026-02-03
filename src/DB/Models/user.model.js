import mongoose, { Schema } from "mongoose";

export const genderEnum = {
    male:"male",
    female:"female",
};
export const providers={
    system : "system",
    google : "google",
};
export const roles={
    user : "USER",
    admin : "ADMIN",
};


const userSchema = new Schema({
    firstName: {
        type: String, 
        required: true,
        trim: true,
        minlength: [3, "First name must be at least 3 characters long"],
        maxlength: [20, "First name must be at most 50 characters long"]
},
    lastName: {
        type: String, 
        required: true,
        trim: true,
        minlength: [3, "Last name must be at least 3 characters long"],
        maxlength: [20, "Last name must be at most 50 characters long"]
    },
    email: {
        type: String, 
        required: true,
        unique: true,
        trim: true,
        lowercase: true,
    
    },
    password:{
        type: String, 
        required:function(){
            return this.provider == providers.system?true:false;
        },
    },
    gender : {
        type: String, 
        enum:{
            values:Object.values(genderEnum),
            message:"gender must be male or female",
        },
        default:genderEnum.male,
    
    },
    phone: String,
    confirmEmail:Date,
    profileImage: String,
    coverImages: [String],
    profileCloudImage:{public_id: String, secure_url: String},
    coverCloudImages:[{public_id: String, secure_url: String}],

    confirmEmailOTP:String,
    deletedAt : Date,
    deletedBy :{type: mongoose.Schema.Types.ObjectId, ref : "User"},
    restoredAt : Date,
    restoredBy :{type: mongoose.Schema.Types.ObjectId, ref : "User"},
    forgetPasswordOTP : String,
    changeCredentialsTime : Date,

    
    provider:{
        type: String,
        enum: {
            values:Object.values(providers),
            message:"provider must be either system or google ",
        },
        default: providers.system,
    },
    role:{
        type: String,
        enum: {
            values:Object.values(roles),
            message:"role must be either USER or ADMIN ",
        },
        default: roles.user,
    },
    
},
{ timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);
    userSchema.virtual ("messages", {
      
      localField: "_id",
      foreignField: "reciverId",
      ref: "Message",
    });
  export const UserModel =
        mongoose.models.User || mongoose.model("User", userSchema);




