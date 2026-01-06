import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { donationAPI, systemAPI, ngoAPI, adminAPI } from '../services/api';
import DonateForm from '../components/donation/RealDonateForm';
import WalletConnect from '../components/blockchain/WalletConnect';
import { useNotification } from '../contexts/NotificationContext';

const CampaignDetails = () => {
  const { id } = useParams();
  const [campaign, setCampaign] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [blockchainDetails, setBlockchainDetails] = useState(null);

  const { addNotification } = useNotification();

  useEffect(() => {
    fetchCampaignDetails();
  }, [id]);

  // In CampaignDetails.js - Improved data fetching
const fetchCampaignDetails = async () => {
  try {
    setLoading(true);
    
    // Method 1: Try system API first
    let campaignData = null;
    try {
      const response = await systemAPI.getRequestDetails(id);
      console.log('📊 System API response:', response);
      
      if (response.data.success) {
        campaignData = response.data.data;
      }
    } catch (systemError) {
      console.log('⚠️ System API failed, trying direct method...');
    }
    
    // Method 2: If system API fails, get all campaigns and filter
    if (!campaignData) {
      console.log('🔄 Falling back to direct campaign fetch...');
      const allCampaignsResponse = await donationAPI.getActiveRequests();
      if (allCampaignsResponse.data.success) {
        const allCampaigns = allCampaignsResponse.data.data || [];
  campaignData = allCampaigns.find(camp => String(camp.id) === String(id));
        console.log('📋 Found campaign in list:', campaignData);
      }
    }
    
    if (!campaignData) {
      throw new Error('Campaign not found');
    }
    
    console.log('🎯 Initial campaign data:', campaignData);
    
    // CRITICAL: Ensure NGO wallet address is available
    if (campaignData.ngo && !campaignData.ngo.walletAddress) {
      console.log('💰 NGO wallet address missing, fetching complete NGO data...');
      
      try {
        // Try multiple methods to get NGO data
        let ngoDetails = null;
        
        // Method 1: By government ID
        if (campaignData.ngo.govtRegNumber) {
          const ngoResponse = await ngoAPI.getNGO(campaignData.ngo.govtRegNumber);
          if (ngoResponse.data.success) {
            ngoDetails = ngoResponse.data.data;
            console.log('✅ NGO data by govt ID:', ngoDetails);
          }
        }
        
        // Method 2: By blockchain ID
        if (!ngoDetails && campaignData.ngo.blockchainNgoId) {
          const ngoResponse = await adminAPI.getNgoByBlockchainId(campaignData.ngo.blockchainNgoId);
          if (ngoResponse.data.success) {
            ngoDetails = ngoResponse.data.data;
            console.log('✅ NGO data by blockchain ID:', ngoDetails);
          }
        }
        
        // Method 3: Get all NGOs and find matching one
        if (!ngoDetails) {
          const allNGOsResponse = await adminAPI.getPhysicalNgos();
          if (allNGOsResponse.data.success) {
            const allNGOs = allNGOsResponse.data.data || [];
            ngoDetails = allNGOs.find(ngo => 
              ngo.id === campaignData.ngo.id || 
              ngo.govtRegNumber === campaignData.ngo.govtRegNumber
            );
            console.log('✅ NGO data from all NGOs:', ngoDetails);
          }
        }
        
        if (ngoDetails && ngoDetails.walletAddress) {
          campaignData.ngo = {
            ...campaignData.ngo,
            ...ngoDetails,
            walletAddress: ngoDetails.walletAddress
          };
          console.log('🎉 Campaign data with wallet address:', campaignData);
        } else {
          console.error('❌ Could not retrieve NGO wallet address');
          addNotification({
            type: 'error',
            title: 'Donation Unavailable',
            message: 'NGO wallet address not configured. Please contact the NGO.'
          });
        }
      } catch (ngoError) {
        console.error('❌ Error fetching NGO details:', ngoError);
      }
    }
    
    setCampaign(campaignData);
    setBlockchainDetails(campaignData);
    
  } catch (err) {
    console.error('❌ Error fetching campaign:', err);
    setError('Campaign not found: ' + (err.response?.data?.message || err.message));
  } finally {
    setLoading(false);
  }
};

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
      </div>
    );
  }

  if (error || !campaign) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Campaign Not Found</h1>
          <p className="text-gray-600">{error}</p>
        </div>
      </div>
    );
  }

  const progress = campaign.collectedAmount && campaign.goalAmount 
    ? (campaign.collectedAmount / campaign.goalAmount) * 100 
    : 0;

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Campaign Header */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h1 className="text-3xl font-bold text-gray-900 mb-4">{campaign.title}</h1>
              <p className="text-gray-600 text-lg mb-6">{campaign.description}</p>
              
              {/* Progress Bar */}
              <div className="mb-6">
                <div className="flex justify-between text-sm text-gray-600 mb-2">
                  <span>Raised: {campaign.collectedAmount || 0} ETH</span>
                  <span>Goal: {campaign.goalAmount} ETH</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-4">
                  <div 
                    className="bg-primary-500 h-4 rounded-full transition-all duration-300"
                    style={{ width: `${Math.min(progress, 100)}%` }}
                  ></div>
                </div>
                <div className="text-right text-sm text-gray-500 mt-1">
                  {progress.toFixed(1)}% funded
                </div>
              </div>

              {/* Campaign Stats */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary-600">{campaign.collectedAmount || 0}</div>
                  <div className="text-sm text-gray-500">ETH Raised</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary-600">
                    {progress.toFixed(1)}%
                  </div>
                  <div className="text-sm text-gray-500">Funded</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary-600">
                    {campaign.donations?.length || 0}
                  </div>
                  <div className="text-sm text-gray-500">Donors</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary-600">
                    {campaign.blockchainRequestId ? '✅' : '⏳'}
                  </div>
                  <div className="text-sm text-gray-500">Blockchain</div>
                </div>
              </div>

              {/* NGO Info */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h3 className="text-lg font-semibold text-blue-900 mb-2">About the NGO</h3>
                <p className="text-blue-800">
                  <strong>{campaign.ngo?.name}</strong> - {campaign.ngo?.verified ? 'Verified NGO' : 'Verification Pending'}
                </p>
                {campaign.ngo?.walletAddress ? (
                  <div>
                    <p className="text-blue-700 text-sm mt-1">
                      Wallet: {campaign.ngo.walletAddress}
                    </p>
                    <p className="text-blue-700 text-sm">
                      Government ID: {campaign.ngo.govtRegNumber}
                    </p>
                  </div>
                ) : (
                  <p className="text-red-600 text-sm mt-1">
                    ⚠️ NGO wallet address not configured. Donations cannot be processed.
                  </p>
                )}
              </div>
            </div>

            {/* Blockchain Details */}
            {blockchainDetails && (
              <div className="bg-white rounded-lg shadow-md p-6">
                <h3 className="text-xl font-semibold text-gray-900 mb-4">Blockchain Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <span className="text-gray-600">Blockchain Request ID:</span>
                    <p className="font-medium">{campaign.blockchainRequestId || 'Not created'}</p>
                  </div>
                  <div>
                    <span className="text-gray-600">Blockchain Donations:</span>
                    <p className="font-medium">{blockchainDetails.blockchainDonations || 0} ETH</p>
                  </div>
                  <div>
                    <span className="text-gray-600">Progress:</span>
                    <p className="font-medium">
                      {blockchainDetails.progress ? (blockchainDetails.progress * 100).toFixed(1) : 0}%
                    </p>
                  </div>
                  <div>
                    <span className="text-gray-600">Status:</span>
                    <p className="font-medium">{campaign.status}</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <WalletConnect />
            {campaign.ngo?.walletAddress ? (
              <DonateForm 
                campaign={campaign} 
                onDonationSuccess={fetchCampaignDetails}
              />
            ) : (
              <div className="bg-red-50 border border-red-200 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-red-800 mb-2">Donations Temporarily Unavailable</h3>
                <p className="text-red-700 text-sm">
                  This NGO hasn't configured their wallet address yet. Please check back later or contact the NGO directly.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CampaignDetails;