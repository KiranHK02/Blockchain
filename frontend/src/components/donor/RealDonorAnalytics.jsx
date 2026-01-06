import React, { useState, useEffect } from 'react';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import { donationAPI } from '../../services/api';
import '../../utils/chartConfig'; // ADD THIS IMPORT

const DonorAnalytics = () => {
  const [analytics, setAnalytics] = useState({
    donationHistory: [],
    categoryBreakdown: [],
    impactMetrics: {}
  });
  const [timeframe, setTimeframe] = useState('6m');

  useEffect(() => {
    fetchDonorAnalytics();
  }, [timeframe]);

  const fetchDonorAnalytics = async () => {
    try {
      // Mock data - replace with real API calls
      const mockData = {
        donationHistory: [
          { month: 'Jan', amount: 0.5 },
          { month: 'Feb', amount: 1.2 },
          { month: 'Mar', amount: 0.8 },
          { month: 'Apr', amount: 1.5 },
          { month: 'May', amount: 2.1 },
          { month: 'Jun', amount: 1.8 }
        ],
        categoryBreakdown: [
          { category: 'Education', amount: 3.2, count: 4 },
          { category: 'Healthcare', amount: 2.1, count: 3 },
          { category: 'Environment', amount: 1.5, count: 2 },
          { category: 'Emergency', amount: 0.8, count: 1 }
        ],
        impactMetrics: {
          totalDonated: 7.6,
          ngosSupported: 10,
          campaignsFunded: 15,
          avgDonation: 0.51,
          lastDonation: '2024-06-15',
          favoriteCategory: 'Education'
        }
      };
      setAnalytics(mockData);
    } catch (error) {
      console.error('Error fetching analytics:', error);
    }
  };

  const donationTrendsData = {
    labels: analytics.donationHistory.map(d => d.month),
    datasets: [
      {
        label: 'Donations (ETH)',
        data: analytics.donationHistory.map(d => d.amount),
        borderColor: 'rgb(59, 130, 246)',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        tension: 0.4,
        fill: true
      }
    ]
  };

  const categoryBreakdownData = {
    labels: analytics.categoryBreakdown.map(c => c.category),
    datasets: [
      {
        data: analytics.categoryBreakdown.map(c => c.amount),
        backgroundColor: [
          '#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'
        ],
        borderWidth: 2,
        borderColor: '#fff'
      }
    ]
  };

  const donationFrequencyData = {
    labels: ['Small (<0.1 ETH)', 'Medium (0.1-0.5 ETH)', 'Large (>0.5 ETH)'],
    datasets: [
      {
        label: 'Number of Donations',
        data: [8, 12, 5],
        backgroundColor: 'rgba(139, 92, 246, 0.8)'
      }
    ]
  };

  // FIXED: Updated chart options for Chart.js v3
  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'bottom'
      }
    },
    scales: {
      x: {
        type: 'category',
      }
    }
  };

  const dualAxisOptions = {
    ...chartOptions,
    scales: {
      x: {
        type: 'category',
      },
      y: {
        type: 'linear',
        display: true,
        position: 'left'
      },
      y1: {
        type: 'linear',
        display: true,
        position: 'right',
        grid: {
          drawOnChartArea: false
        }
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Timeframe Selector */}
      <div className="bg-white rounded-lg shadow-md p-4">
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-semibold text-gray-900">Your Donation Analytics</h2>
          <select
            value={timeframe}
            onChange={(e) => setTimeframe(e.target.value)}
            className="border border-gray-300 rounded-md px-3 py-2 text-sm"
          >
            <option value="3m">Last 3 Months</option>
            <option value="6m">Last 6 Months</option>
            <option value="1y">Last Year</option>
            <option value="all">All Time</option>
          </select>
        </div>
      </div>

      {/* Impact Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow-md p-6 text-center">
          <div className="text-2xl font-bold text-primary-600">{analytics.impactMetrics.totalDonated} ETH</div>
          <div className="text-gray-600">Total Donated</div>
        </div>
        <div className="bg-white rounded-lg shadow-md p-6 text-center">
          <div className="text-2xl font-bold text-green-600">{analytics.impactMetrics.ngosSupported}</div>
          <div className="text-gray-600">NGOs Supported</div>
        </div>
        <div className="bg-white rounded-lg shadow-md p-6 text-center">
          <div className="text-2xl font-bold text-blue-600">{analytics.impactMetrics.campaignsFunded}</div>
          <div className="text-gray-600">Campaigns Funded</div>
        </div>
        <div className="bg-white rounded-lg shadow-md p-6 text-center">
          <div className="text-2xl font-bold text-purple-600">{analytics.impactMetrics.avgDonation} ETH</div>
          <div className="text-gray-600">Avg Donation</div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Donation Trends */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Donation Trends</h3>
          <Line data={donationTrendsData} options={chartOptions} />
        </div>

        {/* Category Breakdown */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Category Breakdown</h3>
          <div className="h-64">
            <Doughnut data={categoryBreakdownData} options={chartOptions} />
          </div>
        </div>

        {/* Donation Frequency */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Donation Size Distribution</h3>
          <Bar data={donationFrequencyData} options={chartOptions} />
        </div>

        {/* Impact Summary */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Your Impact Summary</h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
              <span className="text-green-800">Favorite Category:</span>
              <span className="font-semibold">{analytics.impactMetrics.favoriteCategory}</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
              <span className="text-blue-800">Last Donation:</span>
              <span className="font-semibold">
                {new Date(analytics.impactMetrics.lastDonation).toLocaleDateString()}
              </span>
            </div>
            <div className="flex justify-between items-center p-3 bg-purple-50 rounded-lg">
              <span className="text-purple-800">Donation Streak:</span>
              <span className="font-semibold">3 months active</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-yellow-50 rounded-lg">
              <span className="text-yellow-800">Impact Level:</span>
              <span className="font-semibold">Hero Donor 🦸</span>
            </div>
          </div>
        </div>
      </div>

      {/* Recommendations */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Personalized Recommendations</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 border border-gray-200 rounded-lg">
            <h4 className="font-semibold text-gray-900 mb-2">Similar to Your Interests</h4>
            <p className="text-gray-600 text-sm mb-2">Education-focused NGOs you might like</p>
            <button className="text-primary-600 text-sm font-medium">Explore →</button>
          </div>
          <div className="p-4 border border-gray-200 rounded-lg">
            <h4 className="font-semibold text-gray-900 mb-2">Matching Your Donation Pattern</h4>
            <p className="text-gray-600 text-sm mb-2">Campaigns ending soon that need help</p>
            <button className="text-primary-600 text-sm font-medium">View Campaigns →</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DonorAnalytics;