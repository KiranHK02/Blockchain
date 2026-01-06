// src/components/ngo/NGODonationAnalytics.js - FIXED VERSION
import React, { useState, useEffect } from 'react';
import { donationAPI } from '../../services/api';
import { Bar } from 'react-chartjs-2';
import { useAuth } from '../../contexts/AuthContext';

const NGODonationAnalytics = () => {
  const [analytics, setAnalytics] = useState({
    totalDonations: 0,
    campaignBreakdown: [],
    monthlyTrends: [],
    donorStatistics: {}
  });

  const { user } = useAuth(); // Get user from auth context

  // Helper functions
  const generateMonthlyTrends = (campaigns) => {
    // Simple implementation - group by month
    const monthlyData = {};
    campaigns.forEach(campaign => {
      if (campaign.createdAt) {
        const month = new Date(campaign.createdAt).toLocaleString('default', { month: 'short' });
        monthlyData[month] = (monthlyData[month] || 0) + parseFloat(campaign.collectedAmount || 0);
      }
    });
    
    return Object.entries(monthlyData).map(([month, amount]) => ({
      month,
      amount
    }));
  };

  const calculateDonorStats = (campaigns) => {
    // Count unique donors across all campaigns
    const allDonors = new Set();
    campaigns.forEach(campaign => {
      if (campaign.donations) {
        campaign.donations.forEach(donation => {
          if (donation.donorWalletAddress) {
            allDonors.add(donation.donorWalletAddress);
          }
        });
      }
    });
    
    return {
      totalDonors: allDonors.size,
      repeatDonors: 0 // You can calculate this if you have more data
    };
  };

  useEffect(() => {
    fetchNGODonationData();
  }, [user]); // Add user as dependency

  const fetchNGODonationData = async () => {
    try {
      const campaignsResponse = await donationAPI.getActiveRequests();
      const allCampaigns = campaignsResponse.data.data || [];
      
      // Filter this NGO's campaigns
      const myCampaigns = allCampaigns.filter(campaign => 
        campaign.ngo?.govtRegNumber === user?.governmentId
      );

      // Calculate totals
      const totalDonations = myCampaigns.reduce((sum, campaign) => 
        sum + parseFloat(campaign.collectedAmount || 0), 0
      );

      const campaignBreakdown = myCampaigns.map(campaign => ({
        name: campaign.title,
        donations: parseFloat(campaign.collectedAmount || 0),
        goal: campaign.goalAmount,
        progress: campaign.goalAmount > 0 ? 
          ((campaign.collectedAmount / campaign.goalAmount) * 100).toFixed(1) : 0
      }));

      setAnalytics({
        totalDonations,
        campaignBreakdown,
        monthlyTrends: generateMonthlyTrends(myCampaigns),
        donorStatistics: calculateDonorStats(myCampaigns)
      });
    } catch (error) {
      console.error('Failed to fetch NGO analytics:', error);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg shadow-md p-6 text-center">
          <div className="text-2xl font-bold text-primary-600">
            {analytics.totalDonations.toFixed(2)} ETH
          </div>
          <div className="text-gray-600">Total Received</div>
        </div>
        <div className="bg-white rounded-lg shadow-md p-6 text-center">
          <div className="text-2xl font-bold text-green-600">
            {analytics.campaignBreakdown.length}
          </div>
          <div className="text-gray-600">Active Campaigns</div>
        </div>
        <div className="bg-white rounded-lg shadow-md p-6 text-center">
          <div className="text-2xl font-bold text-blue-600">
            {analytics.donorStatistics.totalDonors || 0}
          </div>
          <div className="text-gray-600">Total Donors</div>
        </div>
      </div>

      {/* Campaign Performance Chart */}
      {analytics.campaignBreakdown.length > 0 && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Campaign Performance
          </h3>
          <Bar 
            data={{
              labels: analytics.campaignBreakdown.map(c => c.name),
              datasets: [{
                label: 'Donations (ETH)',
                data: analytics.campaignBreakdown.map(c => c.donations),
                backgroundColor: 'rgba(59, 130, 246, 0.8)'
              }]
            }}
            options={{ 
              responsive: true,
              plugins: {
                legend: {
                  display: false
                }
              }
            }}
          />
        </div>
      )}

      {/* Monthly Trends */}
      {analytics.monthlyTrends.length > 0 && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Monthly Donation Trends
          </h3>
          <div className="space-y-2">
            {analytics.monthlyTrends.map((trend, index) => (
              <div key={index} className="flex justify-between items-center">
                <span className="text-gray-600">{trend.month}</span>
                <span className="font-semibold">{trend.amount.toFixed(2)} ETH</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {analytics.campaignBreakdown.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          <div className="text-4xl mb-4">📊</div>
          <h3 className="text-lg font-medium mb-2">No donation data yet</h3>
          <p>Start receiving donations to see analytics here</p>
        </div>
      )}
    </div>
  );
};

export default NGODonationAnalytics;