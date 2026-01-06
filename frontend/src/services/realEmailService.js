import { emailAPI } from './api';

class RealEmailService {
  static async sendDonationConfirmation(donationData) {
    try {
      const emailData = {
        to: donationData.donorEmail,
        subject: `Donation Confirmation - ${donationData.amount} ETH`,
        template: 'donation-confirmation',
        data: {
          donorName: donationData.donorName,
          amount: donationData.amount,
          campaignTitle: donationData.campaignTitle,
          ngoName: donationData.ngoName,
          transactionHash: donationData.transactionHash,
          date: new Date().toLocaleDateString()
        }
      };

      // In development, log the email instead of sending
      if (process.env.NODE_ENV === 'development') {
        console.log('📧 Donation Confirmation Email:', emailData);
        return { success: true, message: 'Email logged (development mode)' };
      }

      // In production, call your email API
      const response = await emailAPI.sendDonationConfirmation(emailData);
      return response.data;
    } catch (error) {
      console.error('Email service error:', error);
      return { success: false, message: 'Email service unavailable' };
    }
  }

  static async sendNgoDonationNotification(donationData) {
    try {
      const emailData = {
        to: donationData.ngoEmail,
        subject: `New Donation Received - ${donationData.amount} ETH`,
        template: 'ngo-donation-notification',
        data: {
          ngoName: donationData.ngoName,
          amount: donationData.amount,
          donorName: donationData.donorName,
          campaignTitle: donationData.campaignTitle,
          transactionHash: donationData.transactionHash
        }
      };

      if (process.env.NODE_ENV === 'development') {
        console.log('📧 NGO Notification Email:', emailData);
        return { success: true, message: 'Email logged (development mode)' };
      }

      const response = await emailAPI.sendNgoNotification(emailData);
      return response.data;
    } catch (error) {
      console.error('NGO notification email error:', error);
      return { success: false, message: 'Email service unavailable' };
    }
  }
}

export default RealEmailService;