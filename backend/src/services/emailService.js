const nodemailer = require('nodemailer');
const logger = require('../utils/logger');

// Create transporter
const createTransporter = () => {
  const config = {
    host: process.env.SMTP_HOST,
    port: process.env.SMTP_PORT || 587,
    secure: process.env.SMTP_PORT == 465, // true for 465, false for other ports
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    }
  };

  // For development, use ethereal email
  if (process.env.NODE_ENV === 'development' && !process.env.SMTP_HOST) {
    return nodemailer.createTransporter({
      host: 'smtp.ethereal.email',
      port: 587,
      auth: {
        user: 'ethereal.user@ethereal.email',
        pass: 'ethereal.pass'
      }
    });
  }

  return nodemailer.createTransporter(config);
};

// Email templates
const templates = {
  welcome: (data) => ({
    subject: 'Welcome to Quiz App!',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #333;">Welcome to Quiz App, ${data.name}!</h2>
        <p>Thank you for joining our quiz platform. You can now:</p>
        <ul>
          <li>Take quizzes in various categories</li>
          <li>Track your progress and scores</li>
          <li>Compete on the leaderboard</li>
          <li>Improve your knowledge</li>
        </ul>
        <p>Get started by taking your first quiz!</p>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${process.env.FRONTEND_URL}/quiz" 
             style="background-color: #007bff; color: white; padding: 12px 24px; 
                    text-decoration: none; border-radius: 5px; display: inline-block;">
            Start Quiz
          </a>
        </div>
        <p style="color: #666; font-size: 14px;">
          Best regards,<br>
          The Quiz App Team
        </p>
      </div>
    `,
    text: `Welcome to Quiz App, ${data.name}! Thank you for joining our quiz platform. You can now take quizzes, track your progress, and compete on the leaderboard. Get started by taking your first quiz at ${process.env.FRONTEND_URL}/quiz`
  }),

  'quiz-result': (data) => ({
    subject: `Quiz Results - ${data.category}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #333;">Quiz Results - ${data.category}</h2>
        <p>Hi ${data.name},</p>
        <p>You have completed the ${data.category} quiz. Here are your results:</p>
        
        <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <table style="width: 100%; border-collapse: collapse;">
            <tr>
              <td style="padding: 8px 0; font-weight: bold;">Score:</td>
              <td style="padding: 8px 0;">${data.score} out of ${data.totalQuestions}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; font-weight: bold;">Percentage:</td>
              <td style="padding: 8px 0; color: ${data.percentage >= 70 ? '#28a745' : data.percentage >= 50 ? '#ffc107' : '#dc3545'};">
                ${data.percentage}%
              </td>
            </tr>
            <tr>
              <td style="padding: 8px 0; font-weight: bold;">Time Taken:</td>
              <td style="padding: 8px 0;">${data.timeTaken} minutes</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; font-weight: bold;">Completed:</td>
              <td style="padding: 8px 0;">${data.completedAt}</td>
            </tr>
          </table>
        </div>

        <div style="text-align: center; margin: 30px 0;">
          ${data.percentage >= 70 
            ? '<p style="color: #28a745; font-size: 18px; font-weight: bold;">🎉 Excellent work!</p>'
            : data.percentage >= 50 
            ? '<p style="color: #ffc107; font-size: 18px; font-weight: bold;">👍 Good job!</p>'
            : '<p style="color: #dc3545; font-size: 18px; font-weight: bold;">📚 Keep practicing!</p>'
          }
        </div>

        <div style="text-align: center; margin: 30px 0;">
          <a href="${process.env.FRONTEND_URL}/leaderboard" 
             style="background-color: #007bff; color: white; padding: 12px 24px; 
                    text-decoration: none; border-radius: 5px; display: inline-block; margin-right: 10px;">
            View Leaderboard
          </a>
          <a href="${process.env.FRONTEND_URL}/quiz" 
             style="background-color: #28a745; color: white; padding: 12px 24px; 
                    text-decoration: none; border-radius: 5px; display: inline-block;">
            Take Another Quiz
          </a>
        </div>

        <p style="color: #666; font-size: 14px;">
          Keep learning and improving!<br>
          The Quiz App Team
        </p>
      </div>
    `,
    text: `Quiz Results - ${data.category}\n\nHi ${data.name},\n\nYou have completed the ${data.category} quiz.\n\nResults:\nScore: ${data.score} out of ${data.totalQuestions}\nPercentage: ${data.percentage}%\nTime Taken: ${data.timeTaken} minutes\nCompleted: ${data.completedAt}\n\nView your results and take more quizzes at ${process.env.FRONTEND_URL}`
  }),

  'password-reset': (data) => ({
    subject: 'Password Reset Request',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #333;">Password Reset Request</h2>
        <p>Hi ${data.name},</p>
        <p>You requested a password reset for your Quiz App account.</p>
        <p>Click the button below to reset your password:</p>
        
        <div style="text-align: center; margin: 30px 0;">
          <a href="${data.resetUrl}" 
             style="background-color: #dc3545; color: white; padding: 12px 24px; 
                    text-decoration: none; border-radius: 5px; display: inline-block;">
            Reset Password
          </a>
        </div>
        
        <p style="color: #666; font-size: 14px;">
          This link will expire in 1 hour. If you didn't request this reset, please ignore this email.
        </p>
        
        <p style="color: #666; font-size: 14px;">
          Best regards,<br>
          The Quiz App Team
        </p>
      </div>
    `,
    text: `Password Reset Request\n\nHi ${data.name},\n\nYou requested a password reset for your Quiz App account.\n\nReset your password at: ${data.resetUrl}\n\nThis link will expire in 1 hour. If you didn't request this reset, please ignore this email.`
  })
};

// Send email function
const sendEmail = async ({ to, subject, template, data, html, text }) => {
  try {
    const transporter = createTransporter();

    let emailContent;
    if (template && templates[template]) {
      emailContent = templates[template](data);
    } else {
      emailContent = { subject, html, text };
    }

    const mailOptions = {
      from: `"${process.env.FROM_NAME || 'Quiz App'}" <${process.env.FROM_EMAIL || process.env.SMTP_USER}>`,
      to,
      subject: emailContent.subject,
      html: emailContent.html,
      text: emailContent.text
    };

    const info = await transporter.sendMail(mailOptions);

    logger.info(`Email sent successfully to ${to}`, {
      messageId: info.messageId,
      template,
      subject: emailContent.subject
    });

    // Log preview URL for development
    if (process.env.NODE_ENV === 'development') {
      logger.info(`Preview URL: ${nodemailer.getTestMessageUrl(info)}`);
    }

    return {
      success: true,
      messageId: info.messageId,
      previewUrl: process.env.NODE_ENV === 'development' ? nodemailer.getTestMessageUrl(info) : null
    };
  } catch (error) {
    logger.error('Email sending failed:', {
      error: error.message,
      to,
      template,
      subject
    });
    
    throw new Error(`Failed to send email: ${error.message}`);
  }
};

// Send bulk emails
const sendBulkEmail = async (recipients, { subject, template, data, html, text }) => {
  const results = [];
  
  for (const recipient of recipients) {
    try {
      const result = await sendEmail({
        to: recipient.email,
        subject,
        template,
        data: { ...data, ...recipient },
        html,
        text
      });
      results.push({ email: recipient.email, success: true, messageId: result.messageId });
    } catch (error) {
      results.push({ email: recipient.email, success: false, error: error.message });
    }
  }

  return results;
};

// Verify email configuration
const verifyEmailConfig = async () => {
  try {
    const transporter = createTransporter();
    await transporter.verify();
    logger.info('Email configuration verified successfully');
    return true;
  } catch (error) {
    logger.error('Email configuration verification failed:', error);
    return false;
  }
};

module.exports = {
  sendEmail,
  sendBulkEmail,
  verifyEmailConfig
};
