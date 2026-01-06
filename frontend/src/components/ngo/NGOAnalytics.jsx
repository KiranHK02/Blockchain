import React, { useState, useEffect } from 'react';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import { donationAPI } from '../../services/api';
import '../../utils/chartConfig'; // ADD THIS IMPORT

const NGOAnalytics = () => {
  const [analytics, setAnalytics] = useState({
    donationTrends: [],
    campaignPerformance: [],
    donorDemographics: {}
  });
  const [timeframe, setTimeframe] = useState('6m');

  useEffect(() => {
    fetchNGOAnalytics();
  }, [timeframe]);

  const fetchNGOAnalytics = async () => {
    try {
      // Mock data - replace with real API calls
      const mockData = {
        donationTrends: [
          { month: 'Jan', amount: 2.5, donors: 8 },
          { month: 'Feb', amount: 3.2, donors: 12 },
          { month: 'Mar', amount: 4.1, donors: 15 },
          { month: 'Apr', amount: 5.6, donors: 18 },
          { month: 'May', amount: 6.8, donors: 22 },
          { month: 'Jun', amount: 8.2, donors: 25 }
        ],
        campaignPerformance: [
          { campaign: 'Education Fund', goal: 10, raised: 8.2, completion: 82 },
          { campaign: 'Healthcare', goal: 5, raised: 4.5, completion: 90 },
          { campaign: 'Emergency Relief', goal: 15, raised: 12.1, completion: 81 },
          { campaign: 'Environment', goal: 8, raised: 6.3, completion: 79 }
        ],
        donorDemographics: {
          totalDonors: 45,
          repeatDonors: 18,
          avgDonation: 0.32,
          topDonor: { name: 'Anonymous', amount: 2.5 }
        }
      };
      setAnalytics(mockData);
    } catch (error) {
      console.error('Error fetching NGO analytics:', error);
    }
  };

  const donationTrendsData = {
    labels: analytics.donationTrends.map(d => d.month),
    datasets: [
      {
        label: 'Donations (ETH)',
        data: analytics.donationTrends.map(d => d.amount),
        borderColor: 'rgb(59, 130, 246)',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        yAxisID: 'y',
        tension: 0.4
      },
      {
        label: 'Number of Donors',
        data: analytics.donationTrends.map(d => d.donors),
        borderColor: 'rgb(16, 185, 129)',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        yAxisID: 'y1',
        tension: 0.4
      }
    ]
  };

  const campaignPerformanceData = {
    labels: analytics.campaignPerformance.map(c => c.campaign),
    datasets: [
      {
        label: 'Goal (ETH)',
        data: analytics.campaignPerformance.map(c => c.goal),
        backgroundColor: 'rgba(156, 163, 175, 0.8)'
      },
      {
        label: 'Raised (ETH)',
        data: analytics.campaignPerformance.map(c => c.raised),
        backgroundColor: 'rgba(59, 130, 246, 0.8)'
      }
    ]
  };

  const completionRateData = {
    labels: analytics.campaignPerformance.map(c => c.campaign),
    datasets: [
      {
        label: 'Completion Rate (%)',
        data: analytics.campaignPerformance.map(c => c.completion),
        backgroundColor: [
          '#3B82F6', '#10B981', '#F59E0B', '#EF4444'
        ],
        borderWidth: 2,
        borderColor: '#fff'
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
        position: 'left',
        title: {
          display: true,
          text: 'ETH'
        }
      },
      y1: {
        type: 'linear',
        display: true,
        position: 'right',
        title: {
          display: true,
          text: 'Donors'
        },
        grid: {
          drawOnChartArea: false
        }
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-md p-4">
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-semibold text-gray-900">NGO Performance Analytics</h2>
          <select
            value={timeframe}
            onChange={(e) => setTimeframe(e.target.value)}
            className="border border-gray-300 rounded-md px-3 py-2 text-sm"
          >
            <option value="3m">Last 3 Months</option>
            <option value="6m">Last 6 Months</option>
            <option value="1y">Last Year</option>
          </select>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow-md p-6 text-center">
          <div className="text-2xl font-bold text-primary-600">
            {analytics.donationTrends.reduce((sum, d) => sum + d.amount, 0).toFixed(1)} ETH
          </div>
          <div className="text-gray-600">Total Raised</div>
        </div>
        <div className="bg-white rounded-lg shadow-md p-6 text-center">
          <div className="text-2xl font-bold text-green-600">
            {analytics.donorDemographics.totalDonors}
          </div>
          <div className="text-gray-600">Total Donors</div>
        </div>
        <div className="bg-white rounded-lg shadow-md p-6 text-center">
          <div className="text-2xl font-bold text-blue-600">
            {analytics.donorDemographics.repeatDonors}
          </div>
          <div className="text-gray-600">Repeat Donors</div>
        </div>
        <div className="bg-white rounded-lg shadow-md p-6 text-center">
          <div className="text-2xl font-bold text-purple-600">
            {analytics.donorDemographics.avgDonation} ETH
          </div>
          <div className="text-gray-600">Avg Donation</div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Donation Trends */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Donation Trends</h3>
          <Line data={donationTrendsData} options={dualAxisOptions} />
        </div>

        {/* Campaign Performance */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Campaign Performance</h3>
          <Bar data={campaignPerformanceData} options={chartOptions} />
        </div>

        {/* Completion Rates */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Campaign Completion Rates</h3>
          <div className="h-64">
            <Doughnut data={completionRateData} options={chartOptions} />
          </div>
        </div>

        {/* Donor Insights */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Donor Insights</h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
              <span className="text-green-800">Repeat Donation Rate:</span>
              <span className="font-semibold">
                {((analytics.donorDemographics.repeatDonors / analytics.donorDemographics.totalDonors) * 100).toFixed(1)}%
              </span>
            </div>
            <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
              <span className="text-blue-800">Top Donor:</span>
              <span className="font-semibold">
                {analytics.donorDemographics.topDonor.name} ({analytics.donorDemographics.topDonor.amount} ETH)
              </span>
            </div>
            <div className="flex justify-between items-center p-3 bg-purple-50 rounded-lg">
              <span className="text-purple-800">Donor Retention:</span>
              <span className="font-semibold">Excellent 👍</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-yellow-50 rounded-lg">
              <span className="text-yellow-800">Growth Rate:</span>
              <span className="font-semibold">+24% this period</span>
            </div>
          </div>
        </div>
      </div>

      {/* Actionable Insights */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Actionable Insights</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="p-4 border border-green-200 rounded-lg bg-green-50">
            <h4 className="font-semibold text-green-900 mb-2">💡 High Performance</h4>
            <p className="text-green-700 text-sm">Your healthcare campaigns perform 20% better than average</p>
          </div>
          <div className="p-4 border border-blue-200 rounded-lg bg-blue-50">
            <h4 className="font-semibold text-blue-900 mb-2">🚀 Growth Opportunity</h4>
            <p className="text-blue-700 text-sm">Consider creating more education-focused campaigns</p>
          </div>
          <div className="p-4 border border-purple-200 rounded-lg bg-purple-50">
            <h4 className="font-semibold text-purple-900 mb-2">📈 Engagement Tip</h4>
            <p className="text-purple-700 text-sm">Send thank you messages to increase repeat donations</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NGOAnalytics;