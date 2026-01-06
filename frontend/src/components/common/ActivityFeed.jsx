import React from 'react';
import useWebSocket from '../../hooks/useWebSocket';

const ActivityFeed = () => {
  const { messages } = useWebSocket('ws://localhost:8080'); // Mock URL

  const getActivityIcon = (type) => {
    switch (type) {
      case 'donation':
        return '💰';
      case 'campaign':
        return '📢';
      case 'verification':
        return '✅';
      default:
        return '🔔';
    }
  };

  const getActivityMessage = (message) => {
    switch (message.type) {
      case 'donation':
        return `${message.data.donor} donated ${message.data.amount} ETH to ${message.data.campaign}`;
      case 'campaign':
        return `New campaign created: ${message.data.title}`;
      case 'verification':
        return `NGO ${message.data.name} was verified on blockchain`;
      default:
        return message.data?.message || 'New activity';
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Live Activity Feed</h3>
      
      <div className="space-y-3 max-h-96 overflow-y-auto">
        {messages.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <div className="text-4xl mb-2">📊</div>
            <p>Waiting for activity...</p>
            <p className="text-sm">Live updates will appear here</p>
          </div>
        ) : (
          messages.map((message, index) => (
            <div key={message.data?.id || index} className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
              <div className="text-xl">{getActivityIcon(message.type)}</div>
              <div className="flex-1">
                <p className="text-sm text-gray-900">{getActivityMessage(message)}</p>
                <p className="text-xs text-gray-500 mt-1">
                  {message.data?.timestamp ? new Date(message.data.timestamp).toLocaleTimeString() : 'Just now'}
                </p>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Mock controls for demonstration */}
      <div className="mt-4 p-3 bg-blue-50 rounded-lg">
        <p className="text-sm text-blue-700">
          💡 <strong>Demo:</strong> This feed simulates real-time updates. In production, 
          it would connect to a WebSocket server for live activity.
        </p>
      </div>
    </div>
  );
};

export default ActivityFeed;