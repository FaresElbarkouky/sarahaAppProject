import {Router} from "express";
import* as userService from "./user.service.js"; 
import{authentication, tokenTypeEnum,authorization} from "../../Middlewares/authentication.middlewares.js";
import { endPoints } from "./user.authorization.js";
import { validation } from "../../Middlewares/validation.middleware.js";
import {shareProfileValidation,
    updateProfileValidation,
    freezeAccountValidation,
     restoreAccountValidation,
     hardDeleteAccountValidation,
     updatePasswordValidation,
     profileImageValidation,
     coverImagesValidation} from "./user.validation.js";
import { fileValidation, localFileUpload } from "../../Utils/multer/local.multer.js";
import { cloudFileUpload } from "../../Utils/multer/cloud.multer.js";
const router = Router();

router.get("/getprofile",
    authentication({tokenType: tokenTypeEnum.access}),
    authorization({accessRoles:endPoints.getProfile}),
    userService.getSingleUser);

router.get("/share-profile/:userId",
    validation(shareProfileValidation),
    userService.shareProfile
);



router.patch("/update-profile",
    validation(updateProfileValidation),
    authentication({tokenType: tokenTypeEnum.access}),
    authorization({accessRoles:endPoints.updateProfile}),
    userService.updateProfile
);

router.delete("{/:userId}/freeze-account",
    validation(freezeAccountValidation),
    authentication({tokenType:tokenTypeEnum.access}),
    authorization({accessRoles:endPoints.freezeAccount}),
    userService.freezeACcount
);

router.patch("/:userId/restore-account/admin",
    validation(restoreAccountValidation),
    authentication({tokenType:tokenTypeEnum.access}),
    authorization({accessRoles:endPoints.restoreAccountByAdmin}),
    userService.restoreAccountByAdmin
);

router.patch("/:userId/restore-account/user",
    validation(restoreAccountValidation),
    authentication({tokenType:tokenTypeEnum.access}),
    authorization({accessRoles:endPoints.restoreAccountByUser}),
    userService.restoreAccountByUser
);

router.delete("/:userId/hard-delete",
    validation(hardDeleteAccountValidation),
    authentication({tokenType:tokenTypeEnum.access}),
    authorization({accessRoles:endPoints.hardDeleteAccount}),
    userService.hardDeleteAccount
);

router.patch("/update-password",
    validation(updatePasswordValidation),
    authentication({tokenType:tokenTypeEnum.access}),
    authorization({accessRoles:endPoints.updatePassword}),
    userService.updatePassword
);
 
router.patch("/update-profile-image",
     authentication({tokenType:tokenTypeEnum.access}),
    cloudFileUpload({validation:[...fileValidation.images]})
    .single("image"),
    validation(profileImageValidation),
    userService.updateProfileImage
);

router.patch(
  "/cover-images",
  authentication({ tokenType: tokenTypeEnum.access }),
  localFileUpload({
    customPath: "User",
    validation: [...fileValidation.images],
  }).array("images", 5),
  validation(coverImagesValidation),
  userService.updateCoverImages
);



export default  router;



