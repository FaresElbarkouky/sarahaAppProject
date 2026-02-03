import { EventEmitter } from "node:events";
import { sendEmail,emailSubject } from "../email/sendEmail.utils.js";
export const emailEvent = new EventEmitter();
import { template } from "../email/generateHtml.js";

emailEvent.on("confirmEmail", async (data) => {
      await sendEmail({
            to: data.to,
            text: "Welcome to Route Academy",
            html: template(data.otp,data.firstName,emailSubject.confirmEmail
            ),
            subject: emailSubject.confirmEmail,
             
    });
});


emailEvent.on("forgetPassword", async (data) => {
  await sendEmail({
    to: data.to,
    subject: emailSubject.resetPassword,
    html: template(data.otp, data.firstName, emailSubject.resetPassword),
  });
});