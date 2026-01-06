import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useNotification } from '../../contexts/NotificationContext';
import { donationAPI } from '../../services/api';

const DonorProfile = () => {
  const { user } = useAuth();
  const { addNotification } = useNotification();

  const [donations, setDonations] = useState([]);
  const [stats, setStats] = useState({
    totalDonated: 0,
    campaignsSupported: 0,
    lastDonation: null,
    totalDonations: 0,
  });
  const [loading, setLoading] = useState(true);

  // ✅ Fetch real donor data
  useEffect(() => {
    fetchDonorData();
  }, []);

  const fetchDonorData = async () => {
    try {
      const donationsResponse = await donationAPI.getDonationHistory();
      const realDonations = donationsResponse.data.data || [];

      // Sort newest first
      realDonations.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

      setDonations(realDonations);

      // Calculate stats
      const totalDonated = realDonations.reduce(
        (sum, donation) => sum + parseFloat(donation.amount || 0),
        0
      );
      const campaignsSupported = new Set(realDonations.map((d) => d.campaignId)).size;
      const lastDonation = realDonations.length > 0 ? realDonations[0].timestamp : null;

      setStats({
        totalDonated,
        campaignsSupported,
        lastDonation,
        totalDonations: realDonations.length,
      });
    } catch (error) {
      console.error('Error fetching donor data:', error);
      addNotification({
        type: 'error',
        title: 'Failed to load data',
        message: error.response?.data?.message || 'Could not fetch your donation history',
      });
    } finally {
      setLoading(false);
    }
  };

  // ✅ Export donation history to CSV
  const exportDonationHistory = () => {
    if (!donations.length) {
      addNotification({
        type: 'warning',
        title: 'No Data',
        message: 'No donation history available to export.',
      });
      return;
    }

    const csvContent = [
      ['Date', 'Campaign', 'NGO', 'Amount (ETH)', 'Transaction Hash', 'Status'],
      ...donations.map((d) => [
        new Date(d.timestamp).toLocaleDateString(),
        d.campaignTitle || 'Unknown Campaign',
        d.ngoName || 'Unknown NGO',
        d.amount,
        d.transactionHash,
        d.status,
      ]),
    ]
      .map((row) => row.join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'donation-history.csv';
    a.click();

    addNotification({
      type: 'success',
      title: 'Export Successful',
      message: 'Your donation history has been exported as CSV.',
    });
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500"></div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Profile Header */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center space-x-4">
          <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center">
            <span className="text-2xl font-semibold text-primary-600">
              {user?.name?.charAt(0).toUpperCase() || user?.email?.charAt(0).toUpperCase()}
            </span>
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{user?.name || 'Donor Profile'}</h1>
            <p className="text-gray-600">{user?.email}</p>
            <p className="text-sm text-gray-500">
              Member since {new Date(user?.createdAt || Date.now()).toLocaleDateString()}
            </p>
          </div>
        </div>
      </div>

      {/* Donor Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow-md p-6 text-center">
          <div className="text-2xl font-bold text-primary-600">
            {stats.totalDonated.toFixed(2)} ETH
          </div>
          <div className="text-gray-600">Total Donated</div>
        </div>
        <div className="bg-white rounded-lg shadow-md p-6 text-center">
          <div className="text-2xl font-bold text-primary-600">
            {stats.campaignsSupported}
          </div>
          <div className="text-gray-600">Campaigns Supported</div>
        </div>
        <div className="bg-white rounded-lg shadow-md p-6 text-center">
          <div className="text-2xl font-bold text-primary-600">
            {stats.totalDonations}
          </div>
          <div className="text-gray-600">Total Donations</div>
        </div>
        <div className="bg-white rounded-lg shadow-md p-6 text-center">
          <div className="text-2xl font-bold text-primary-600">
            {stats.lastDonation ? new Date(stats.lastDonation).toLocaleDateString() : '—'}
          </div>
          <div className="text-gray-600">Last Donation</div>
        </div>
      </div>

      {/* Donation History */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold text-gray-900">Donation History</h2>
          <button
            onClick={exportDonationHistory}
            className="bg-primary-500 text-white px-4 py-2 rounded-md hover:bg-primary-600 text-sm"
          >
            Export CSV
          </button>
        </div>

        {donations.length === 0 ? (
          <div className="text-center py-8">
            <div className="text-gray-400 text-4xl mb-4">💫</div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No donations yet</h3>
            <p className="text-gray-600 mb-4">
              Start making a difference by supporting a campaign!
            </p>
            <a
              href="/campaigns"
              className="bg-primary-500 text-white px-6 py-2 rounded-md hover:bg-primary-600"
            >
              Browse Campaigns
            </a>
          </div>
        ) : (
          <div className="space-y-4">
            {donations.map((donation, idx) => (
              <div
                key={donation.id || idx}
                className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-semibold text-gray-900">
                      {donation.campaignTitle || 'Unknown Campaign'}
                    </h4>
                    <p className="text-gray-600 text-sm">
                      to {donation.ngoName || 'Unknown NGO'}
                    </p>
                    <p className="text-gray-500 text-xs mt-1">
                      {new Date(donation.timestamp).toLocaleDateString()} •{' '}
                      {new Date(donation.timestamp).toLocaleTimeString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold text-primary-600">
                      {donation.amount} ETH
                    </div>
                    <div
                      className={`text-xs px-2 py-1 rounded-full ${
                        donation.status === 'confirmed'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-yellow-100 text-yellow-800'
                      }`}
                    >
                      {donation.status || 'pending'}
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
                      {donation.transactionHash.slice(0, 10)}...
                      {donation.transactionHash.slice(-8)}
                    </a>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Blockchain Info */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">
          Blockchain Information
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <h4 className="text-sm font-medium text-gray-500 mb-1">Network</h4>
            <p className="text-gray-900">Ethereum (Testnet / Mainnet)</p>
          </div>
          <div>
            <h4 className="text-sm font-medium text-gray-500 mb-1">Transactions</h4>
            <p className="text-gray-900">{stats.totalDonations} confirmed</p>
          </div>
          <div>
            <h4 className="text-sm font-medium text-gray-500 mb-1">Transparency</h4>
            <p className="text-green-600 font-medium">✅ Verified via blockchain</p>
          </div>
          <div>
            <h4 className="text-sm font-medium text-gray-500 mb-1">Security</h4>
            <p className="text-green-600 font-medium">🔒 Smart Contract Secured</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DonorProfile;
