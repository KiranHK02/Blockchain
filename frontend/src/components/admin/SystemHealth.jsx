import React, { useState, useEffect } from 'react';
import { systemAPI, blockchainAPI, adminAPI } from '../../services/api';

const SystemHealth = () => {
  const [health, setHealth] = useState(null);
  const [blockchainInfo, setBlockchainInfo] = useState(null);
  const [adminStatus, setAdminStatus] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSystemHealth();
  }, []);

  const fetchSystemHealth = async () => {
    try {
      const [healthRes, blockchainRes, adminRes] = await Promise.all([
        systemAPI.getSystemHealth(),
        blockchainAPI.getNetworkInfo(),
        adminAPI.verifyAdminIdentity()
      ]);

      setHealth(healthRes.data);
      setBlockchainInfo(blockchainRes.data);
      setAdminStatus(adminRes.data);
    } catch (err) {
      console.error('Failed to fetch system health:', err);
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
      {/* System Status Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Database Status</h3>
          <div className={`text-2xl font-bold ${
            health?.data?.database === 'HEALTHY' ? 'text-green-600' : 'text-red-600'
          }`}>
            {health?.data?.database || 'UNKNOWN'}
          </div>
          <p className="text-sm text-gray-500 mt-2">
            Total NGOs: {health?.data?.totalNGOs || 0}
          </p>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Blockchain Status</h3>
          <div className={`text-2xl font-bold ${
            health?.data?.blockchain === 'HEALTHY' ? 'text-green-600' : 'text-red-600'
          }`}>
            {health?.data?.blockchain || 'UNKNOWN'}
          </div>
          <p className="text-sm text-gray-500 mt-2">
            Connected to Ethereum
          </p>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Admin Status</h3>
          <div className={`text-2xl font-bold ${
            adminStatus?.data ? 'text-green-600' : 'text-red-600'
          }`}>
            {adminStatus?.data ? 'ACTIVE' : 'INACTIVE'}
          </div>
          <p className="text-sm text-gray-500 mt-2">
            Contract Owner: {adminStatus?.data ? 'Yes' : 'No'}
          </p>
        </div>
      </div>

      {/* Detailed Information */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Blockchain Details */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Blockchain Information</h3>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-600">Network:</span>
              <span className="font-medium">{blockchainInfo?.data?.network || 'Unknown'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Contract Address:</span>
              <span className="font-medium text-xs">{blockchainInfo?.data?.contractAddress}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Wallet Balance:</span>
              <span className="font-medium">
                {health?.data?.systemWalletBalance || 'Unknown'}
              </span>
            </div>
          </div>
        </div>

        {/* System Statistics */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">System Statistics</h3>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-600">Total NGOs:</span>
              <span className="font-medium">{health?.data?.totalNGOs || 0}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Total Requests:</span>
              <span className="font-medium">{health?.data?.totalRequests || 0}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Last Updated:</span>
              <span className="font-medium text-sm">
                {health?.data?.timestamp ? new Date(health.data.timestamp).toLocaleString() : 'Unknown'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
        <div className="flex space-x-4">
          <button
            onClick={fetchSystemHealth}
            className="bg-primary-500 text-white px-4 py-2 rounded-md hover:bg-primary-600"
          >
            Refresh Status
          </button>
          <button
            onClick={() => window.open('http://localhost:7545', '_blank')}
            className="bg-gray-500 text-white px-4 py-2 rounded-md hover:bg-gray-600"
          >
            Open Ganache
          </button>
        </div>
      </div>
    </div>
  );
};

export default SystemHealth;