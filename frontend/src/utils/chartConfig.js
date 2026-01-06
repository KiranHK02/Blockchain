// ========================
// 📊 Chart.js Configuration + RealDataService
// ========================

// ✅ All imports MUST be at the top
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { donationAPI, ngoAPI, adminAPI, systemAPI } from '../services/api'; // ✅ Fixed path

// Register ChartJS modules
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

// ✅ Default chart options (used globally)
export const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      position: 'bottom',
      labels: {
        usePointStyle: true,
        padding: 20,
      },
    },
    tooltip: {
      mode: 'index',
      intersect: false,
    },
  },
  scales: {
    x: {
      grid: { display: false },
    },
    y: {
      beginAtZero: true,
      ticks: { stepSize: 1 },
    },
  },
};

// ✅ Dual-axis charts (e.g., Users vs Donations)
export const dualAxisOptions = {
  ...chartOptions,
  scales: {
    x: { grid: { display: false } },
    y: {
      type: 'linear',
      display: true,
      position: 'left',
    },
    y1: {
      type: 'linear',
      display: true,
      position: 'right',
      grid: { drawOnChartArea: false },
    },
  },
};

// ============================
// 🧩 RealDataService Definition
// ============================
class RealDataService {
  static async getRealCampaigns() {
    try {
      const response = await donationAPI.getActiveRequests();
      if (response.data.success) {
        return response.data.data || [];
      }
      return [];
    } catch (error) {
      console.error('❌ Error fetching campaigns:', error.message);
      return [];
    }
  }

  static async getRealNGOs() {
    try {
      const response = await adminAPI.getPhysicalNgos();
      if (response.data.success) {
        return response.data.data || [];
      }
      return [];
    } catch (error) {
      console.error('❌ Error fetching NGOs:', error.message);
      return [];
    }
  }

  static async getUserDonationHistory() {
    try {
      const response = await donationAPI.getDonationHistory();
      if (response.data.success) {
        return response.data.data || [];
      }
      return [];
    } catch (error) {
      console.error('❌ Error fetching donation history:', error.message);
      return [];
    }
  }

  static async getPlatformStats() {
    try {
      const [healthRes, statsRes] = await Promise.all([
        systemAPI.getSystemHealth(),
        adminAPI.getVerificationStats(),
      ]);
      return { health: healthRes.data || {}, stats: statsRes.data || {} };
    } catch (error) {
      console.error('❌ Error fetching platform stats:', error.message);
      return { health: {}, stats: {} };
    }
  }

  static async recordDonation(donationData) {
    try {
      const response = await donationAPI.recordDonation(donationData);
      if (response.data.success) {
        console.log('✅ Donation recorded successfully');
        return response.data;
      }
      console.warn('⚠️ Backend did not confirm donation record');
      return { success: false };
    } catch (error) {
      console.error('❌ Error recording donation:', error.message);
      throw error;
    }
  }

  static async updateCampaignDonation(campaignId, amount) {
    try {
      const response = await donationAPI.updateCampaign(campaignId, amount);
      if (response.data.success) {
        console.log('✅ Campaign updated successfully');
        return response.data.data;
      }
      console.warn('⚠️ Campaign update failed');
      return null;
    } catch (error) {
      console.error('❌ Error updating campaign:', error.message);
      throw error;
    }
  }
}

export default RealDataService;
