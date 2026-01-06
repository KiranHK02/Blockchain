import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authAPI } from '../../services/api';

const RegisterNGO = () => {
  const [formData, setFormData] = useState({
    governmentId: '',
    name: '',
    email: '',
    description: '',
    walletAddress: '',
    password: '',
    confirmPassword: '',
    role: 'NGO'
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const navigate = useNavigate();

  // Generic form change handler
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

// In RegisterNGO.js - Add strict wallet validation
const handleSubmit = async (e) => {
  e.preventDefault();
  setLoading(true);
  setError('');

  // STRICT Wallet validation
  if (!formData.walletAddress.startsWith('0x') || formData.walletAddress.length !== 42) {
    setError('Please enter a valid Ethereum wallet address (must start with 0x and be 42 characters long)');
    setLoading(false);
    return;
  }

  if (formData.password !== formData.confirmPassword) {
    setError('Passwords do not match');
    setLoading(false);
    return;
  }

  try {
    console.log('📝 Registering NGO with wallet:', formData.walletAddress);
    const response = await authAPI.registerNGO(formData);
    
    if (response.data.success) {
      setSuccess('NGO registration successful! You can now login.');
      setTimeout(() => {
        navigate('/login');
      }, 2000);
    } else {
      setError(response.data.message || 'Registration failed');
    }
  } catch (err) {
    setError(err.response?.data?.message || 'Registration failed. Please try again.');
  } finally {
    setLoading(false);
  }
};

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            Register NGO Account
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Your NGO must be physically verified by admin first
          </p>
        </div>

        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-md">
              {error}
            </div>
          )}

          {success && (
            <div className="bg-green-50 border border-green-200 text-green-600 px-4 py-3 rounded-md">
              {success}
            </div>
          )}

          <div>
            <label htmlFor="governmentId" className="block text-sm font-medium text-gray-700">
              Government Registration ID
            </label>
            <input
              id="governmentId"
              name="governmentId"
              type="text"
              required
              value={formData.governmentId}
              onChange={handleChange}
              className="mt-1 appearance-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
              placeholder="Enter government registration ID"
            />
            <p className="text-xs text-gray-500 mt-1">
              This must match the ID used during physical verification
            </p>
          </div>

          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700">
              NGO Name
            </label>
            <input
              id="name"
              name="name"
              type="text"
              required
              value={formData.name}
              onChange={handleChange}
              className="mt-1 appearance-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
              placeholder="Enter NGO name"
            />
          </div>

          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700">
              Email Address
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              value={formData.email}
              onChange={handleChange}
              className="mt-1 appearance-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
              placeholder="Enter organization email"
            />
          </div>

          <div>
            <label htmlFor="description" className="block text-sm font-medium text-gray-700">
              Description
            </label>
            <textarea
              id="description"
              name="description"
              rows={3}
              value={formData.description}
              onChange={handleChange}
              className="mt-1 appearance-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
              placeholder="Brief description of your NGO"
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              value={formData.password}
              onChange={handleChange}
              className="mt-1 appearance-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
              placeholder="Enter password"
            />
          </div>

          <div>
            <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700">
              Confirm Password
            </label>
            <input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              required
              value={formData.confirmPassword}
              onChange={handleChange}
              className="mt-1 appearance-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
              placeholder="Confirm password"
            />
          </div>

          <div>
            <label htmlFor="walletAddress" className="block text-sm font-medium text-gray-700">
              Wallet Address *
            </label>
            <input
              id="walletAddress"
              name="walletAddress"
              type="text"
              required
              value={formData.walletAddress}
              onChange={handleChange}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
              placeholder="0x742d35Cc6634C0532925a3b8D..."
            />
            <p className="text-xs text-gray-500 mt-1">
              Your Ethereum wallet address where donations will be sent. Must start with "0x".
            </p>
            {formData.walletAddress && !formData.walletAddress.startsWith('0x') && (
              <p className="text-xs text-red-500 mt-1">
                ❌ Wallet address must start with "0x"
              </p>
            )}
          </div>

          <div>
            <button
              type="submit"
              disabled={loading}
              className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-primary-500 hover:bg-primary-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50"
            >
              {loading ? 'Registering NGO...' : 'Register NGO'}
            </button>
          </div>

          <div className="text-center">
            <p className="text-sm text-gray-600">
              Want to donate?{' '}
              <Link to="/register/donor" className="font-medium text-primary-600 hover:text-primary-500">
                Register as Donor
              </Link>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RegisterNGO;