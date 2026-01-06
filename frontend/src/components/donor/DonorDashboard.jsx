import React, { useState } from 'react';
import DonorProfile from './DonorProfile';
import DonationHistory from './DonationHistory';
import DonorAnalytics from './RealDonorAnalytics'; // ✅ New Analytics tab component
import DonorDonationHistory from './DonorDonationHistory'; // ✅ New Detailed Donation History tab

const DonorDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');

  // 🔹 All dashboard tabs
  const tabs = [
    { id: 'overview', name: 'Overview', component: <DonationHistory /> },
    { id: 'profile', name: 'My Profile', component: <DonorProfile /> },
    { id: 'analytics', name: 'Analytics & Impact', component: <DonorAnalytics /> },
    { id: 'history', name: 'Donation History', component: <DonorDonationHistory /> },
  ];

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Donor Dashboard</h1>
          <p className="text-gray-600">Track your impact and donation journey</p>
        </div>

        {/* Tab Navigation */}
        <div className="border-b border-gray-200 mb-6">
          <nav className="-mb-px flex space-x-8">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`whitespace-nowrap py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab.id
                    ? 'border-primary-500 text-primary-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                {tab.name}
              </button>
            ))}
          </nav>
        </div>

        {/* Tab Content */}
        <div>
          {tabs.find(tab => tab.id === activeTab)?.component}
        </div>
      </div>
    </div>
  );
};

export default DonorDashboard; 
