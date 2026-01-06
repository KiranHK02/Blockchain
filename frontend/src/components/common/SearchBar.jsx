import React, { useState, useEffect } from 'react';
import { donationAPI, ngoAPI } from '../../services/api';

const SearchBar = ({ onSearchResults, placeholder = "Search campaigns, NGOs..." }) => {
  const [query, setQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  useEffect(() => {
    if (query.length > 2) {
      fetchSuggestions();
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }
  }, [query]);

  const fetchSuggestions = async () => {
    setIsSearching(true);
    try {
      // Search campaigns
      const campaignsResponse = await donationAPI.getActiveRequests();
      const campaigns = campaignsResponse.data.data || [];
      
      // Search NGOs (you might need to implement this endpoint)
      // const ngosResponse = await ngoAPI.searchNGOs(query);
      // const ngos = ngosResponse.data.data || [];

      const filteredCampaigns = campaigns.filter(campaign =>
        campaign.title.toLowerCase().includes(query.toLowerCase()) ||
        campaign.description.toLowerCase().includes(query.toLowerCase()) ||
        campaign.ngo?.name.toLowerCase().includes(query.toLowerCase())
      );

      setSuggestions(filteredCampaigns.slice(0, 5));
      setShowSuggestions(true);
    } catch (error) {
      console.error('Search error:', error);
    } finally {
      setIsSearching(false);
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (query.trim()) {
      setIsSearching(true);
      try {
        const response = await donationAPI.getActiveRequests();
        const allCampaigns = response.data.data || [];
        
        const results = allCampaigns.filter(campaign =>
          campaign.title.toLowerCase().includes(query.toLowerCase()) ||
          campaign.description.toLowerCase().includes(query.toLowerCase()) ||
          campaign.ngo?.name.toLowerCase().includes(query.toLowerCase())
        );

        if (onSearchResults) {
          onSearchResults(results);
        }
      } catch (error) {
        console.error('Search error:', error);
      } finally {
        setIsSearching(false);
        setShowSuggestions(false);
      }
    }
  };

  const handleSuggestionClick = (suggestion) => {
    setQuery(suggestion.title);
    if (onSearchResults) {
      onSearchResults([suggestion]);
    }
    setShowSuggestions(false);
  };

  return (
    <div className="relative w-full max-w-2xl">
      <form onSubmit={handleSearch} className="relative">
        <div className="relative">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={placeholder}
            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          />
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <svg className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <button
            type="submit"
            disabled={isSearching}
            className="absolute inset-y-0 right-0 pr-3 flex items-center"
          >
            {isSearching ? (
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-primary-500"></div>
            ) : (
              <svg className="h-5 w-5 text-gray-400 hover:text-primary-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            )}
          </button>
        </div>
      </form>

      {/* Search Suggestions */}
      {showSuggestions && suggestions.length > 0 && (
        <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg">
          {suggestions.map((suggestion) => (
            <div
              key={suggestion.id}
              onClick={() => handleSuggestionClick(suggestion)}
              className="px-4 py-3 hover:bg-gray-50 cursor-pointer border-b border-gray-100 last:border-b-0"
            >
              <div className="font-medium text-gray-900">{suggestion.title}</div>
              <div className="text-sm text-gray-600 truncate">{suggestion.description}</div>
              <div className="text-xs text-gray-500 mt-1">
                by {suggestion.ngo?.name}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Search Tips */}
      {query.length > 0 && query.length <= 2 && (
        <div className="absolute z-10 w-full mt-1 bg-yellow-50 border border-yellow-200 rounded-lg p-3">
          <p className="text-sm text-yellow-700">
            Type at least 3 characters to see suggestions
          </p>
        </div>
      )}
    </div>
  );
};

export default SearchBar;