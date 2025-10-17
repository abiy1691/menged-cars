import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

class EmailService {
  constructor() {
    this.transporter = nodemailer.createTransport({
      service: process.env.EMAIL_SERVICE || 'gmail',
      host: process.env.EMAIL_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.EMAIL_PORT) || 587,
      secure: false, // true for 465, false for other ports
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      },
      tls: {
        rejectUnauthorized: false
      }
    });

    this.fromEmail = process.env.EMAIL_FROM || process.env.EMAIL_USER;
    this.frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
  }

  // Verify email configuration
  async verifyConnection() {
    try {
      await this.transporter.verify();
      console.log('✅ Email service is ready to send emails');
      return true;
    } catch (error) {
      console.error('❌ Email service configuration error:', error.message);
      return false;
    }
  }

  // Send email verification
  async sendEmailVerification(user, verificationToken) {
    const verificationUrl = `${this.frontendUrl}/verify-email?token=${verificationToken}`;
    
    const mailOptions = {
      from: `"Menged Cars" <${this.fromEmail}>`,
      to: user.email,
      subject: 'Verify Your Email - Menged Cars',
      html: this.getEmailVerificationTemplate(user.firstName, verificationUrl)
    };

    try {
      const info = await this.transporter.sendMail(mailOptions);
      console.log('✅ Email verification sent:', info.messageId);
      return { success: true, messageId: info.messageId };
    } catch (error) {
      console.error('❌ Failed to send email verification:', error);
      throw new Error('Failed to send verification email');
    }
  }

  // Send password reset email
  async sendPasswordReset(user, resetToken) {
    const resetUrl = `${this.frontendUrl}/reset-password?token=${resetToken}`;
    
    const mailOptions = {
      from: `"Menged Cars" <${this.fromEmail}>`,
      to: user.email,
      subject: 'Password Reset Request - Menged Cars',
      html: this.getPasswordResetTemplate(user.firstName, resetUrl)
    };

    try {
      const info = await this.transporter.sendMail(mailOptions);
      console.log('✅ Password reset email sent:', info.messageId);
      return { success: true, messageId: info.messageId };
    } catch (error) {
      console.error('❌ Failed to send password reset email:', error);
      throw new Error('Failed to send password reset email');
    }
  }

  // Send car match notification
  async sendCarMatchNotification(user, car, carRequest) {
    const carUrl = `${this.frontendUrl}/cars/${car._id}`;
    
    const mailOptions = {
      from: `"Menged Cars" <${this.fromEmail}>`,
      to: user.email,
      subject: 'Car Match Found - Menged Cars',
      html: this.getCarMatchTemplate(user.firstName, car, carRequest, carUrl)
    };

    try {
      const info = await this.transporter.sendMail(mailOptions);
      console.log('✅ Car match notification sent:', info.messageId);
      return { success: true, messageId: info.messageId };
    } catch (error) {
      console.error('❌ Failed to send car match notification:', error);
      throw new Error('Failed to send car match notification');
    }
  }

  // Send booking confirmation
  async sendBookingConfirmation(booking, car, customer, owner) {
    const mailOptions = {
      from: `"Menged Cars" <${this.fromEmail}>`,
      to: customer.email,
      subject: 'Booking Confirmation - Menged Cars',
      html: this.getBookingConfirmationTemplate(customer.firstName, car, booking)
    };

    try {
      const info = await this.transporter.sendMail(mailOptions);
      console.log('✅ Booking confirmation sent:', info.messageId);
      return { success: true, messageId: info.messageId };
    } catch (error) {
      console.error('❌ Failed to send booking confirmation:', error);
      throw new Error('Failed to send booking confirmation');
    }
  }

  // Send car approval notification
  async sendCarApprovalNotification(car, owner, isApproved, comments = '') {
    const subject = isApproved ? 'Car Listing Approved - Menged Cars' : 'Car Listing Update - Menged Cars';
    
    const mailOptions = {
      from: `"Menged Cars" <${this.fromEmail}>`,
      to: owner.email,
      subject: subject,
      html: this.getCarApprovalTemplate(owner.firstName, car, isApproved, comments)
    };

    try {
      const info = await this.transporter.sendMail(mailOptions);
      console.log('✅ Car approval notification sent:', info.messageId);
      return { success: true, messageId: info.messageId };
    } catch (error) {
      console.error('❌ Failed to send car approval notification:', error);
      throw new Error('Failed to send car approval notification');
    }
  }

  // Send feedback response notification
  async sendFeedbackResponse(feedback, user, response) {
    const mailOptions = {
      from: `"Menged Cars" <${this.fromEmail}>`,
      to: user.email,
      subject: 'Response to Your Feedback - Menged Cars',
      html: this.getFeedbackResponseTemplate(user.firstName, feedback, response)
    };

    try {
      const info = await this.transporter.sendMail(mailOptions);
      console.log('✅ Feedback response sent:', info.messageId);
      return { success: true, messageId: info.messageId };
    } catch (error) {
      console.error('❌ Failed to send feedback response:', error);
      throw new Error('Failed to send feedback response');
    }
  }

  // Email Templates
  getEmailVerificationTemplate(firstName, verificationUrl) {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Email Verification</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #228B22, #FFD700); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          .button { display: inline-block; background: #228B22; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
          .footer { text-align: center; margin-top: 30px; color: #666; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🚗 Menged Cars</h1>
            <p>Welcome to Ethiopia's Premier Car Marketplace</p>
          </div>
          <div class="content">
            <h2>Hello ${firstName}!</h2>
            <p>Thank you for joining Menged Cars! To complete your registration and start buying or selling cars, please verify your email address.</p>
            
            <div style="text-align: center;">
              <a href="${verificationUrl}" class="button">Verify Email Address</a>
            </div>
            
            <p>If the button doesn't work, copy and paste this link into your browser:</p>
            <p style="word-break: break-all; color: #666;">${verificationUrl}</p>
            
            <p><strong>This link will expire in 24 hours.</strong></p>
            
            <p>If you didn't create an account with Menged Cars, please ignore this email.</p>
          </div>
          <div class="footer">
            <p>© 2024 Menged Cars. All rights reserved.</p>
            <p>Addis Ababa, Ethiopia</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  getPasswordResetTemplate(firstName, resetUrl) {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Password Reset</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #228B22, #FFD700); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          .button { display: inline-block; background: #DC143C; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
          .footer { text-align: center; margin-top: 30px; color: #666; font-size: 14px; }
          .warning { background: #fff3cd; border: 1px solid #ffeaa7; padding: 15px; border-radius: 5px; margin: 20px 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🔐 Password Reset</h1>
            <p>Menged Cars Security</p>
          </div>
          <div class="content">
            <h2>Hello ${firstName}!</h2>
            <p>We received a request to reset your password for your Menged Cars account.</p>
            
            <div style="text-align: center;">
              <a href="${resetUrl}" class="button">Reset Password</a>
            </div>
            
            <p>If the button doesn't work, copy and paste this link into your browser:</p>
            <p style="word-break: break-all; color: #666;">${resetUrl}</p>
            
            <div class="warning">
              <strong>⚠️ Security Notice:</strong>
              <ul>
                <li>This link will expire in 1 hour</li>
                <li>If you didn't request this reset, please ignore this email</li>
                <li>Your password will remain unchanged until you create a new one</li>
              </ul>
            </div>
          </div>
          <div class="footer">
            <p>© 2024 Menged Cars. All rights reserved.</p>
            <p>Addis Ababa, Ethiopia</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  getCarMatchTemplate(firstName, car, carRequest, carUrl) {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Car Match Found</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #228B22, #FFD700); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          .button { display: inline-block; background: #228B22; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
          .car-info { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #228B22; }
          .footer { text-align: center; margin-top: 30px; color: #666; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🎉 Car Match Found!</h1>
            <p>Your Dream Car is Available</p>
          </div>
          <div class="content">
            <h2>Hello ${firstName}!</h2>
            <p>Great news! We found a car that matches your request:</p>
            
            <div class="car-info">
              <h3>${car.year} ${car.make} ${car.model}</h3>
              <p><strong>Price:</strong> ${car.price.toLocaleString()} ETB</p>
              <p><strong>Mileage:</strong> ${car.mileage.toLocaleString()} km</p>
              <p><strong>Location:</strong> ${car.location}</p>
              <p><strong>Condition:</strong> ${car.condition}</p>
            </div>
            
            <div style="text-align: center;">
              <a href="${carUrl}" class="button">View Car Details</a>
            </div>
            
            <p>This car matches your request for a ${carRequest.make} ${carRequest.model} in your budget range.</p>
            <p><strong>Act fast!</strong> Popular cars sell quickly on Menged Cars.</p>
          </div>
          <div class="footer">
            <p>© 2024 Menged Cars. All rights reserved.</p>
            <p>Addis Ababa, Ethiopia</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  getBookingConfirmationTemplate(firstName, car, booking) {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Booking Confirmation</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #228B22, #FFD700); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          .booking-info { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #228B22; }
          .footer { text-align: center; margin-top: 30px; color: #666; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>✅ Booking Confirmed!</h1>
            <p>Your Car Viewing is Scheduled</p>
          </div>
          <div class="content">
            <h2>Hello ${firstName}!</h2>
            <p>Your booking has been confirmed! Here are the details:</p>
            
            <div class="booking-info">
              <h3>Booking Details</h3>
              <p><strong>Car:</strong> ${car.year} ${car.make} ${car.model}</p>
              <p><strong>Date:</strong> ${new Date(booking.scheduledDate).toLocaleDateString()}</p>
              <p><strong>Time:</strong> ${booking.scheduledTime}</p>
              <p><strong>Location:</strong> ${booking.location}</p>
              <p><strong>Booking ID:</strong> ${booking._id}</p>
            </div>
            
            <p><strong>What's Next?</strong></p>
            <ul>
              <li>The car owner will contact you to confirm the meeting</li>
              <li>Bring a valid ID for the viewing</li>
              <li>Feel free to ask questions about the car's history</li>
            </ul>
            
            <p>If you need to reschedule or cancel, please contact us as soon as possible.</p>
          </div>
          <div class="footer">
            <p>© 2024 Menged Cars. All rights reserved.</p>
            <p>Addis Ababa, Ethiopia</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  getCarApprovalTemplate(firstName, car, isApproved, comments) {
    const status = isApproved ? 'Approved' : 'Needs Updates';
    const statusColor = isApproved ? '#228B22' : '#FF6B35';
    
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Car Listing ${status}</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #228B22, #FFD700); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          .status { background: ${statusColor}; color: white; padding: 15px; border-radius: 8px; text-align: center; margin: 20px 0; }
          .car-info { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid ${statusColor}; }
          .footer { text-align: center; margin-top: 30px; color: #666; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>${isApproved ? '✅' : '📝'} Listing ${status}</h1>
            <p>Menged Cars Review Team</p>
          </div>
          <div class="content">
            <h2>Hello ${firstName}!</h2>
            
            <div class="status">
              <h3>Your car listing has been ${status.toLowerCase()}</h3>
            </div>
            
            <div class="car-info">
              <h3>${car.year} ${car.make} ${car.model}</h3>
              <p><strong>Listing ID:</strong> ${car._id}</p>
              <p><strong>Status:</strong> ${status}</p>
            </div>
            
            ${isApproved ? 
              '<p>🎉 Congratulations! Your car is now live on Menged Cars and visible to potential buyers.</p>' :
              `<p>Our review team has identified some areas that need attention before your listing can go live:</p>
               <div style="background: #fff3cd; border: 1px solid #ffeaa7; padding: 15px; border-radius: 5px; margin: 20px 0;">
                 <strong>Comments:</strong><br>${comments}
               </div>
               <p>Please update your listing and resubmit for review.</p>`
            }
          </div>
          <div class="footer">
            <p>© 2024 Menged Cars. All rights reserved.</p>
            <p>Addis Ababa, Ethiopia</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  getFeedbackResponseTemplate(firstName, feedback, response) {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Feedback Response</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #228B22, #FFD700); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          .feedback-box { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #228B22; }
          .footer { text-align: center; margin-top: 30px; color: #666; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>💬 Response to Your Feedback</h1>
            <p>Menged Cars Support Team</p>
          </div>
          <div class="content">
            <h2>Hello ${firstName}!</h2>
            <p>Thank you for your feedback. We've reviewed your message and here's our response:</p>
            
            <div class="feedback-box">
              <h4>Your Original Feedback:</h4>
              <p style="font-style: italic;">"${feedback.message}"</p>
              
              <h4>Our Response:</h4>
              <p>${response}</p>
            </div>
            
            <p>We appreciate you taking the time to help us improve Menged Cars. Your feedback helps us serve you better.</p>
            
            <p>If you have any additional questions or concerns, please don't hesitate to contact us.</p>
          </div>
          <div class="footer">
            <p>© 2024 Menged Cars. All rights reserved.</p>
            <p>Addis Ababa, Ethiopia</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }
}

export default new EmailService();