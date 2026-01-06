import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { donationAPI, ngoAPI } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import { useNotification } from '../../contexts/NotificationContext';
import NGOAnalytics from './NGOAnalytics';
import NGODonationAnalytics from './NGODonationAnalytics';
import NGOCampaignsWithDonors from './NGOCampaignsWithDonors'; // ✅ Added Import

const NGODashboard = () => {
  const [campaigns, setCampaigns] = useState([]);
  const [ngo, setNgo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalCampaigns: 0,
    totalDonations: 0,
    activeCampaigns: 0,
    totalDonors: 0
  });

  const { user } = useAuth();
  const { addNotification } = useNotification();
  const [activeTab, setActiveTab] = useState('overview');

  // ✅ Fetch NGO data wrapped in useCallback
  const fetchNGOData = useCallback(async () => {
    try {
      if (user?.governmentId) {
        const ngoResponse = await ngoAPI.getNGO(user.governmentId);
        if (ngoResponse.data.success) setNgo(ngoResponse.data.data);
      }

      const campaignsResponse = await donationAPI.getActiveRequests();
      if (campaignsResponse.data.success) {
        const campaignsData = campaignsResponse.data.data || [];
        const myCampaigns = campaignsData.filter(
          (campaign) => campaign.ngo?.govtRegNumber === user?.governmentId
        );
        setCampaigns(myCampaigns);

        const totalDonations = myCampaigns.reduce(
          (sum, c) => sum + parseFloat(c.collectedAmount || 0),
          0
        );
        const activeCampaigns = myCampaigns.filter((c) => c.status === 'ACTIVE').length;
        const totalDonors = myCampaigns.reduce(
          (sum, c) => sum + (c.donations?.length || 0),
          0
        );

        setStats({
          totalCampaigns: myCampaigns.length,
          totalDonations,
          activeCampaigns,
          totalDonors
        });
      }
    } catch (error) {
      console.error('Failed to fetch NGO data:', error);
      addNotification({
        type: 'error',
        title: 'Error',
        message: 'Failed to load dashboard data'
      });
    } finally {
      setLoading(false);
    }
  }, [user, addNotification]);

  // ✅ Effect depends on stable fetchNGOData
  useEffect(() => {
    fetchNGOData();
  }, [fetchNGOData]);

  const refreshData = useCallback(() => {
    setLoading(true);
    fetchNGOData();
  }, [fetchNGOData]);

  // ✅ Tabs array with NEW "Campaigns & Donors" tab added
  const tabs = [
    { id: 'overview', name: 'Overview', component: <Overview campaigns={campaigns} ngo={ngo} stats={stats} /> },
    { id: 'analytics', name: 'Analytics', component: <NGOAnalytics /> },
    { id: 'donations', name: 'Donations', component: <NGODonationAnalytics /> },
    { id: 'campaigns', name: 'Campaigns & Donors', component: <NGOCampaignsWithDonors /> }, // ✅ NEW TAB
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8 flex justify-center items-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">NGO Dashboard</h1>
            <p className="text-gray-600">Manage your campaigns and track performance</p>
          </div>
          <button
            onClick={refreshData}
            className="bg-gray-500 text-white px-4 py-2 rounded-md hover:bg-gray-600"
          >
            Refresh Data
          </button>
        </div>

        {/* Tabs Navigation */}
        <div className="border-b border-gray-200 mb-6">
          <nav className="-mb-px flex space-x-8">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`whitespace-nowrap py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab.id
                    ? 'border-primary-500 text-primary-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                {tab.name}
              </button>
            ))}
          </nav>
        </div>

        {/* Tab Content */}
        <div>{tabs.find((t) => t.id === activeTab)?.component}</div>
      </div>
    </div>
  );
};

// -----------------------------------------
// ✅ Overview Component
// -----------------------------------------
const Overview = ({ campaigns, ngo, stats }) => (
  <>
    {/* Stats Overview */}
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      <StatCard label="Total Campaigns" value={stats.totalCampaigns} color="text-primary-600" />
      <StatCard label="Total Donations" value={`${stats.totalDonations.toFixed(2)} ETH`} color="text-green-600" />
      <StatCard label="Active Campaigns" value={stats.activeCampaigns} color="text-blue-600" />
      <StatCard label="Total Donors" value={stats.totalDonors} color="text-purple-600" />
    </div>

    {/* Quick Actions */}
    <QuickActions />

    {/* NGO Info */}
    {ngo && <NGOInfo ngo={ngo} />}

    {/* Campaigns */}
    <CampaignList campaigns={campaigns} />
  </>
);

// ✅ Reusable small components
const StatCard = ({ label, value, color }) => (
  <div className="bg-white rounded-lg shadow-md p-6 text-center">
    <div className={`text-2xl font-bold ${color}`}>{value}</div>
    <div className="text-gray-600">{label}</div>
  </div>
);

const QuickActions = () => (
  <div className="bg-white rounded-lg shadow-md p-6 mb-8">
    <h2 className="text-xl font-semibold text-gray-900 mb-4">Quick Actions</h2>
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <Link
        to="/ngo/create-campaign"
        className="bg-primary-500 text-white p-4 rounded-lg text-center hover:bg-primary-600 transition-colors"
      >
        <div className="text-2xl mb-2">➕</div>
        <div className="font-semibold">Create Campaign</div>
        <div className="text-sm opacity-90">Start new fundraising</div>
      </Link>
      <div className="bg-green-500 text-white p-4 rounded-lg text-center hover:bg-green-600 cursor-pointer">
        <div className="text-2xl mb-2">📊</div>
        <div className="font-semibold">View Analytics</div>
        <div className="text-sm opacity-90">Detailed insights</div>
      </div>
      <div className="bg-blue-500 text-white p-4 rounded-lg text-center hover:bg-blue-600 cursor-pointer">
        <div className="text-2xl mb-2">👥</div>
        <div className="font-semibold">Donor List</div>
        <div className="text-sm opacity-90">View supporters</div>
      </div>
      <div className="bg-purple-500 text-white p-4 rounded-lg text-center hover:bg-purple-600 cursor-pointer">
        <div className="text-2xl mb-2">⚙️</div>
        <div className="font-semibold">Settings</div>
        <div className="text-sm opacity-90">Manage profile</div>
      </div>
    </div>
  </div>
);

const NGOInfo = ({ ngo }) => (
  <div className="bg-white rounded-lg shadow-md p-6 mb-8">
    <h2 className="text-xl font-semibold text-gray-900 mb-4">NGO Information</h2>
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <InfoField label="Name" value={ngo.name} />
      <InfoField label="Government ID" value={ngo.govtRegNumber} />
      <InfoField label="Email" value={ngo.email} />
      <InfoField label="Wallet Address" value={ngo.walletAddress} isMono />
      <InfoField
        label="Blockchain Status"
        value={ngo.verified ? '✅ Verified on Blockchain' : '⏳ Pending Verification'}
        color={ngo.verified ? 'text-green-600' : 'text-yellow-600'}
      />
      <InfoField label="Blockchain ID" value={ngo.blockchainNgoId || 'Not assigned'} />
    </div>
  </div>
);

const InfoField = ({ label, value, isMono, color }) => (
  <div>
    <span className="text-gray-600">{label}:</span>
    <p className={`font-medium ${isMono ? 'text-sm break-all' : ''} ${color || ''}`}>{value}</p>
  </div>
);

const CampaignList = ({ campaigns }) => (
  <div className="bg-white rounded-lg shadow-md p-6">
    <div className="flex justify-between items-center mb-4">
      <h2 className="text-xl font-semibold text-gray-900">Your Campaigns</h2>
      <Link
        to="/ngo/create-campaign"
        className="bg-primary-500 text-white px-4 py-2 rounded-md hover:bg-primary-600"
      >
        Create New Campaign
      </Link>
    </div>

    {campaigns.length === 0 ? (
      <div className="text-center py-8">
        <div className="text-gray-400 text-4xl mb-4">📋</div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">No campaigns yet</h3>
        <p className="text-gray-600 mb-4">Create your first campaign to start receiving donations</p>
        <Link
          to="/ngo/create-campaign"
          className="bg-primary-500 text-white px-6 py-2 rounded-md hover:bg-primary-600"
        >
          Create First Campaign
        </Link>
      </div>
    ) : (
      <div className="space-y-4">
        {campaigns.slice(0, 5).map((campaign) => (
          <div key={campaign.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50">
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900">{campaign.title}</h3>
                <p className="text-gray-600 text-sm mt-1">{campaign.description}</p>
                <div className="flex space-x-4 mt-2 text-sm">
                  <span className="text-gray-500">Goal: {campaign.goalAmount} ETH</span>
                  <span className="text-gray-500">Raised: {campaign.collectedAmount || 0} ETH</span>
                  <span
                    className={`px-2 py-1 rounded-full text-xs ${
                      campaign.status === 'ACTIVE'
                        ? 'bg-green-100 text-green-800'
                        : 'bg-gray-100 text-gray-800'
                    }`}
                  >
                    {campaign.status}
                  </span>
                  {campaign.blockchainRequestId && (
                    <span className="text-gray-500">
                      Blockchain ID: {campaign.blockchainRequestId}
                    </span>
                  )}
                </div>
              </div>
              <Link
                to={`/campaign/${campaign.id}`}
                className="ml-4 text-primary-600 hover:text-primary-500 text-sm font-medium"
              >
                View Details
              </Link>
            </div>

            {/* Progress Bar */}
            <div className="mt-3">
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-primary-500 h-2 rounded-full"
                  style={{
                    width: `${Math.min(
                      ((campaign.collectedAmount || 0) / campaign.goalAmount) * 100,
                      100
                    )}%`
                  }}
                ></div>
              </div>
              <div className="text-right text-xs text-gray-500 mt-1">
                {(((campaign.collectedAmount || 0) / campaign.goalAmount) * 100).toFixed(1)}% funded
              </div>
            </div>
          </div>
        ))}
      </div>
    )}
  </div>
);

export default NGODashboard;
