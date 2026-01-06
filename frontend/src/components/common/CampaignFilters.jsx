import React, { useState } from 'react';

const CampaignFilters = ({ onFilterChange, campaigns = [] }) => {
  const [filters, setFilters] = useState({
    category: '',
    status: '',
    sortBy: 'newest',
    minAmount: '',
    maxAmount: ''
  });

  const categories = [...new Set(campaigns.map(c => c.category).filter(Boolean))];
  const statuses = ['ACTIVE', 'COMPLETED', 'EXPIRED'];

  const handleFilterChange = (newFilters) => {
    const updatedFilters = { ...filters, ...newFilters };
    setFilters(updatedFilters);
    if (onFilterChange) {
      onFilterChange(updatedFilters);
    }
  };

  const clearFilters = () => {
    const clearedFilters = {
      category: '',
      status: '',
      sortBy: 'newest',
      minAmount: '',
      maxAmount: ''
    };
    setFilters(clearedFilters);
    if (onFilterChange) {
      onFilterChange(clearedFilters);
    }
  };

  const hasActiveFilters = Object.values(filters).some(value => value !== '' && value !== 'newest');

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold text-gray-900">Filter Campaigns</h3>
        {hasActiveFilters && (
          <button
            onClick={clearFilters}
            className="text-sm text-primary-600 hover:text-primary-500 font-medium"
          >
            Clear All
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Category Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Category
          </label>
          <select
            value={filters.category}
            onChange={(e) => handleFilterChange({ category: e.target.value })}
            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-primary-500"
          >
            <option value="">All Categories</option>
            {categories.map(category => (
              <option key={category} value={category}>{category}</option>
            ))}
          </select>
        </div>

        {/* Status Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Status
          </label>
          <select
            value={filters.status}
            onChange={(e) => handleFilterChange({ status: e.target.value })}
            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-primary-500"
          >
            <option value="">All Status</option>
            {statuses.map(status => (
              <option key={status} value={status}>
                {status.charAt(0) + status.slice(1).toLowerCase()}
              </option>
            ))}
          </select>
        </div>

        {/* Amount Range */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Min Amount (ETH)
          </label>
          <input
            type="number"
            step="0.001"
            min="0"
            value={filters.minAmount}
            onChange={(e) => handleFilterChange({ minAmount: e.target.value })}
            placeholder="0.001"
            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-primary-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Max Amount (ETH)
          </label>
          <input
            type="number"
            step="0.001"
            min="0"
            value={filters.maxAmount}
            onChange={(e) => handleFilterChange({ maxAmount: e.target.value })}
            placeholder="100"
            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-1 focus:ring-primary-500"
          />
        </div>
      </div>

      {/* Sort Options */}
      <div className="mt-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Sort By
        </label>
        <div className="flex space-x-4">
          {[
            { value: 'newest', label: 'Newest First' },
            { value: 'oldest', label: 'Oldest First' },
            { value: 'most_funded', label: 'Most Funded' },
            { value: 'least_funded', label: 'Least Funded' },
            { value: 'ending_soon', label: 'Ending Soon' }
          ].map(option => (
            <button
              key={option.value}
              onClick={() => handleFilterChange({ sortBy: option.value })}
              className={`px-3 py-2 rounded-md text-sm font-medium ${
                filters.sortBy === option.value
                  ? 'bg-primary-500 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {/* Active Filters Display */}
      {hasActiveFilters && (
        <div className="mt-4 flex flex-wrap gap-2">
          {Object.entries(filters).map(([key, value]) => {
            if (!value || value === 'newest') return null;
            
            let displayValue = value;
            if (key === 'sortBy') {
              displayValue = {
                newest: 'Newest',
                oldest: 'Oldest',
                most_funded: 'Most Funded',
                least_funded: 'Least Funded',
                ending_soon: 'Ending Soon'
              }[value];
            }

            return (
              <span
                key={key}
                className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-primary-100 text-primary-800"
              >
                {key}: {displayValue}
                <button
                  onClick={() => handleFilterChange({ [key]: '' })}
                  className="ml-2 hover:text-primary-600"
                >
                  ×
                </button>
              </span>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default CampaignFilters;