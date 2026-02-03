import {Router} from "express";
import * as authService from "./auth.service.js";
const router = Router();
import{authentication, tokenTypeEnum} from "../../Middlewares/authentication.middlewares.js";
import { validation } from "../../Middlewares/validation.middleware.js";
import { confirmEmailValidation, forgetPasswordValidation,
   loginValidation, logoutValidation, 
   resetPasswordValidation, signupValidation, 
   socialLoginValidation } from "./auth.validation.js";


router.post("/signup",validation(signupValidation),authService.signup);
router.post("/login",validation(loginValidation),authService.login)
router.post("/social-login",validation(socialLoginValidation),authService.loginWithGmail)

router.get(
"/refresh-token",
  authentication({ tokenType: tokenTypeEnum.refresh }),
  authService.refreshToken
);
router.patch("/confirm-email",
  validation(confirmEmailValidation),
  authService.confirmEmail);


router.patch(
  "/forget-password",
  validation(forgetPasswordValidation),
  authService.forgetPassword
);

router.patch(
  "/reset-password",
  validation(resetPasswordValidation),
  authService.resetPassword
);

router.post(
  "/logout",
  validation(logoutValidation),
  authentication({ tokenType: tokenTypeEnum.access }),
  authService.logout
);


export default router;






