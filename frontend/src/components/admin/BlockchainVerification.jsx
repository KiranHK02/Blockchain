import React, { useState, useEffect } from 'react';
import { adminAPI } from '../../services/api';
import { useNotification } from '../../contexts/NotificationContext';

const BlockchainVerification = () => {
  const [verificationStats, setVerificationStats] = useState({
    total: 0,
    verified: 0,
    pending: 0
  });
  const [recentVerifications, setRecentVerifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const { addNotification } = useNotification();

  useEffect(() => {
    fetchVerificationStats();
  }, []);

  const fetchVerificationStats = async () => {
    try {
      const [ngosRes, statsRes] = await Promise.all([
        adminAPI.getPhysicalNgos(),
        adminAPI.getVerificationStats()
      ]);
      
      if (ngosRes.data.success) {
        const ngos = ngosRes.data.data || [];
        const verified = ngos.filter(ngo => ngo.verified).length;
        
        setVerificationStats({
          total: ngos.length,
          verified: verified,
          pending: ngos.length - verified
        });

        // Get recent verifications (last 5)
        setRecentVerifications(ngos.slice(0, 5));
      }
    } catch (error) {
      console.error('Failed to fetch verification stats:', error);
      addNotification({
        type: 'error',
        title: 'Failed to load stats',
        message: 'Could not fetch verification statistics'
      });
    } finally {
      setLoading(false);
    }
  };

  const verifyAllPending = async () => {
    try {
      const response = await adminAPI.getPhysicalNgos();
      const pendingNGOs = response.data.data.filter(ngo => !ngo.verified);
      
      let successCount = 0;
      for (const ngo of pendingNGOs) {
        try {
          await adminAPI.verifyNgo(ngo.govtRegNumber, ngo.walletAddress);
          successCount++;
        } catch (error) {
          console.error(`Failed to verify ${ngo.name}:`, error);
        }
      }
      
      addNotification({
        type: 'success',
        title: 'Bulk Verification',
        message: `Successfully verified ${successCount} out of ${pendingNGOs.length} NGOs`
      });
      
      fetchVerificationStats(); // Refresh data
    } catch (error) {
      addNotification({
        type: 'error',
        title: 'Bulk Verification Failed',
        message: 'Could not process bulk verification'
      });
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="h-16 bg-gray-200 rounded"></div>
            <div className="h-16 bg-gray-200 rounded"></div>
            <div className="h-16 bg-gray-200 rounded"></div>
          </div>
          <div className="space-y-2">
            <div className="h-4 bg-gray-200 rounded"></div>
            <div className="h-4 bg-gray-200 rounded w-5/6"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Overview */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Blockchain Verification Dashboard
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-blue-50 p-4 rounded-lg text-center border border-blue-200">
            <div className="text-2xl font-bold text-blue-600">{verificationStats.total}</div>
            <div className="text-sm text-blue-600">Total NGOs</div>
          </div>
          
          <div className="bg-green-50 p-4 rounded-lg text-center border border-green-200">
            <div className="text-2xl font-bold text-green-600">{verificationStats.verified}</div>
            <div className="text-sm text-green-600">Blockchain Verified</div>
          </div>
          
          <div className="bg-yellow-50 p-4 rounded-lg text-center border border-yellow-200">
            <div className="text-2xl font-bold text-yellow-600">{verificationStats.pending}</div>
            <div className="text-sm text-yellow-600">Pending Verification</div>
          </div>
        </div>

        {/* Quick Actions */}
        {verificationStats.pending > 0 && (
          <div className="mb-6">
            <button
              onClick={verifyAllPending}
              className="bg-green-500 text-white px-4 py-2 rounded-md hover:bg-green-600 text-sm"
            >
              Verify All Pending NGOs ({verificationStats.pending})
            </button>
            <p className="text-xs text-gray-500 mt-2">
              This will verify all pending NGOs on the blockchain in sequence
            </p>
          </div>
        )}

        {/* Verification Process */}
        <div className="bg-gray-50 p-4 rounded-lg">
          <h4 className="font-medium text-gray-900 mb-3">Verification Process</h4>
          <ol className="text-sm text-gray-600 space-y-2">
            <li className="flex items-center">
              <span className="bg-blue-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs mr-2">1</span>
              NGO registers with government ID
            </li>
            <li className="flex items-center">
              <span className="bg-blue-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs mr-2">2</span>
              Admin verifies physical documents
            </li>
            <li className="flex items-center">
              <span className="bg-blue-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs mr-2">3</span>
              Click "Verify on Blockchain" to register on Ethereum
            </li>
            <li className="flex items-center">
              <span className="bg-blue-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs mr-2">4</span>
              NGO can create donation campaigns and receive ETH
            </li>
          </ol>
        </div>
      </div>

      {/* Recent Verifications */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Verifications</h3>
        
        {recentVerifications.length === 0 ? (
          <div className="text-center py-4 text-gray-500">
            No NGOs registered yet
          </div>
        ) : (
          <div className="space-y-3">
            {recentVerifications.map((ngo) => (
              <div key={ngo.id} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                <div>
                  <div className="font-medium text-gray-900">{ngo.name}</div>
                  <div className="text-sm text-gray-500">ID: {ngo.govtRegNumber}</div>
                </div>
                <div className="flex items-center space-x-2">
                  {ngo.verified ? (
                    <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
                      Verified
                    </span>
                  ) : (
                    <span className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs rounded-full">
                      Pending
                    </span>
                  )}
                  {ngo.blockchainNgoId && (
                    <span className="text-xs text-gray-500">
                      ID: {ngo.blockchainNgoId}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Blockchain Information */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Blockchain Information</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-gray-600">Network:</span>
            <p className="font-medium">Ethereum (Ganache Local)</p>
          </div>
          <div>
            <span className="text-gray-600">Contract:</span>
            <p className="font-medium text-xs">DecenDonate Smart Contract</p>
          </div>
          <div>
            <span className="text-gray-600">Verification Cost:</span>
            <p className="font-medium">~0.0001 ETH per NGO</p>
          </div>
          <div>
            <span className="text-gray-600">Security:</span>
            <p className="font-medium text-green-600">✅ Immutable Records</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BlockchainVerification;