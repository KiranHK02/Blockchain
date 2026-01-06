// ===========================================
// 🌐 API Configuration & Endpoint Definitions
// ===========================================

import axios from 'axios';

// =========================
// 🌍 Base Configuration
// =========================
const API_BASE_URL = 'http://localhost:8089/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// =========================
// 🔐 Axios Interceptors
// =========================

// Add JWT token to each request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle expired/invalid tokens globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('userData');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// =========================
// 👤 Authentication API
// =========================
export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  registerDonor: (data) => api.post('/auth/register/donor', data),
  registerNGO: (data) => api.post('/auth/register/ngo', data),
};

// =========================
// 💰 Donation API
// =========================
export const donationAPI = {
  // 🔹 Fetch all active donation requests
  getActiveRequests: () => api.get('/requests/active'),

  // 🔹 Fetch active requests with NGO wallet mapping
  getActiveRequestsWithWallets: () => api.get('/requests/active-with-wallets'),

  // 🔹 Create new donation request (NGO)
  createRequest: (data) => api.post('/requests', data),

  // 🔹 Fetch requests by logged-in NGO
  getMyRequests: () => api.get('/requests/ngo/my-requests'),

  // 🔹 Get specific request details
  getRequestById: (id) => api.get(`/requests/${id}`),

  // 🔹 Execute blockchain donation
  donate: (requestId, donorPrivateKey, donorWallet, amount, donorName, message) =>
    api.post(`/donations/donate`, null, {
      params: { requestId, donorPrivateKey, donorWallet, amount, donorName, message },
    }),

  // 🔹 Get donation stats for a specific campaign/request
  getDonationStats: (requestId) => api.get(`/donations/request/${requestId}/stats`),

  // 🔹 Record donation in backend after blockchain success
  recordDonation: (donationData) => api.post('/donations/record', donationData),

  // 🔹 Get donation history of the logged-in donor
  getDonationHistory: () => api.get('/donations/my-donations'),

  // 🔹 Update campaign after a new donation
  updateCampaign: (campaignId, amount) =>
    api.patch(`/campaigns/${campaignId}/donation`, { amount }),

  // 🔹 Fetch donor-specific statistics
  getDonorStats: () => api.get('/donors/stats'),

  // ✅ NEW: Get donor history
  getDonorHistory: () => api.get('/donations/donor/history'),

  // ✅ NEW: Get campaign donors
  getCampaignDonors: (requestId) => api.get(`/donations/campaign/${requestId}/donors`),
};

// =========================
// 📧 Email API
// =========================
export const emailAPI = {
  // 🔹 Send donation confirmation email to donor
  sendDonationConfirmation: (emailData) =>
    api.post('/email/donation-confirmation', emailData),

  // 🔹 Notify NGO about a new donation
  sendNgoNotification: (emailData) =>
    api.post('/email/ngo-notification', emailData),
};

// =========================
// 🏢 NGO API
// =========================
export const ngoAPI = {
  // 🔹 Get NGO details by Govt ID
  getNGO: (govtId) => api.get(`/ngo/${govtId}`),

  // 🔹 Get NGO details by blockchain ID
  getNGOByBlockchainId: (blockchainId) => api.get(`/admin/ngo/${blockchainId}`),

  // 🔹 Search NGOs by query
  searchNGOs: (query) => api.get(`/ngo/search?q=${query}`),

  // ✅ NEW: Get NGO campaigns with donors
  getNGOCampaigns: () => api.get('/ngo/campaigns'),

  // ✅ NEW: Get NGO analytics
  getNGOAnalytics: () => api.get('/ngo/analytics'),
};

// =========================
// 🧩 Admin API
// =========================
export const adminAPI = {
  // 🔹 Register offline NGO (for physical verification)
  registerNgoOffline: (data) => api.post('/admin/register-ngo-offline', data),

  // 🔹 Verify NGO on blockchain
  verifyNgo: (govtId, walletAddress) =>
    api.post(`/admin/verify-ngo`, null, { params: { govtId, walletAddress } }),

  // 🔹 Get all physically verified NGOs
  getPhysicalNgos: () => api.get('/admin/physical-ngos'),

  // 🔹 Get NGO verification stats
  getVerificationStats: () => api.get('/admin/verification-stats'),

  // 🔹 Verify admin session
  verifyAdminToken: () => api.get('/admin/verify-token'),

  // 🔹 Verify admin identity (2FA / Keycloak, etc.)
  verifyAdminIdentity: () => api.get('/admin/verify-identity'),

  // 🔹 Get blockchain verification info
  getBlockchainVerification: (govtId) =>
    api.get(`/admin/blockchain-verification/${govtId}`),

  // 🔹 Get all blockchain-verified NGOs
  getBlockchainNGOs: () => api.get('/admin/blockchain-ngos'),

  // 🔹 Check NGO verification status
  checkNgoVerification: (govtId) =>
    api.get(`/admin/check-verification?govtId=${govtId}`),

  // 🔹 Fetch NGO by blockchain ID
  getNgoByBlockchainId: (blockchainId) =>
    api.get(`/admin/ngo/${blockchainId}`),

  // ✅ NEW: Analytics APIs
  getPlatformAnalytics: () => api.get('/admin/analytics/platform'),
  getDonationAnalytics: () => api.get('/admin/analytics/donations'),
  getUserAnalytics: () => api.get('/admin/analytics/users'),
};

// =========================
// ⛓️ Blockchain API
// =========================
export const blockchainAPI = {
  testConnection: () => api.get('/blockchain/test-connection'),
  getWalletBalance: () => api.get('/blockchain/wallet-balance'),
  getNetworkInfo: () => api.get('/blockchain/network-info'),
  getGasPrice: () => api.get('/blockchain/gas-price'),
  checkContractFunctions: () => api.get('/blockchain/check-contract-functions'),
};

// =========================
// ⚙️ System API
// =========================
export const systemAPI = {
  getSystemHealth: () => api.get('/system/health'),
  getRequestDetails: (requestId) =>
    api.get(`/system/request/${requestId}/details`),
  syncBlockchainData: (requestId) =>
    api.post(`/system/request/${requestId}/sync`),
};

// =========================
// 📦 Default Export
// =========================
export default api;
