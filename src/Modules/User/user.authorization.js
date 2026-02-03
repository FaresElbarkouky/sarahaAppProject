import {roles} from "../../DB/Models/user.model.js";
import { hardDeleteAccountValidation } from "./user.validation.js";

export const endPoints = {
    getProfile: [roles.admin,roles.user],
    updateProfile: [roles.admin,roles.user],
    freezeAccount : [roles.admin,roles.user],
    restoreAccountByAdmin : [roles.admin],
    restoreAccountByUser : [roles.user],
    hardDeleteAccount : [roles.admin],
    updatePassword : [roles.admin,roles.user],
};