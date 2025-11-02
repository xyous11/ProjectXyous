import { useEffect } from 'react';
import { useWebSocket } from './useWebSocket';
import { useAdmin } from '@/contexts/AdminContext';

export function useAdminWebSocket() {
  const { isAdmin, adminName, sessionToken } = useAdmin();
  const { isConnected, sendMessage } = useWebSocket();

  useEffect(() => {
    if (isConnected && isAdmin && adminName && sessionToken) {
      // Send admin login message with session token
      sendMessage({
        type: 'admin_login',
        adminName,
        sessionToken,
      });

      // Send heartbeat every 30 seconds
      const heartbeatInterval = setInterval(() => {
        sendMessage({
          type: 'heartbeat',
          adminName,
          sessionToken,
        });
      }, 30000);

      return () => {
        clearInterval(heartbeatInterval);
      };
    }
  }, [isConnected, isAdmin, adminName, sessionToken, sendMessage]);

  return { isConnected };
}
