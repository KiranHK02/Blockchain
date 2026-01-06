import React, { useState, useEffect } from 'react';
import { donationAPI } from '../../services/api';
import { useNotification } from '../../contexts/NotificationContext';

const DonorDonationHistory = () => {
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);

  const { addNotification } = useNotification();

  useEffect(() => {
    fetchDonationHistory();
  }, []);

  const fetchDonationHistory = async () => {
    try {
      const response = await donationAPI.getDonorHistory();
      if (response.data.success) {
        setDonations(response.data.data || []);
      }
    } catch (error) {
      addNotification({
        type: 'error',
        title: 'Error',
        message: 'Failed to load donation history'
      });
    } finally {
      setLoading(false);
    }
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
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Your Donation History</h2>
        
        {donations.length === 0 ? (
          <div className="text-center py-8">
            <div className="text-gray-400 text-4xl mb-4">💫</div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No donations yet</h3>
            <p className="text-gray-600">Start making a difference by supporting campaigns</p>
          </div>
        ) : (
          <div className="space-y-4">
            {donations.map((donation) => (
              <div key={donation.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h4 className="font-semibold text-gray-900">{donation.campaignTitle}</h4>
                    <p className="text-gray-600 text-sm">to {donation.ngoName}</p>
                    <p className="text-gray-500 text-xs mt-1">
                      {new Date(donation.timestamp).toLocaleDateString()} • {new Date(donation.timestamp).toLocaleTimeString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold text-primary-600">
                      {donation.amount} ETH
                    </div>
                    <div className={`text-xs px-2 py-1 rounded-full ${
                      donation.status === 'Confirmed' 
                        ? 'bg-green-100 text-green-800'
                        : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {donation.status}
                    </div>
                  </div>
                </div>
                {donation.transactionHash && (
                  <div className="mt-2 flex items-center space-x-2">
                    <span className="text-gray-500 text-sm">Transaction:</span>
                    <a
                      href={`https://etherscan.io/tx/${donation.transactionHash}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary-600 hover:text-primary-500 text-sm font-mono"
                    >
                      {donation.transactionHash.slice(0, 10)}...{donation.transactionHash.slice(-8)}
                    </a>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Donation Statistics */}
      {donations.length > 0 && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Donation Summary</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-primary-600">
                {donations.length}
              </div>
              <div className="text-gray-600">Total Donations</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {donations.reduce((sum, d) => sum + parseFloat(d.amount), 0).toFixed(2)} ETH
              </div>
              <div className="text-gray-600">Total Amount</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">
                {new Set(donations.map(d => d.ngoName)).size}
              </div>
              <div className="text-gray-600">NGOs Supported</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">
                {new Set(donations.map(d => d.campaignTitle)).size}
              </div>
              <div className="text-gray-600">Campaigns</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DonorDonationHistory;