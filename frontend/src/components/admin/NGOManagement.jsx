import React, { useState, useEffect } from 'react';
import { adminAPI } from '../../services/api';
import { useNotification } from '../../contexts/NotificationContext';

const NGOManagement = () => {
  const [ngos, setNgos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [verifying, setVerifying] = useState(null);
  const [registerForm, setRegisterForm] = useState({
    name: '',
    email: '',
    description: '',
    phone: '',
    address: '',
    govtRegNumber: '',
    contactPerson: '',
    stateCode: '',
    verificationOffice: '',
    verifiedByAdmin: '',
    verificationNotes: '',
    walletAddress: ''
  });

  const { addNotification } = useNotification();

  useEffect(() => {
    fetchNGOs();
  }, []);

  const fetchNGOs = async () => {
    try {
      console.log('🔄 Fetching NGOs...');
      const response = await adminAPI.getPhysicalNgos();
      console.log('📊 NGOs response:', response);
      
      if (response.data.success) {
        const ngosData = response.data.data || [];
        
        // Check blockchain status for each NGO
        const ngosWithBlockchainStatus = await Promise.all(
          ngosData.map(async (ngo) => {
            try {
              const statusResponse = await adminAPI.checkNgoVerification(ngo.govtRegNumber);
              return {
                ...ngo,
                blockchainVerified: statusResponse.data.data || false
              };
            } catch (error) {
              console.error(`❌ Error checking blockchain status for ${ngo.govtRegNumber}:`, error);
              return {
                ...ngo,
                blockchainVerified: false
              };
            }
          })
        );
        
        setNgos(ngosWithBlockchainStatus);
        console.log('✅ NGOs loaded with blockchain status:', ngosWithBlockchainStatus);
      } else {
        setError('Failed to load NGOs: ' + response.data.message);
      }
    } catch (err) {
      console.error('❌ Error fetching NGOs:', err);
      setError('Failed to load NGOs: ' + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyNGO = async (ngo) => {
    console.log('🔧 Starting BLOCKCHAIN verification for NGO:', ngo);
    setVerifying(ngo.id);
    try {
      console.log('📡 Calling blockchain verify API with:', {
        govtId: ngo.govtRegNumber,
        walletAddress: ngo.walletAddress
      });
      
      const response = await adminAPI.verifyNgo(ngo.govtRegNumber, ngo.walletAddress);
      console.log('✅ Blockchain Verification API response:', response);
      
      if (response.data.success) {
        addNotification({
          type: 'success',
          title: 'Blockchain Verification Successful!',
          message: `NGO ${ngo.name} has been verified on the blockchain`
        });
        await fetchNGOs(); // Refresh list to get updated blockchain status
      } else {
        const errorMsg = 'Blockchain verification failed: ' + response.data.message;
        setError(errorMsg);
        addNotification({
          type: 'error',
          title: 'Blockchain Verification Failed',
          message: errorMsg
        });
      }
    } catch (err) {
      console.error('❌ Blockchain verification error:', err);
      const errorMsg = 'Blockchain verification failed: ' + (err.response?.data?.message || err.message);
      setError(errorMsg);
      addNotification({
        type: 'error',
        title: 'Blockchain Verification Failed',
        message: errorMsg
      });
    } finally {
      setVerifying(null);
    }
  };

  const handleCheckBlockchainStatus = async (ngo) => {
    try {
      console.log('🔍 Checking blockchain status for:', ngo.govtRegNumber);
      const response = await adminAPI.checkNgoVerification(ngo.govtRegNumber);
      console.log('📊 Blockchain status check response:', response);
      
      if (response.data.success) {
        const isVerified = response.data.data;
        addNotification({
          type: isVerified ? 'success' : 'warning',
          title: isVerified ? '✅ Verified on Blockchain' : '❌ Not Verified on Blockchain',
          message: `NGO ${ngo.name} is ${isVerified ? '' : 'NOT '}verified on the blockchain`
        });
        
        // Update local state
        setNgos(prevNgos => 
          prevNgos.map(n => 
            n.id === ngo.id ? { ...n, blockchainVerified: isVerified } : n
          )
        );
      }
    } catch (err) {
      console.error('❌ Status check error:', err);
      addNotification({
        type: 'error',
        title: 'Status Check Failed',
        message: 'Could not check blockchain status: ' + (err.response?.data?.message || err.message)
      });
    }
  };

  const handleRegisterNGO = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    // Wallet validation
    if (registerForm.walletAddress && !registerForm.walletAddress.startsWith('0x')) {
      setError('Wallet address must start with "0x"');
      setLoading(false);
      return;
    }

    try {
      console.log('📝 Registering NGO:', registerForm);
      const response = await adminAPI.registerNgoOffline(registerForm);
      console.log('✅ Registration response:', response);
      
      if (response.data.success) {
        setRegisterForm({
          name: '', email: '', description: '', phone: '', address: '',
          govtRegNumber: '', contactPerson: '', stateCode: '', 
          verificationOffice: '', verifiedByAdmin: '', verificationNotes: '', walletAddress: ''
        });
        await fetchNGOs();
        addNotification({
          type: 'success',
          title: 'NGO Registered',
          message: 'NGO registered in database! Now verify it on blockchain.'
        });
      }
    } catch (err) {
      console.error('❌ Registration error:', err);
      const errorMsg = 'Registration failed: ' + (err.response?.data?.message || err.message);
      setError(errorMsg);
      addNotification({
        type: 'error',
        title: 'Registration Failed',
        message: errorMsg
      });
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500"></div>
        <span className="ml-2 text-gray-600">Loading NGOs...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Debug Info */}
      <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
        <h3 className="text-sm font-medium text-blue-800 mb-2">NGO Verification Status</h3>
        <div className="grid grid-cols-3 gap-4 text-xs text-blue-700">
          <div>Total: {ngos.length}</div>
          <div>DB Verified: {ngos.filter(n => n.verified).length}</div>
          <div>Blockchain Verified: {ngos.filter(n => n.blockchainVerified).length}</div>
        </div>
      </div>

      {/* Register New NGO Form */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Register New NGO (Offline)</h2>
        
        <form onSubmit={handleRegisterNGO} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">NGO Name *</label>
            <input
              type="text"
              required
              value={registerForm.name}
              onChange={(e) => setRegisterForm({...registerForm, name: e.target.value})}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Government Reg Number *</label>
            <input
              type="text"
              required
              value={registerForm.govtRegNumber}
              onChange={(e) => setRegisterForm({...registerForm, govtRegNumber: e.target.value})}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Email *</label>
            <input
              type="email"
              required
              value={registerForm.email}
              onChange={(e) => setRegisterForm({...registerForm, email: e.target.value})}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Wallet Address *</label>
            <input
              type="text"
              required
              value={registerForm.walletAddress}
              onChange={(e) => setRegisterForm({...registerForm, walletAddress: e.target.value})}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
              placeholder="0x..."
            />
            {registerForm.walletAddress && !registerForm.walletAddress.startsWith('0x') && (
              <p className="text-xs text-red-500 mt-1">
                ❌ Wallet address must start with "0x"
              </p>
            )}
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700">Description</label>
            <textarea
              rows={3}
              value={registerForm.description}
              onChange={(e) => setRegisterForm({...registerForm, description: e.target.value})}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
            />
          </div>

          <div className="md:col-span-2">
            <button
              type="submit"
              disabled={loading}
              className="bg-primary-500 text-white px-4 py-2 rounded-md hover:bg-primary-600 focus:outline-none focus:ring-2 focus:ring-primary-500 disabled:opacity-50"
            >
              {loading ? 'Registering...' : 'Register NGO in Database'}
            </button>
          </div>
        </form>
      </div>

      {/* NGO List */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold text-gray-900">NGO Management</h2>
          <button
            onClick={fetchNGOs}
            className="bg-gray-500 text-white px-3 py-1 rounded text-sm hover:bg-gray-600"
          >
            Refresh All
          </button>
        </div>
        
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-md mb-4">
            {error}
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  NGO Details
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Verification Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Blockchain Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {ngos.map((ngo) => (
                <tr key={ngo.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div>
                      <div className="text-sm font-medium text-gray-900">{ngo.name}</div>
                      <div className="text-sm text-gray-500">ID: {ngo.govtRegNumber}</div>
                      <div className="text-sm text-gray-500">Wallet: {ngo.walletAddress}</div>
                      {ngo.blockchainNgoId && (
                        <div className="text-sm text-green-600">Blockchain ID: {ngo.blockchainNgoId}</div>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="space-y-1">
                      {/* Database Verification Status */}
                      <div>
                        {ngo.verified ? (
                          <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                            ✅ Database Verified
                          </span>
                        ) : (
                          <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-yellow-100 text-yellow-800">
                            ⏳ DB Verification Pending
                          </span>
                        )}
                      </div>
                      
                      {/* Blockchain Verification Status */}
                      <div>
                        {ngo.blockchainVerified ? (
                          <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                            ✅ Blockchain Verified
                          </span>
                        ) : (
                          <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-100 text-red-800">
                            ❌ Not on Blockchain
                          </span>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm font-medium space-x-2">
                    {/* VERIFY ON BLOCKCHAIN BUTTON - Show for NGOs that are NOT blockchain verified */}
                    {!ngo.blockchainVerified && (
                      <button
                        onClick={() => handleVerifyNGO(ngo)}
                        disabled={verifying === ngo.id}
                        className="bg-green-600 text-white px-3 py-2 rounded hover:bg-green-700 disabled:opacity-50 text-sm font-medium"
                      >
                        {verifying === ngo.id ? '🔄 Verifying on Blockchain...' : '⛓️ Verify on Blockchain'}
                      </button>
                    )}
                    
                    {/* CHECK BLOCKCHAIN STATUS BUTTON - Show for all NGOs */}
                    <button
                      onClick={() => handleCheckBlockchainStatus(ngo)}
                      className="bg-blue-600 text-white px-3 py-2 rounded hover:bg-blue-700 text-sm font-medium"
                    >
                      🔍 Check Blockchain Status
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {ngos.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            <div className="text-4xl mb-4">🏢</div>
            <h3 className="text-lg font-medium mb-2">No NGOs Registered Yet</h3>
            <p>Register an NGO using the form above to get started.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default NGOManagement;