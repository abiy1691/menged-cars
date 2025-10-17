import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

// Create transporter
const createTransporter = () => {
  return nodemailer.createTransporter({
    service: process.env.EMAIL_SERVICE || 'gmail',
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.EMAIL_PORT) || 587,
    secure: false, // true for 465, false for other ports
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
    tls: {
      rejectUnauthorized: false
    }
  });
};

// Send email function
export const sendEmail = async (options) => {
  try {
    const transporter = createTransporter();

    const mailOptions = {
      from: `"Menged Cars" <${process.env.EMAIL_FROM || process.env.EMAIL_USER}>`,
      to: options.to,
      subject: options.subject,
      html: options.html,
      text: options.text,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('📧 Email sent successfully:', info.messageId);
    return info;
  } catch (error) {
    console.error('❌ Email sending failed:', error);
    throw new Error('Email sending failed');
  }
};

// Email templates
export const emailTemplates = {
  // Welcome email template
  welcome: (name, verificationUrl) => ({
    subject: 'Welcome to Menged Cars - Verify Your Account',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #228B22, #32CD32); padding: 20px; text-align: center;">
          <h1 style="color: white; margin: 0;">Welcome to Menged Cars</h1>
        </div>
        <div style="padding: 20px; background: #f9f9f9;">
          <h2>Hello ${name}!</h2>
          <p>Thank you for joining Menged Cars, Ethiopia's trusted car marketplace.</p>
          <p>To complete your registration, please verify your email address by clicking the button below:</p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${verificationUrl}" style="background: #228B22; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block;">
              Verify Email Address
            </a>
          </div>
          <p>If the button doesn't work, copy and paste this link into your browser:</p>
          <p style="word-break: break-all; color: #666;">${verificationUrl}</p>
          <p>This link will expire in 24 hours.</p>
        </div>
        <div style="background: #333; color: white; padding: 20px; text-align: center;">
          <p>&copy; 2024 Menged Cars. All rights reserved.</p>
        </div>
      </div>
    `
  }),

  // Password reset template
  passwordReset: (name, resetUrl) => ({
    subject: 'Reset Your Menged Cars Password',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #228B22, #32CD32); padding: 20px; text-align: center;">
          <h1 style="color: white; margin: 0;">Password Reset Request</h1>
        </div>
        <div style="padding: 20px; background: #f9f9f9;">
          <h2>Hello ${name}!</h2>
          <p>We received a request to reset your password for your Menged Cars account.</p>
          <p>Click the button below to reset your password:</p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${resetUrl}" style="background: #DC143C; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block;">
              Reset Password
            </a>
          </div>
          <p>If you didn't request this password reset, please ignore this email.</p>
          <p>This link will expire in 1 hour for security reasons.</p>
        </div>
        <div style="background: #333; color: white; padding: 20px; text-align: center;">
          <p>&copy; 2024 Menged Cars. All rights reserved.</p>
        </div>
      </div>
    `
  }),

  // Car approval notification
  carApproved: (name, carTitle) => ({
    subject: 'Your Car Listing Has Been Approved!',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #228B22, #32CD32); padding: 20px; text-align: center;">
          <h1 style="color: white; margin: 0;">Car Listing Approved</h1>
        </div>
        <div style="padding: 20px; background: #f9f9f9;">
          <h2>Great news, ${name}!</h2>
          <p>Your car listing "<strong>${carTitle}</strong>" has been approved and is now live on Menged Cars marketplace.</p>
          <p>Potential buyers can now view and book your car. We'll notify you when someone shows interest.</p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${process.env.FRONTEND_URL}/my-listings" style="background: #228B22; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block;">
              View My Listings
            </a>
          </div>
        </div>
        <div style="background: #333; color: white; padding: 20px; text-align: center;">
          <p>&copy; 2024 Menged Cars. All rights reserved.</p>
        </div>
      </div>
    `
  }),

  // Booking notification
  bookingNotification: (ownerName, carTitle, buyerInfo) => ({
    subject: 'Someone is Interested in Your Car!',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #2563EB, #4F46E5); padding: 20px; text-align: center;">
          <h1 style="color: white; margin: 0;">New Booking Request</h1>
        </div>
        <div style="padding: 20px; background: #f9f9f9;">
          <h2>Hello ${ownerName}!</h2>
          <p>Great news! Someone is interested in your car "<strong>${carTitle}</strong>".</p>
          <p>A manager will contact you soon to coordinate the meeting with the potential buyer.</p>
          <p><strong>Next Steps:</strong></p>
          <ul>
            <li>Wait for our manager to contact you</li>
            <li>Prepare your car for viewing</li>
            <li>Bring all necessary documents</li>
          </ul>
        </div>
        <div style="background: #333; color: white; padding: 20px; text-align: center;">
          <p>&copy; 2024 Menged Cars. All rights reserved.</p>
        </div>
      </div>
    `
  }),

  // New feedback notification to admins
  newFeedback: (adminName, customerName, subject, message, category, priority, feedbackId) => ({
    subject: `New Feedback: ${subject}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #DC143C, #FF6B6B); padding: 20px; text-align: center;">
          <h1 style="color: white; margin: 0;">New Customer Feedback</h1>
        </div>
        <div style="padding: 20px; background: #f9f9f9;">
          <h2>Hello ${adminName}!</h2>
          <p>A customer has submitted new feedback that requires your attention.</p>
          
          <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #DC143C;">
            <h3 style="margin-top: 0; color: #333;">Feedback Details:</h3>
            <ul style="list-style: none; padding: 0;">
              <li><strong>From:</strong> ${customerName}</li>
              <li><strong>Subject:</strong> ${subject}</li>
              <li><strong>Category:</strong> ${category}</li>
              <li><strong>Priority:</strong> <span style="color: ${priority === 'urgent' ? '#DC143C' : priority === 'high' ? '#FF8C00' : priority === 'medium' ? '#FFD700' : '#228B22'}; font-weight: bold;">${priority.toUpperCase()}</span></li>
            </ul>
          </div>
          
          <div style="background: #f8f9fa; padding: 15px; border-radius: 5px; margin: 20px 0;">
            <h4 style="margin-top: 0; color: #333;">Message:</h4>
            <p style="margin-bottom: 0; white-space: pre-wrap;">${message}</p>
          </div>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="${process.env.FRONTEND_URL}/admin/feedback/${feedbackId}" 
               style="background: #DC143C; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">
              View & Respond
            </a>
          </div>
          
          <p>Please respond to this feedback promptly to maintain customer satisfaction.</p>
        </div>
        <div style="background: #333; color: white; padding: 20px; text-align: center;">
          <p>&copy; 2024 Menged Cars. All rights reserved.</p>
        </div>
      </div>
    `
  }),

  // Feedback response to customer
  feedbackResponse: (customerName, originalSubject, originalMessage, adminResponse, adminName, feedbackId) => ({
    subject: `Response to your feedback: ${originalSubject}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #228B22, #32CD32); padding: 20px; text-align: center;">
          <h1 style="color: white; margin: 0;">Feedback Response</h1>
        </div>
        <div style="padding: 20px; background: #f9f9f9;">
          <h2>Hello ${customerName}!</h2>
          <p>Thank you for your feedback. We have reviewed your message and here's our response:</p>
          
          <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #6c757d;">
            <h3 style="margin-top: 0; color: #333;">Your Original Message:</h3>
            <p><strong>Subject:</strong> ${originalSubject}</p>
            <p style="background: #f8f9fa; padding: 10px; border-radius: 4px; white-space: pre-wrap;">${originalMessage}</p>
          </div>
          
          <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #228B22;">
            <h3 style="margin-top: 0; color: #333;">Our Response:</h3>
            <p style="white-space: pre-wrap;">${adminResponse}</p>
            <p style="margin-top: 15px; font-size: 14px; color: #666;"><strong>Responded by:</strong> ${adminName}</p>
          </div>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="${process.env.FRONTEND_URL}/my-feedback/${feedbackId}" 
               style="background: #228B22; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">
              View Full Conversation
            </a>
          </div>
          
          <p>If you need further assistance, please don't hesitate to submit additional feedback.</p>
        </div>
        <div style="background: #333; color: white; padding: 20px; text-align: center;">
          <p>&copy; 2024 Menged Cars. All rights reserved.</p>
        </div>
      </div>
    `
  }),

  // Feedback status update
  feedbackStatusUpdate: (customerName, subject, status, adminName, feedbackId) => ({
    subject: `Feedback ${status}: ${subject}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, ${status === 'resolved' ? '#228B22, #32CD32' : '#4F46E5, #6366F1'}); padding: 20px; text-align: center;">
          <h1 style="color: white; margin: 0;">Feedback ${status === 'resolved' ? 'Resolved' : 'Updated'}</h1>
        </div>
        <div style="padding: 20px; background: #f9f9f9;">
          <h2>Hello ${customerName}!</h2>
          <p>We wanted to update you on the status of your feedback.</p>
          
          <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid ${status === 'resolved' ? '#228B22' : '#4F46E5'};">
            <h3 style="margin-top: 0; color: #333;">Feedback Status Update:</h3>
            <ul style="list-style: none; padding: 0;">
              <li><strong>Subject:</strong> ${subject}</li>
              <li><strong>Status:</strong> <span style="color: ${status === 'resolved' ? '#228B22' : '#4F46E5'}; font-weight: bold;">${status.toUpperCase()}</span></li>
              <li><strong>Updated by:</strong> ${adminName}</li>
            </ul>
          </div>
          
          ${status === 'resolved' ? `
          <div style="background: #d4edda; border: 1px solid #c3e6cb; padding: 15px; border-radius: 5px; margin: 20px 0;">
            <h4 style="margin-top: 0; color: #155724;">✅ Issue Resolved</h4>
            <p style="margin-bottom: 0;">We're glad we could help resolve your concern. If you have any other questions or feedback, please don't hesitate to reach out.</p>
          </div>
          ` : ''}
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="${process.env.FRONTEND_URL}/my-feedback/${feedbackId}" 
               style="background: ${status === 'resolved' ? '#228B22' : '#4F46E5'}; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">
              View Feedback Details
            </a>
          </div>
          
          <p>Thank you for helping us improve Menged Cars!</p>
        </div>
        <div style="background: #333; color: white; padding: 20px; text-align: center;">
          <p>&copy; 2024 Menged Cars. All rights reserved.</p>
        </div>
      </div>
    `
  }),

  // Feedback escalation notification to managers
  feedbackEscalation: (managerName, customerName, subject, message, escalationReason, escalationNote, adminName, feedbackId) => ({
    subject: `🚨 ESCALATED: ${subject}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #DC143C, #FF4444); padding: 20px; text-align: center;">
          <h1 style="color: white; margin: 0;">🚨 Feedback Escalated</h1>
        </div>
        <div style="padding: 20px; background: #f9f9f9;">
          <h2>Hello ${managerName}!</h2>
          <p>An admin has escalated a customer feedback that requires your immediate attention.</p>
          
          <div style="background: #fff3cd; border: 1px solid #ffeaa7; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h3 style="margin-top: 0; color: #856404;">⚠️ Escalation Details:</h3>
            <ul style="list-style: none; padding: 0;">
              <li><strong>Escalated by:</strong> ${adminName}</li>
              <li><strong>Reason:</strong> ${escalationReason}</li>
              ${escalationNote ? `<li><strong>Note:</strong> ${escalationNote}</li>` : ''}
            </ul>
          </div>
          
          <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #DC143C;">
            <h3 style="margin-top: 0; color: #333;">Original Feedback:</h3>
            <ul style="list-style: none; padding: 0;">
              <li><strong>From:</strong> ${customerName}</li>
              <li><strong>Subject:</strong> ${subject}</li>
              <li><strong>Priority:</strong> <span style="color: #DC143C; font-weight: bold;">HIGH (Escalated)</span></li>
            </ul>
          </div>
          
          <div style="background: #f8f9fa; padding: 15px; border-radius: 5px; margin: 20px 0;">
            <h4 style="margin-top: 0; color: #333;">Customer Message:</h4>
            <p style="margin-bottom: 0; white-space: pre-wrap;">${message}</p>
          </div>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="${process.env.FRONTEND_URL}/admin/feedback/${feedbackId}" 
               style="background: #DC143C; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">
              Review & Take Action
            </a>
          </div>
          
          <p><strong>Action Required:</strong> Please review this escalated feedback and take appropriate action to resolve the customer's concern.</p>
        </div>
        <div style="background: #333; color: white; padding: 20px; text-align: center;">
          <p>&copy; 2024 Menged Cars. All rights reserved.</p>
        </div>
      </div>
    `
  }),

  // Feedback assignment notification to admin
  feedbackAssignment: (adminName, customerName, subject, message, assignmentNote, managerName, feedbackId) => ({
    subject: `📋 Assigned: ${subject}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #4F46E5, #6366F1); padding: 20px; text-align: center;">
          <h1 style="color: white; margin: 0;">📋 Feedback Assigned</h1>
        </div>
        <div style="padding: 20px; background: #f9f9f9;">
          <h2>Hello ${adminName}!</h2>
          <p>A manager has assigned a customer feedback to you for handling.</p>
          
          <div style="background: #e7f3ff; border: 1px solid #b3d9ff; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h3 style="margin-top: 0; color: #0056b3;">📋 Assignment Details:</h3>
            <ul style="list-style: none; padding: 0;">
              <li><strong>Assigned by:</strong> ${managerName}</li>
              ${assignmentNote ? `<li><strong>Note:</strong> ${assignmentNote}</li>` : ''}
            </ul>
          </div>
          
          <div style="background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #4F46E5;">
            <h3 style="margin-top: 0; color: #333;">Feedback Details:</h3>
            <ul style="list-style: none; padding: 0;">
              <li><strong>From:</strong> ${customerName}</li>
              <li><strong>Subject:</strong> ${subject}</li>
              <li><strong>Status:</strong> <span style="color: #4F46E5; font-weight: bold;">IN PROGRESS</span></li>
            </ul>
          </div>
          
          <div style="background: #f8f9fa; padding: 15px; border-radius: 5px; margin: 20px 0;">
            <h4 style="margin-top: 0; color: #333;">Customer Message:</h4>
            <p style="margin-bottom: 0; white-space: pre-wrap;">${message}</p>
          </div>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="${process.env.FRONTEND_URL}/admin/feedback/${feedbackId}" 
               style="background: #4F46E5; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">
              View & Respond
            </a>
          </div>
          
          <p><strong>Action Required:</strong> Please review this feedback and provide a timely response to the customer.</p>
        </div>
        <div style="background: #333; color: white; padding: 20px; text-align: center;">
          <p>&copy; 2024 Menged Cars. All rights reserved.</p>
        </div>
      </div>
    `
  })
};

// Test email connection
export const testEmailConnection = async () => {
  try {
    const transporter = createTransporter();
    await transporter.verify();
    console.log('✅ Email service is ready');
    return true;
  } catch (error) {
    console.error('❌ Email service connection failed:', error);
    return false;
  }
};

// Specific email functions for authentication
export const sendVerificationEmail = async (email, token, firstName) => {
  const verificationUrl = `${process.env.FRONTEND_URL}/verify-email/${token}`;
  const template = emailTemplates.welcome(firstName, verificationUrl);
  
  return await sendEmail({
    to: email,
    subject: template.subject,
    html: template.html
  });
};

export const sendPasswordResetEmail = async (email, token, firstName) => {
  const resetUrl = `${process.env.FRONTEND_URL}/reset-password/${token}`;
  const template = emailTemplates.passwordReset(firstName, resetUrl);
  
  return await sendEmail({
    to: email,
    subject: template.subject,
    html: template.html
  });
};

export const sendCarApprovalEmail = async (email, firstName, carTitle) => {
  const template = emailTemplates.carApproved(firstName, carTitle);
  
  return await sendEmail({
    to: email,
    subject: template.subject,
    html: template.html
  });
};

export const sendBookingNotificationEmail = async (email, ownerName, carTitle, buyerInfo) => {
  const template = emailTemplates.bookingNotification(ownerName, carTitle, buyerInfo);
  
  return await sendEmail({
    to: email,
    subject: template.subject,
    html: template.html
  });
};

// Feedback-related email functions
export const sendNewFeedbackEmail = async (email, adminName, customerName, subject, message, category, priority, feedbackId) => {
  const template = emailTemplates.newFeedback(adminName, customerName, subject, message, category, priority, feedbackId);
  
  return await sendEmail({
    to: email,
    subject: template.subject,
    html: template.html
  });
};

export const sendFeedbackResponseEmail = async (email, customerName, originalSubject, originalMessage, adminResponse, adminName, feedbackId) => {
  const template = emailTemplates.feedbackResponse(customerName, originalSubject, originalMessage, adminResponse, adminName, feedbackId);
  
  return await sendEmail({
    to: email,
    subject: template.subject,
    html: template.html
  });
};

export const sendFeedbackStatusUpdateEmail = async (email, customerName, subject, status, adminName, feedbackId) => {
  const template = emailTemplates.feedbackStatusUpdate(customerName, subject, status, adminName, feedbackId);
  
  return await sendEmail({
    to: email,
    subject: template.subject,
    html: template.html
  });
};

export const sendFeedbackEscalationEmail = async (email, managerName, customerName, subject, message, escalationReason, escalationNote, adminName, feedbackId) => {
  const template = emailTemplates.feedbackEscalation(managerName, customerName, subject, message, escalationReason, escalationNote, adminName, feedbackId);
  
  return await sendEmail({
    to: email,
    subject: template.subject,
    html: template.html
  });
};

export const sendFeedbackAssignmentEmail = async (email, adminName, customerName, subject, message, assignmentNote, managerName, feedbackId) => {
  const template = emailTemplates.feedbackAssignment(adminName, customerName, subject, message, assignmentNote, managerName, feedbackId);
  
  return await sendEmail({
    to: email,
    subject: template.subject,
    html: template.html
  });
};

export default { 
  sendEmail, 
  emailTemplates, 
  testEmailConnection, 
  sendVerificationEmail, 
  sendPasswordResetEmail, 
  sendCarApprovalEmail, 
  sendBookingNotificationEmail,
  sendNewFeedbackEmail,
  sendFeedbackResponseEmail,
  sendFeedbackStatusUpdateEmail,
  sendFeedbackEscalationEmail,
  sendFeedbackAssignmentEmail
};