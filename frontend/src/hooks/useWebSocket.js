import { useEffect, useRef, useState } from 'react';

const useWebSocket = (url) => {
  const [messages, setMessages] = useState([]);
  const [isConnected, setIsConnected] = useState(false);
  const ws = useRef(null);

  useEffect(() => {
    // In a real app, you'd connect to a WebSocket server
    // For now, we'll simulate real-time updates with setInterval
    const interval = setInterval(() => {
      // Simulate receiving updates
      const mockUpdate = {
        type: 'donation',
        data: {
          id: Date.now(),
          amount: (Math.random() * 0.1).toFixed(3),
          campaign: 'Emergency Relief Fund',
          donor: 'Anonymous Donor',
          timestamp: new Date()
        }
      };
      setMessages(prev => [mockUpdate, ...prev.slice(0, 9)]); // Keep last 10 messages
    }, 10000); // Every 10 seconds

    return () => clearInterval(interval);
  }, [url]);

  const sendMessage = (message) => {
    if (ws.current && ws.current.readyState === WebSocket.OPEN) {
      ws.current.send(JSON.stringify(message));
    }
  };

  return { messages, isConnected, sendMessage };
};

export default useWebSocket;