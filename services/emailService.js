const fs = require('fs');
const path = require('path');
const transporter = require('../config/nodemailer');

const loadTemplate = (templateName) => {
  return fs.readFileSync(path.join(__dirname, '..', 'templates', `${templateName}.html`), 'utf-8');
};

const sendEmail = async (options) => {
  const mailOptions = {
    from: `"AutoCare" <${process.env.EMAIL_USER}>`,
    to: options.email,
    subject: options.subject,
    html: options.html,
    attachments: options.attachments || []
  };

  await transporter.sendMail(mailOptions);
};

const emailService = {
  sendWelcomeEmail: async (user) => {
    let html = loadTemplate('welcomeEmail');
    html = html.replace('{{name}}', user.name);
    await sendEmail({ email: user.email, subject: 'Welcome to AutoCare!', html });
  },

  sendOTPEmail: async (user, otp) => {
    let html = loadTemplate('otpEmail');
    html = html.replace('{{name}}', user.name).replace('{{otp}}', otp);
    await sendEmail({ email: user.email, subject: 'Your AutoCare OTP Code', html });
  },

  sendPasswordResetEmail: async (user, otp) => {
    let html = loadTemplate('resetPasswordEmail');
    html = html.replace('{{name}}', user.name).replace('{{otp}}', otp);
    await sendEmail({ email: user.email, subject: 'Password Reset Request', html });
  },

  sendServiceSubmittedEmail: async (user, serviceRequest) => {
    let html = loadTemplate('serviceSubmittedEmail');
    html = html.replace('{{name}}', user.name).replace('{{issueType}}', serviceRequest.issueType);
    await sendEmail({ email: user.email, subject: 'Service Request Submitted Successfully', html });
  },

  sendStatusUpdateEmail: async (user, serviceRequest, newStatus) => {
    let html = loadTemplate('statusUpdateEmail');
    html = html.replace('{{name}}', user.name)
               .replace('{{issueType}}', serviceRequest.issueType)
               .replace('{{status}}', newStatus);
    await sendEmail({ email: user.email, subject: `Service Update: ${newStatus}`, html });
  },

  sendInvoiceEmail: async (user, invoice, pdfUrl) => {
    let html = loadTemplate('invoiceEmail');
    html = html.replace('{{name}}', user.name)
               .replace('{{invoiceNumber}}', invoice.invoiceNumber)
               .replace('{{totalAmount}}', invoice.totalAmount)
               .replace('{{pdfUrl}}', pdfUrl);
    await sendEmail({ email: user.email, subject: `Invoice for your recent service - ${invoice.invoiceNumber}`, html });
  },

  sendServiceCompletedEmail: async (user, serviceRequest) => {
    let html = loadTemplate('statusUpdateEmail');
    html = html.replace('{{name}}', user.name)
               .replace('{{issueType}}', serviceRequest.issueType)
               .replace('{{status}}', 'Completed');
    await sendEmail({ email: user.email, subject: 'Service Completed', html });
  },

  sendAdminNewRequestAlert: async (serviceRequest, user) => {
    const html = `<h2>New Service Request</h2><p>User: ${user.name}</p><p>Issue: ${serviceRequest.issueType}</p>`;
    await sendEmail({ email: process.env.ADMIN_EMAIL, subject: 'New Service Request Alert', html });
  }
};

module.exports = emailService;
