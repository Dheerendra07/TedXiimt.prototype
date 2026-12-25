import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

// A saved name counts only alongside a saved sign-in.
const readSaved = (key) => {
  if (!localStorage.getItem('tedx_access_token')) return null;
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null;
  }
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => readSaved('tedx_user'));
  const [profile, setProfile] = useState(() => readSaved('tedx_profile'));
  const [loading, setLoading] = useState(true);

  const forget = () => {
    api.setToken(null);
    ['tedx_refresh_token', 'tedx_user', 'tedx_profile'].forEach((key) => localStorage.removeItem(key));
    setUser(null);
    setProfile(null);
  };

  useEffect(() => {
    const verifyUser = async () => {
      const token = localStorage.getItem('tedx_access_token');
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const data = await api.get('/api/accounts/me/');
        if (data.user) {
          setUser(data.user);
          setProfile(data.profile);
          localStorage.setItem('tedx_user', JSON.stringify(data.user));
          if (data.profile) localStorage.setItem('tedx_profile', JSON.stringify(data.profile));
        }
      } catch (err) {
        // The server refused this sign-in. If it is only unreachable, keep it for the next visit.
        if (err.status === 401 || err.status === 403) forget();
      } finally {
        setLoading(false);
      }
    };

    verifyUser();
  }, []);

  const login = async (email, password) => {
    const data = await api.post('/api/accounts/login/', { email, password });

    if (!data?.access || !data?.refresh || !data?.user?.role) {
      throw new Error('The login service returned an incomplete response.');
    }

    api.setToken(data.access);
    localStorage.setItem('tedx_refresh_token', data.refresh);
    setUser(data.user);
    setProfile(data.profile || null);
    localStorage.setItem('tedx_user', JSON.stringify(data.user));
    if (data.profile) {
      localStorage.setItem('tedx_profile', JSON.stringify(data.profile));
    } else {
      localStorage.removeItem('tedx_profile');
    }

    return { success: true, user: data.user };
  };

  const logout = async () => {
    try {
      const refresh = localStorage.getItem('tedx_refresh_token');
      if (refresh) {
        await api.post('/api/accounts/logout/', { refresh }).catch(() => {});
      }
    } finally {
      forget();
    }
  };

  const value = {
    user,
    profile,
    loading,
    login,
    logout,
    isAuthenticated: !!user,
    isAdmin: user?.role === 'admin',
    isLead: user?.role === 'lead',
    isVolunteer: user?.role === 'volunteer',
    isSpeaker: user?.role === 'speaker',
    isAttendee: user?.role === 'attendee',
    isStaff: ['admin', 'lead', 'volunteer'].includes(user?.role),
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
