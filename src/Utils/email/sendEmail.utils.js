import nodemailer from "nodemailer" ;

export async function sendEmail ({
  to = "",
  subject = "Sara7a App",
  text = "",
  html = "",
  cc = "",
  bcc = "",
  attachments = [],


}){
  const transporter = nodemailer.createTransport({
  service: "gmail" ,
  auth: {
    user: process.env.EMAIL,
    pass: process.env.APP_PASSWORD, 
  },
});

  const info = await transporter.sendMail({
    from: `"Route Academy" <${process.env.EMAIL}>`,
    to,
    subject,
    text,
    html,
    cc,
    bcc,
    attachments,

  });

};



export const emailSubject ={
  confirmEmail : "Confirm your email",
  resetPassword : "Reset your password",
  welcome : "Welcome to Route Academy",
}