import { useState } from 'react';
import { api } from './api.js';
import AuthForm from './components/AuthForm.jsx';
import Dashboard from './components/Dashboard.jsx';

export default function App() {
  const [token, setToken] = useState(() => localStorage.getItem('token'));

  const handleAuthed = (newToken) => {
    localStorage.setItem('token', newToken);
    setToken(newToken);
  };

  const clearSession = () => {
    localStorage.removeItem('token');
    setToken(null);
  };

  const handleLogout = async () => {
    try {
      await api('/logout', { method: 'POST', token });
    } catch {
      // Token may already be invalid; clear it locally regardless.
    }
    clearSession();
  };

  if (!token) return <AuthForm onAuthed={handleAuthed} />;

  return <Dashboard token={token} onLogout={handleLogout} onUnauthorized={clearSession} />;
}
