import { useEffect, useRef, useState } from 'react';
import { queryClient } from '@/lib/queryClient';

export function useWebSocket() {
  const wsRef = useRef<WebSocket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout>();

  useEffect(() => {
    const connect = () => {
      const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
      const wsUrl = `${protocol}//${window.location.host}/ws`;
      
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        setIsConnected(true);
        console.log('WebSocket connected');
      };

      ws.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data);
          
          switch (message.type) {
            case 'initial_data':
              queryClient.setQueryData(['/api/requests'], message.requests);
              queryClient.setQueryData(['/api/admin/status'], message.sessions);
              break;
              
            case 'new_request':
              queryClient.invalidateQueries({ queryKey: ['/api/requests'] });
              if ('Notification' in window && Notification.permission === 'granted') {
                new Notification('New Service Request', {
                  body: `${message.data.clientName} submitted a new request`,
                  icon: '/favicon.png',
                  tag: `request-${message.data.id}`,
                });
              }
              break;
              
            case 'request_updated':
              queryClient.invalidateQueries({ queryKey: ['/api/requests'] });
              if ('Notification' in window && Notification.permission === 'granted') {
                new Notification('Request Updated', {
                  body: `Your request has been ${message.data.status}`,
                  icon: '/favicon.png',
                  tag: `request-${message.data.id}`,
                });
              }
              break;
              
            case 'admin_status':
              queryClient.setQueryData(['/api/admin/status'], message.data);
              break;
          }
        } catch (error) {
          console.error('WebSocket message error:', error);
        }
      };

      ws.onclose = () => {
        setIsConnected(false);
        console.log('WebSocket disconnected, reconnecting...');
        reconnectTimeoutRef.current = setTimeout(connect, 3000);
      };

      ws.onerror = (error) => {
        console.error('WebSocket error:', error);
      };
    };

    connect();

    return () => {
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, []);

  const sendMessage = (message: any) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(message));
    }
  };

  return { isConnected, sendMessage };
}
