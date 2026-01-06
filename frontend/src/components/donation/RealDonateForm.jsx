import React, { useState, useEffect } from 'react';
import { donationAPI } from '../../services/api';
import { useNotification } from '../../contexts/NotificationContext';
import { useAuth } from '../../contexts/AuthContext';
import EmailService from '../../services/realEmailService';

const RealDonateForm = ({ campaign, onDonationSuccess }) => {
  const [formData, setFormData] = useState({
    amount: '',
    donorName: '',
    donorEmail: '',
    message: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const { addNotification } = useNotification();
  const { user } = useAuth();

  // Prefill donor info
  useEffect(() => {
    if (user) {
      setFormData(prev => ({
        ...prev,
        donorName: user.name || '',
        donorEmail: user.email || ''
      }));
    }
  }, [user]);

  // Validate NGO wallet on load
  useEffect(() => {
    if (campaign && !campaign.ngo?.walletAddress) {
      const errorMsg = 'NGO wallet address not configured. Donations cannot be processed.';
      setError(errorMsg);
      addNotification({
        type: 'error',
        title: 'Donation Unavailable',
        message: errorMsg
      });
    }
  }, [campaign, addNotification]);

  // 🔹 Check donor balance before transaction
  const checkDonorBalance = async (donorWallet, amountETH) => {
    try {
      if (!window.ethereum) throw new Error('MetaMask not installed');

      const balanceHex = await window.ethereum.request({
        method: 'eth_getBalance',
        params: [donorWallet, 'latest'],
      });

      const balanceWei = parseInt(balanceHex, 16);
      const balanceETH = balanceWei / 1e18;

      if (parseFloat(balanceETH) < parseFloat(amountETH)) {
        throw new Error(
          `Insufficient balance: You have ${balanceETH.toFixed(4)} ETH, need ${amountETH} ETH`
        );
      }

      return true;
    } catch (error) {
      throw new Error(`Balance check failed: ${error.message}`);
    }
  };

  // 🔹 Main Donation Handler
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      if (!window.ethereum)
        throw new Error('MetaMask not installed. Please install MetaMask to make donations.');

      if (!campaign.ngo?.walletAddress)
        throw new Error('NGO wallet address not available. Cannot proceed.');

      if (!formData.amount || parseFloat(formData.amount) <= 0)
        throw new Error('Please enter a valid donation amount greater than 0.');

      console.log('💰 Starting blockchain donation process...');

      // 1️⃣ Get donor wallet
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      const donorWallet = accounts[0];

      // 2️⃣ Check donor balance
      await checkDonorBalance(donorWallet, formData.amount);

      // 3️⃣ Send ETH transaction
      const amountWeiHex = '0x' + (parseFloat(formData.amount) * 1e18).toString(16);
      const transactionParameters = {
        to: campaign.ngo.walletAddress,
        from: donorWallet,
        value: amountWeiHex,
        gas: '0x30d40', // ~200,000 gas
        gasPrice: '0x3b9aca00' // 1 Gwei
      };

      const txHash = await window.ethereum.request({
        method: 'eth_sendTransaction',
        params: [transactionParameters],
      });

      console.log('✅ Blockchain transaction successful:', txHash);

      // 4️⃣ Prepare donation record for backend
      const donationRecord = {
        donorWalletAddress: donorWallet,
        donorEmail: formData.donorEmail || user?.email,
        donorName: formData.donorName || 'Anonymous',
        ngoWalletAddress: campaign.ngo.walletAddress,
        ngoId: campaign.ngo.id,
        campaignId: campaign.id,
        amount: parseFloat(formData.amount),
        transactionHash: txHash,
        status: 'confirmed',
        message: formData.message,
        timestamp: new Date().toISOString()
      };

      // 5️⃣ Save to backend
      const dbResponse = await donationAPI.recordDonation(donationRecord);

      if (dbResponse.data.success) {
        console.log('✅ Donation recorded in backend');

        // 6️⃣ Send Email Notifications
        try {
          await EmailService.sendDonationConfirmation({
            ...donationRecord,
            campaignTitle: campaign.title,
            ngoName: campaign.ngo.name
          });

          if (campaign.ngo.email) {
            await EmailService.sendNgoDonationNotification({
              ...donationRecord,
              ngoEmail: campaign.ngo.email,
              campaignTitle: campaign.title
            });
          }
        } catch (emailError) {
          console.warn('⚠️ Email sending failed:', emailError.message);
        }

        // 7️⃣ Update campaign total amount
        await donationAPI.updateCampaign(campaign.id, formData.amount);

        // 8️⃣ Notify user
        addNotification({
          type: 'success',
          title: 'Donation Successful 🎉',
          message: `You donated ${formData.amount} ETH to ${campaign.ngo.name}.`
        });

        setSuccess(`Donation successful! Transaction Hash: ${txHash}`);
        setFormData({ amount: '', donorName: '', donorEmail: '', message: '' });

        if (onDonationSuccess) onDonationSuccess();
      } else {
        throw new Error('Backend donation recording failed.');
      }

    } catch (err) {
      console.error('❌ Donation process failed:', err);
      const errorMsg = err.message || 'Donation failed. Please try again.';
      setError(errorMsg);
      addNotification({
        type: 'error',
        title: 'Donation Failed',
        message: errorMsg
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h3 className="text-xl font-semibold text-gray-900 mb-4">Make a Donation</h3>

      {/* Wallet Info */}
      <div
        className={`mb-4 p-3 rounded-md ${
          campaign.ngo?.walletAddress
            ? 'bg-green-50 border border-green-200 text-green-800'
            : 'bg-red-50 border border-red-200 text-red-800'
        }`}
      >
        <div className="flex items-center">
          {campaign.ngo?.walletAddress ? (
            <>
              <span className="text-green-500 mr-2">✅</span>
              <div>
                <p className="font-medium">Ready to receive donations</p>
                <p className="text-sm opacity-80">
                  Wallet: {campaign.ngo.walletAddress.slice(0, 10)}...
                  {campaign.ngo.walletAddress.slice(-8)}
                </p>
              </div>
            </>
          ) : (
            <>
              <span className="text-red-500 mr-2">❌</span>
              <div>
                <p className="font-medium">Donations unavailable</p>
                <p className="text-sm opacity-80">
                  This NGO hasn't configured their wallet address yet
                </p>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Feedback Messages */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-md mb-4">
          {error}
        </div>
      )}
      {success && (
        <div className="bg-green-50 border border-green-200 text-green-600 px-4 py-3 rounded-md mb-4">
          {success}
        </div>
      )}

      {/* Donation Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="amount" className="block text-sm font-medium text-gray-700">
            Amount (ETH) *
          </label>
          <input
            type="number"
            id="amount"
            name="amount"
            step="0.001"
            min="0.001"
            required
            value={formData.amount}
            onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
            placeholder="0.00"
            disabled={!campaign.ngo?.walletAddress}
          />
        </div>

        <div>
          <label htmlFor="donorName" className="block text-sm font-medium text-gray-700">
            Your Name
          </label>
          <input
            type="text"
            id="donorName"
            name="donorName"
            value={formData.donorName}
            onChange={(e) => setFormData({ ...formData, donorName: e.target.value })}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm"
            placeholder="Anonymous"
          />
        </div>

        <div>
          <label htmlFor="donorEmail" className="block text-sm font-medium text-gray-700">
            Email Address (for receipt) *
          </label>
          <input
            type="email"
            id="donorEmail"
            name="donorEmail"
            required
            value={formData.donorEmail}
            onChange={(e) => setFormData({ ...formData, donorEmail: e.target.value })}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
            placeholder="your@email.com"
          />
        </div>

        <div>
          <label htmlFor="message" className="block text-sm font-medium text-gray-700">
            Message (optional)
          </label>
          <textarea
            id="message"
            name="message"
            rows="2"
            value={formData.message}
            onChange={(e) => setFormData({ ...formData, message: e.target.value })}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm"
            placeholder="Say something kind..."
          />
        </div>

        <button
          type="submit"
          disabled={loading || !campaign.ngo?.walletAddress}
          className="w-full bg-primary-600 text-white py-3 px-4 rounded-md hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
        >
          {loading
            ? 'Processing Donation...'
            : !campaign.ngo?.walletAddress
            ? 'Donations Unavailable'
            : `Donate ${formData.amount || '0'} ETH via MetaMask`}
        </button>

        <p className="text-xs text-gray-500 text-center mt-2">
          ✅ Real blockchain transaction • Email confirmation • Database sync
        </p>
      </form>
    </div>
  );
};

export default RealDonateForm;
