import React, { useState, useEffect } from 'react';
import RealDataService from '../services/realDataService';
import RealDonateForm from '../components/donation/RealDonateForm';
import { useNotification } from '../contexts/NotificationContext';

const RealBrowseCampaigns = () => {
  const [campaigns, setCampaigns] = useState([]);
  const [filteredCampaigns, setFilteredCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCampaign, setSelectedCampaign] = useState(null);

  const { addNotification } = useNotification();

  useEffect(() => {
    fetchRealCampaigns();
  }, []);

  const fetchRealCampaigns = async () => {
    try {
      setLoading(true);
      const realCampaigns = await RealDataService.getRealCampaigns();
      
      console.log('📊 Real campaigns loaded:', realCampaigns);
      
      setCampaigns(realCampaigns);
      setFilteredCampaigns(realCampaigns);

      if (realCampaigns.length === 0) {
        addNotification({
          type: 'info',
          title: 'No Active Campaigns',
          message: 'There are no active campaigns at the moment. Check back later!'
        });
      }
    } catch (error) {
      console.error('Error fetching campaigns:', error);
      addNotification({
        type: 'error',
        title: 'Failed to Load Campaigns',
        message: 'Could not load campaigns. Please try again.'
      });
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
        <span className="ml-4 text-gray-600">Loading real campaigns...</span>
      </div>
    );
  }

  if (selectedCampaign) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <button
            onClick={() => setSelectedCampaign(null)}
            className="mb-4 text-primary-600 hover:text-primary-500 font-medium flex items-center"
          >
            ← Back to all campaigns
          </button>
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <div className="bg-white rounded-lg shadow-md p-6">
                <h1 className="text-3xl font-bold text-gray-900 mb-4">{selectedCampaign.title}</h1>
                <p className="text-gray-600 text-lg mb-6">{selectedCampaign.description}</p>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                  <div>
                    <span className="text-gray-500 text-sm">Goal:</span>
                    <p className="font-semibold">{selectedCampaign.goalAmount} ETH</p>
                  </div>
                  <div>
                    <span className="text-gray-500 text-sm">Raised:</span>
                    <p className="font-semibold">{selectedCampaign.collectedAmount || 0} ETH</p>
                  </div>
                  <div>
                    <span className="text-gray-500 text-sm">Progress:</span>
                    <p className="font-semibold">
                      {((selectedCampaign.collectedAmount / selectedCampaign.goalAmount) * 100).toFixed(1)}%
                    </p>
                  </div>
                  <div>
                    <span className="text-gray-500 text-sm">Donors:</span>
                    <p className="font-semibold">{selectedCampaign.donations?.length || 0}</p>
                  </div>
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h3 className="text-lg font-semibold text-blue-900 mb-2">About the NGO</h3>
                  <p className="text-blue-800">
                    <strong>{selectedCampaign.ngo?.name}</strong> - 
                    {selectedCampaign.ngo?.verified ? ' ✅ Verified NGO' : ' ⏳ Verification Pending'}
                  </p>
                  {selectedCampaign.ngo?.walletAddress && (
                    <p className="text-blue-700 text-sm mt-1">
                      Wallet: {selectedCampaign.ngo.walletAddress.slice(0, 10)}...{selectedCampaign.ngo.walletAddress.slice(-8)}
                    </p>
                  )}
                </div>
              </div>
            </div>
            
            <div>
              <RealDonateForm 
                campaign={selectedCampaign} 
                onDonationSuccess={() => {
                  fetchRealCampaigns(); // Refresh data
                  setSelectedCampaign(null);
                }}
              />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Real Active Campaigns</h1>
          <p className="text-gray-600 mt-2">Support verified NGOs with real-time tracking</p>
          <div className="mt-4 text-sm text-gray-500">
            {campaigns.length} campaign{campaigns.length !== 1 ? 's' : ''} found • 
            Last updated: {new Date().toLocaleTimeString()}
          </div>
        </div>

        {filteredCampaigns.length === 0 ? (
          <div className="bg-white rounded-lg shadow-md p-8 text-center">
            <div className="text-gray-400 text-6xl mb-4">🔍</div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No campaigns found</h3>
            <p className="text-gray-600">Try adjusting your search criteria</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCampaigns.map((campaign) => (
              <div key={campaign.id} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
                <div className="p-6">
                  <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2">{campaign.title}</h3>
                  <p className="text-gray-600 text-sm mb-4 line-clamp-2">{campaign.description}</p>
                  
                  <div className="mb-3">
                    {campaign.ngo?.walletAddress ? (
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        ✅ Ready for donations
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
                        ❌ Wallet not configured
                      </span>
                    )}
                  </div>
                  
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
                        {((campaign.collectedAmount / campaign.goalAmount) * 100).toFixed(1)}%
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={() => setSelectedCampaign(campaign)}
                    disabled={!campaign.ngo?.walletAddress}
                    className={`w-full py-2 px-4 rounded-md font-medium ${
                      campaign.ngo?.walletAddress 
                        ? 'bg-primary-500 text-white hover:bg-primary-600' 
                        : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    }`}
                  >
                    {campaign.ngo?.walletAddress ? 'Donate Now' : 'Donations Unavailable'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="mt-8 text-center">
          <button
            onClick={fetchRealCampaigns}
            className="bg-gray-500 text-white px-4 py-2 rounded-md hover:bg-gray-600"
          >
            Refresh Campaigns
          </button>
          <p className="text-xs text-gray-500 mt-2">Data updates in real-time</p>
        </div>
      </div>
    </div>
  );
};

export default RealBrowseCampaigns;