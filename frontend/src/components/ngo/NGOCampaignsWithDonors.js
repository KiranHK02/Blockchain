import React, { useState, useEffect } from 'react';
import { ngoAPI, donationAPI } from '../../services/api';
import { useNotification } from '../../contexts/NotificationContext';

const NGOCampaignsWithDonors = () => {
  const [campaigns, setCampaigns] = useState([]);
  const [selectedCampaign, setSelectedCampaign] = useState(null);
  const [donors, setDonors] = useState([]);
  const [loading, setLoading] = useState(true);

  const { addNotification } = useNotification();

  useEffect(() => {
    fetchNGOCampaigns();
  }, []);

  const fetchNGOCampaigns = async () => {
    try {
      const response = await ngoAPI.getNGOCampaigns();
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

  const fetchCampaignDonors = async (requestId) => {
    try {
      const response = await donationAPI.getCampaignDonors(requestId);
      if (response.data.success) {
        setDonors(response.data.data || []);
      }
    } catch (error) {
      addNotification({
        type: 'error',
        title: 'Error',
        message: 'Failed to load donors'
      });
    }
  };

  const handleCampaignClick = (campaign) => {
    setSelectedCampaign(campaign);
    fetchCampaignDonors(campaign.id);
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
      {/* Campaigns List */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Your Campaigns</h2>
        
        {campaigns.length === 0 ? (
          <div className="text-center py-8">
            <div className="text-gray-400 text-4xl mb-4">📋</div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No campaigns yet</h3>
            <p className="text-gray-600">Create your first campaign to start receiving donations</p>
          </div>
        ) : (
          <div className="space-y-4">
            {campaigns.map((campaign) => (
              <div 
                key={campaign.id} 
                className={`border rounded-lg p-4 cursor-pointer transition-colors ${
                  selectedCampaign?.id === campaign.id 
                    ? 'border-primary-500 bg-primary-50' 
                    : 'border-gray-200 hover:border-primary-300'
                }`}
                onClick={() => handleCampaignClick(campaign)}
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900">{campaign.title}</h3>
                    <p className="text-gray-600 text-sm mt-1">{campaign.description}</p>
                    <div className="flex space-x-4 mt-2 text-sm">
                      <span className="text-gray-500">Goal: {campaign.goalAmount} ETH</span>
                      <span className="text-gray-500">Raised: {campaign.collectedAmount || 0} ETH</span>
                      <span className="text-gray-500">
                        Donors: {campaign.donations?.length || 0}
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className={`px-2 py-1 rounded-full text-xs ${
                      campaign.status === 'ACTIVE' 
                        ? 'bg-green-100 text-green-800'
                        : 'bg-gray-100 text-gray-800'
                    }`}>
                      {campaign.status}
                    </div>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="mt-3">
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-primary-500 h-2 rounded-full transition-all duration-300"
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

      {/* Donors List for Selected Campaign */}
      {selectedCampaign && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold text-gray-900">
              Donors for "{selectedCampaign.title}"
            </h3>
            <button
              onClick={() => setSelectedCampaign(null)}
              className="text-gray-500 hover:text-gray-700"
            >
              Close
            </button>
          </div>

          {donors.length === 0 ? (
            <div className="text-center py-4 text-gray-500">
              No donors yet for this campaign
            </div>
          ) : (
            <div className="space-y-3">
              {donors.map((donor, index) => (
                <div key={index} className="flex justify-between items-center p-3 border border-gray-200 rounded-lg">
                  <div>
                    <div className="font-medium text-gray-900">
                      {donor.donorName || 'Anonymous Donor'}
                    </div>
                    <div className="text-sm text-gray-500">
                      {donor.donorWallet.slice(0, 8)}...{donor.donorWallet.slice(-6)}
                    </div>
                    <div className="text-xs text-gray-400 mt-1">
                      {new Date(donor.timestamp).toLocaleDateString()}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-semibold text-primary-600">
                      {donor.amount} ETH
                    </div>
                    {donor.message && (
                      <div className="text-xs text-gray-500 mt-1 max-w-xs truncate">
                        "{donor.message}"
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default NGOCampaignsWithDonors;