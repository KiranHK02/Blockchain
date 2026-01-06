import React, { useState, useEffect } from 'react';
import { donationAPI } from '../../services/api';
import { useNotification } from '../../contexts/NotificationContext';

const DonationHistory = () => {
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addNotification } = useNotification();

  useEffect(() => {
    fetchActiveCampaigns();
  }, []);

  const fetchActiveCampaigns = async () => {
    try {
      const response = await donationAPI.getActiveRequests();
      if (response.data.success) {
        setCampaigns(response.data.data || []);
      }
    } catch (error) {
      addNotification({
        type: 'error',
        title: 'Error',
        message: 'Failed to load campaigns'
      });
    } finally {
      setLoading(false);
    }
  };

  const getProgressPercentage = (collected, goal) => {
    return Math.min((collected / goal) * 100, 100);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Active Campaigns</h3>
          <p className="text-2xl font-bold text-primary-600">{campaigns.length}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Total Donations</h3>
          <p className="text-2xl font-bold text-primary-600">
            {campaigns.reduce((sum, campaign) => sum + parseFloat(campaign.collectedAmount || 0), 0).toFixed(2)} ETH
          </p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Funding Goal</h3>
          <p className="text-2xl font-bold text-primary-600">
            {campaigns.reduce((sum, campaign) => sum + parseFloat(campaign.goalAmount || 0), 0).toFixed(2)} ETH
          </p>
        </div>
      </div>

      {/* Recommended Campaigns */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-semibold text-gray-900">Recommended Campaigns</h2>
          <a
            href="/campaigns"
            className="text-primary-600 hover:text-primary-500 font-medium"
          >
            View All →
          </a>
        </div>

        {campaigns.length === 0 ? (
          <div className="text-center py-8">
            <div className="text-gray-400 text-4xl mb-4">📋</div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No active campaigns</h3>
            <p className="text-gray-600">Check back later for new donation opportunities</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {campaigns.slice(0, 3).map((campaign) => (
              <div key={campaign.id} className="border border-gray-200 rounded-lg overflow-hidden hover:shadow-lg transition-shadow">
                <div className="p-4">
                  <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2">{campaign.title}</h3>
                  <p className="text-gray-600 text-sm mb-4 line-clamp-2">{campaign.description}</p>
                  
                  <div className="space-y-2 mb-4">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">Goal:</span>
                      <span className="font-semibold">{campaign.goalAmount} ETH</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">Raised:</span>
                      <span className="font-semibold">{campaign.collectedAmount || 0} ETH</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">Progress:</span>
                      <span className="font-semibold">
                        {getProgressPercentage(campaign.collectedAmount || 0, campaign.goalAmount).toFixed(1)}%
                      </span>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="mb-4">
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-primary-500 h-2 rounded-full transition-all duration-300"
                        style={{ 
                          width: `${getProgressPercentage(campaign.collectedAmount || 0, campaign.goalAmount)}%` 
                        }}
                      ></div>
                    </div>
                  </div>

                  <a
                    href={`/campaign/${campaign.id}`}
                    className="block w-full bg-primary-500 text-white text-center py-2 px-4 rounded-md hover:bg-primary-600 font-medium"
                  >
                    Donate Now
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <a
            href="/campaigns"
            className="bg-primary-500 text-white p-4 rounded-lg text-center hover:bg-primary-600 transition-colors"
          >
            <div className="text-2xl mb-2">🔍</div>
            <div className="font-semibold">Browse Campaigns</div>
            <div className="text-sm opacity-90">Find new causes to support</div>
          </a>
          <a
            href="/donor/profile"
            className="bg-green-500 text-white p-4 rounded-lg text-center hover:bg-green-600 transition-colors"
          >
            <div className="text-2xl mb-2">📊</div>
            <div className="font-semibold">View Impact</div>
            <div className="text-sm opacity-90">See your donation history</div>
          </a>
          <div className="bg-purple-500 text-white p-4 rounded-lg text-center">
            <div className="text-2xl mb-2">⭐</div>
            <div className="font-semibold">Featured NGO</div>
            <div className="text-sm opacity-90">Help Foundation</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DonationHistory;