import { createContext, useContext, useState, useEffect } from 'react';
import type { AdminName } from '@shared/schema';
import { apiRequest } from '@/lib/queryClient';

interface AdminContextType {
  isAdmin: boolean;
  adminName: AdminName | null;
  sessionToken: string | null;
  login: (name: AdminName, code: string) => Promise<boolean>;
  logout: () => void;
}

const AdminContext = createContext<AdminContextType | undefined>(undefined);

export function AdminProvider({ children }: { children: React.ReactNode }) {
  const [isAdmin, setIsAdmin] = useState(() => {
    return sessionStorage.getItem('isAdmin') === 'true';
  });
  
  const [adminName, setAdminName] = useState<AdminName | null>(() => {
    const stored = sessionStorage.getItem('adminName');
    return (stored === 'Xyous' || stored === 'ZVX') ? stored : null;
  });

  const [sessionToken, setSessionToken] = useState<string | null>(() => {
    return sessionStorage.getItem('sessionToken');
  });

  useEffect(() => {
    sessionStorage.setItem('isAdmin', isAdmin.toString());
    if (adminName) {
      sessionStorage.setItem('adminName', adminName);
    } else {
      sessionStorage.removeItem('adminName');
    }
    if (sessionToken) {
      sessionStorage.setItem('sessionToken', sessionToken);
    } else {
      sessionStorage.removeItem('sessionToken');
    }
  }, [isAdmin, adminName, sessionToken]);

  const login = async (name: AdminName, code: string): Promise<boolean> => {
    try {
      const response = await apiRequest('POST', '/api/admin/login', { 
        adminName: name, 
        code 
      });
      
      if (response.success && response.sessionToken) {
        setIsAdmin(true);
        setAdminName(name);
        setSessionToken(response.sessionToken);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Login failed:', error);
      return false;
    }
  };

  const logout = async () => {
    try {
      if (sessionToken) {
        await apiRequest('POST', '/api/admin/logout', {}, {
          headers: { 'X-Admin-Session': sessionToken }
        });
      }
    } catch (error) {
      console.error('Logout error:', error);
    }
    
    setIsAdmin(false);
    setAdminName(null);
    setSessionToken(null);
    sessionStorage.clear();
  };

  return (
    <AdminContext.Provider value={{ isAdmin, adminName, sessionToken, login, logout }}>
      {children}
    </AdminContext.Provider>
  );
}

export function useAdmin() {
  const context = useContext(AdminContext);
  if (!context) {
    throw new Error('useAdmin must be used within AdminProvider');
  }
  return context;
}
