import React, { useState, useEffect, useCallback } from 'react';

const WalletConnect = () => {
  const [account, setAccount] = useState(null);
  const [balance, setBalance] = useState(null);
  const [network, setNetwork] = useState(null);
  const [loading, setLoading] = useState(false);

  // ✅ Helper: Get readable network name
  const getNetworkName = useCallback((chainId) => {
    const networks = {
      '0x1': 'Ethereum Mainnet',
      '0x3': 'Ropsten Testnet',
      '0x4': 'Rinkeby Testnet',
      '0x5': 'Goerli Testnet',
      '0x2a': 'Kovan Testnet',
      '0x539': 'Localhost (Ganache)',
      '0x7a69': 'Localhost (Hardhat)',
    };
    return networks[chainId] || `Unknown (${chainId})`;
  }, []);

  // ✅ Check and switch to correct network if needed
  const checkNetwork = useCallback(async () => {
    try {
      const chainId = await window.ethereum.request({ method: 'eth_chainId' });
      const GANACHE_CHAIN_IDS = ['0x539', '0x7a69'];

      if (!GANACHE_CHAIN_IDS.includes(chainId)) {
        console.warn('⚠️ Wrong network detected. Attempting to switch to Ganache...');

        await window.ethereum.request({
          method: 'wallet_switchEthereumChain',
          params: [{ chainId: '0x539' }],
        });

        console.log('✅ Switched to Ganache (1337)');
      } else {
        console.log('✅ Correct network detected:', getNetworkName(chainId));
      }
    } catch (error) {
      console.error('❌ Network validation/switch failed:', error);

      // Try to add Ganache network if not available in MetaMask
      if (error.code === 4902) {
        try {
          await window.ethereum.request({
            method: 'wallet_addEthereumChain',
            params: [
              {
                chainId: '0x539',
                chainName: 'Ganache Local Network',
                nativeCurrency: { name: 'Ethereum', symbol: 'ETH', decimals: 18 },
                rpcUrls: ['http://127.0.0.1:7545'],
              },
            ],
          });
        } catch (addError) {
          console.error('Failed to add Ganache network:', addError);
        }
      }
    }
  }, [getNetworkName]);

  // ✅ Connect wallet logic
  const connectWallet = useCallback(async () => {
    if (!window.ethereum) {
      alert('Please install MetaMask to connect your wallet!');
      return;
    }

    try {
      setLoading(true);

      // 1️⃣ Validate correct network before connecting
      await checkNetwork();

      // 2️⃣ Request wallet access
      const accounts = await window.ethereum.request({
        method: 'eth_requestAccounts',
      });

      const walletAddress = accounts[0];
      setAccount(walletAddress);

      // 3️⃣ Fetch balance
      const balanceHex = await window.ethereum.request({
        method: 'eth_getBalance',
        params: [walletAddress, 'latest'],
      });

      const balanceEth = (parseInt(balanceHex, 16) / 1e18).toFixed(4);
      setBalance(balanceEth);

      // 4️⃣ Get current network name
      const chainId = await window.ethereum.request({ method: 'eth_chainId' });
      setNetwork(getNetworkName(chainId));

      // 5️⃣ Setup event listeners (once)
      window.ethereum.on('accountsChanged', (newAccounts) => {
        if (newAccounts.length === 0) {
          setAccount(null);
        } else {
          setAccount(newAccounts[0]);
          window.location.reload();
        }
      });

      window.ethereum.on('chainChanged', (newChainId) => {
        setNetwork(getNetworkName(newChainId));
        window.location.reload();
      });

      console.log('✅ Wallet connected:', walletAddress);
    } catch (error) {
      console.error('❌ Wallet connection failed:', error);
      alert('Failed to connect wallet. Please ensure MetaMask is installed and unlocked.');
    } finally {
      setLoading(false);
    }
  }, [checkNetwork, getNetworkName]);

  // ✅ Auto-connect if already authorized
  useEffect(() => {
    if (window.ethereum) {
      window.ethereum
        .request({ method: 'eth_accounts' })
        .then(async (accounts) => {
          if (accounts.length > 0) {
            await checkNetwork(); // Validate network first
            setAccount(accounts[0]);
            connectWallet(); // Connect silently if already authorized
          }
        })
        .catch((err) => console.error('Error checking wallet connection:', err));
    }
  }, [checkNetwork, connectWallet]);

  return (
    <div className="bg-white rounded-lg shadow-md p-4">
      <h3 className="text-lg font-semibold text-gray-900 mb-3">Wallet Connection</h3>

      {account ? (
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-gray-600">Status:</span>
            <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
              Connected
            </span>
          </div>

          <div className="flex justify-between">
            <span className="text-gray-600">Account:</span>
            <span className="font-medium text-xs">
              {account.slice(0, 6)}...{account.slice(-4)}
            </span>
          </div>

          {balance && (
            <div className="flex justify-between">
              <span className="text-gray-600">Balance:</span>
              <span className="font-medium">{balance} ETH</span>
            </div>
          )}

          {network && (
            <div className="flex justify-between">
              <span className="text-gray-600">Network:</span>
              <span
                className={`font-medium text-xs ${
                  network.includes('Localhost') ? 'text-green-600' : 'text-red-600'
                }`}
              >
                {network}
              </span>
            </div>
          )}

          <div className="pt-2 border-t border-gray-200">
            <button
              onClick={() =>
                window.ethereum.request({
                  method: 'wallet_requestPermissions',
                  params: [{ eth_accounts: {} }],
                })
              }
              className="text-xs text-blue-600 hover:text-blue-500"
            >
              Manage Permissions
            </button>
          </div>
        </div>
      ) : (
        <div className="text-center">
          <button
            onClick={connectWallet}
            disabled={loading}
            className="bg-orange-500 text-white px-4 py-2 rounded-md hover:bg-orange-600 disabled:opacity-50 w-full"
          >
            {loading ? 'Connecting...' : 'Connect MetaMask'}
          </button>
          <p className="text-xs text-gray-500 mt-2">
            Connect your MetaMask wallet for secure blockchain transactions
          </p>
        </div>
      )}
    </div>
  );
};

export default WalletConnect;
