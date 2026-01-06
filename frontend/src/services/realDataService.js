import { donationAPI, ngoAPI, adminAPI, systemAPI } from './api';

class RealDataService {
  // ==============================
  // 🧩 CAMPAIGN DATA
  // ==============================
  static async getRealCampaigns() {
    try {
      const response = await donationAPI.getActiveRequests();
      if (response.data.success) {
        return response.data.data || [];
      } else {
        console.warn('⚠️ Campaign API did not return success flag');
        return [];
      }
    } catch (error) {
      console.error('❌ Error fetching campaigns:', error.message);
      return [];
    }
  }

  // ==============================
  // 💰 DONATION HISTORY
  // ==============================
  static async getUserDonationHistory() {
    try {
      const response = await donationAPI.getDonationHistory();
      if (response.data.success) {
        return response.data.data || [];
      } else {
        console.warn('⚠️ Donation history API did not return success flag');
        return [];
      }
    } catch (error) {
      console.error('❌ Error fetching donation history:', error.message);
      return [];
    }
  }

  // ==============================
  // 🏢 NGO DATA
  // ==============================
  static async getRealNGOs() {
    try {
      const response = await adminAPI.getPhysicalNgos();
      if (response.data.success) {
        return response.data.data || [];
      } else {
        console.warn('⚠️ NGO API did not return success flag');
        return [];
      }
    } catch (error) {
      console.error('❌ Error fetching NGOs:', error.message);
      return [];
    }
  }

  // ==============================
  // 📊 PLATFORM STATISTICS
  // ==============================
  static async getPlatformStats() {
    try {
      const [healthRes, statsRes] = await Promise.all([
        systemAPI.getSystemHealth(),
        adminAPI.getVerificationStats(),
      ]);

      return {
        health: healthRes.data || {},
        stats: statsRes.data || {},
      };
    } catch (error) {
      console.error('❌ Error fetching platform stats:', error.message);
      return { health: {}, stats: {} };
    }
  }

  // ==============================
  // 🧮 PLATFORM GROWTH (Analytics)
  // ==============================
  static async calculatePlatformGrowth() {
    try {
      const campaigns = await this.getRealCampaigns();
      const monthlyData = {};

      campaigns.forEach((campaign) => {
        const createdDate = new Date(campaign.createdAt);
        const monthKey = createdDate.toLocaleString('default', {
          month: 'short',
          year: 'numeric',
        });

        if (!monthlyData[monthKey]) {
          monthlyData[monthKey] = { donations: 0, campaigns: 0, users: 0 };
        }

        monthlyData[monthKey].donations += parseFloat(campaign.collectedAmount || 0);
        monthlyData[monthKey].campaigns += 1;
      });

      return Object.entries(monthlyData).map(([month, data]) => ({
        month,
        donations: parseFloat(data.donations.toFixed(2)),
        campaigns: data.campaigns,
        users: data.users,
      }));
    } catch (error) {
      console.error('❌ Error calculating platform growth:', error.message);
      return [];
    }
  }

  // ==============================
  // 📊 DONATION DISTRIBUTION
  // ==============================
  static async calculateDonationDistribution(campaigns = []) {
    try {
      if (!campaigns.length) {
        campaigns = await this.getRealCampaigns();
      }

      const distribution = {
        '0-0.1 ETH': 0,
        '0.1-0.5 ETH': 0,
        '0.5-1 ETH': 0,
        '1+ ETH': 0,
      };

      campaigns.forEach((campaign) => {
        const amount = parseFloat(campaign.collectedAmount || 0);
        if (amount <= 0.1) distribution['0-0.1 ETH']++;
        else if (amount <= 0.5) distribution['0.1-0.5 ETH']++;
        else if (amount <= 1) distribution['0.5-1 ETH']++;
        else distribution['1+ ETH']++;
      });

      return Object.entries(distribution).map(([range, count]) => ({
        range,
        count,
      }));
    } catch (error) {
      console.error('❌ Error calculating donation distribution:', error.message);
      return [];
    }
  }

  // ==============================
  // 🧾 RECORD DONATION IN SYSTEM
  // ==============================
  static async recordDonation(donationData) {
    try {
      const response = await donationAPI.recordDonation(donationData);
      if (response.data.success) {
        console.log('✅ Donation recorded successfully');
        return response.data;
      } else {
        console.warn('⚠️ Donation record failed on backend');
        return { success: false };
      }
    } catch (error) {
      console.error('❌ Error recording donation:', error.message);
      throw error;
    }
  }

  // ==============================
  // 🔁 UPDATE CAMPAIGN AFTER DONATION
  // ==============================
  static async updateCampaignDonation(campaignId, amount) {
    try {
      const response = await donationAPI.updateCampaign(campaignId, amount);
      if (response.data.success) {
        console.log('✅ Campaign updated successfully');
        return response.data.data;
      } else {
        console.warn('⚠️ Campaign update failed');
        return null;
      }
    } catch (error) {
      console.error('❌ Error updating campaign donation:', error.message);
      throw error;
    }
  }
}

export default RealDataService;
