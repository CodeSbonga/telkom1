import React, { useState, useEffect } from 'react';
import axios from 'axios';
import TelkomDashboard from './components/TelkomDashboard';
import Login from './components/Login';
import MyFamilyApp from './components/MyFamilyApp';
import './App.css';

interface User {
  id: number;
  username: string;
  role: string;
  parent_id?: number;
}

function App() {
  const [user, setUser] = useState<User | null>(null);
  const [currentView, setCurrentView] = useState<'dashboard' | 'myfamily'>('dashboard');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is already logged in
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      // In a real app, you'd check for a stored token or session
      setLoading(false);
    } catch (error) {
      setLoading(false);
    }
  };

  const handleLogin = (userData: User) => {
    setUser(userData);
  };

  const handleLogout = async () => {
    try {
      await axios.post('http://localhost:5000/api/logout');
      setUser(null);
      setCurrentView('dashboard');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-telkom-gray">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-telkom-blue mx-auto"></div>
          <p className="mt-4 text-telkom-dark-gray">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen bg-telkom-gray">
      {currentView === 'dashboard' ? (
        <TelkomDashboard 
          user={user} 
          onLogout={handleLogout}
          onNavigateToMyFamily={() => setCurrentView('myfamily')}
        />
      ) : (
        <MyFamilyApp 
          user={user} 
          onBackToDashboard={() => setCurrentView('dashboard')}
          onLogout={handleLogout}
        />
      )}
    </div>
  );
}

export default App;
