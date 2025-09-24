import React, { useState, useEffect } from 'react';
import axios from 'axios';
import WhitelistManager from './WhitelistManager';
import StudyModeToggle from './StudyModeToggle';
import AnalyticsDashboard from './AnalyticsDashboard';
import StudentGame from './StudentGame';

interface User {
  id: number;
  username: string;
  role: string;
  parent_id?: number;
}

interface MyFamilyAppProps {
  user: User;
  onBackToDashboard: () => void;
  onLogout: () => void;
}

const MyFamilyApp: React.FC<MyFamilyAppProps> = ({ 
  user, 
  onBackToDashboard, 
  onLogout 
}) => {
  const [activeTab, setActiveTab] = useState('overview');
  const [children, setChildren] = useState<any[]>([]);

  useEffect(() => {
    if (user.role === 'parent') {
      fetchChildren();
    }
  }, [user]);

  const fetchChildren = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/study-mode');
      setChildren(response.data);
    } catch (error) {
      console.error('Error fetching children:', error);
    }
  };

  const tabs = [
    { id: 'overview', label: 'Overview', icon: '📊' },
    { id: 'whitelist', label: 'Website Control', icon: '🌐' },
    { id: 'study-mode', label: 'Study Mode', icon: '📚' },
    { id: 'analytics', label: 'Reports', icon: '📈' },
    { id: 'games', label: 'Games', icon: '🎮' },
  ];

  return (
    <div className="min-h-screen bg-telkom-gray">
      {/* Header */}
      <header className="telkom-header">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center">
            <div className="flex items-center">
              <button
                onClick={onBackToDashboard}
                className="mr-4 text-white hover:text-gray-200 transition-colors duration-200"
              >
                ← Back to Dashboard
              </button>
              <div className="text-2xl font-bold">myFamily</div>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm">Welcome, {user.username}</span>
              <button
                onClick={onLogout}
                className="text-white hover:text-gray-200 transition-colors duration-200"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      <div className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex space-x-8">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors duration-200 ${
                  activeTab === tab.id
                    ? 'border-telkom-blue text-telkom-blue'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <span className="mr-2">{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="telkom-card">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Family Overview</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="bg-blue-50 p-4 rounded-lg">
                  <h3 className="font-semibold text-blue-900 mb-2">Study Time Today</h3>
                  <p className="text-3xl font-bold text-blue-600">3.5 hours</p>
                  <p className="text-sm text-blue-700">+15% from yesterday</p>
                </div>
                <div className="bg-green-50 p-4 rounded-lg">
                  <h3 className="font-semibold text-green-900 mb-2">Allowed Sites</h3>
                  <p className="text-3xl font-bold text-green-600">24</p>
                  <p className="text-sm text-green-700">Educational content</p>
                </div>
                <div className="bg-red-50 p-4 rounded-lg">
                  <h3 className="font-semibold text-red-900 mb-2">Blocked Attempts</h3>
                  <p className="text-3xl font-bold text-red-600">8</p>
                  <p className="text-sm text-red-700">This week</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="telkom-card">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between py-2 border-b border-gray-200">
                    <div className="flex items-center">
                      <div className="w-2 h-2 bg-green-500 rounded-full mr-3"></div>
                      <span className="text-sm text-gray-600">Khan Academy accessed</span>
                    </div>
                    <span className="text-xs text-telkom-dark-gray">2 min ago</span>
                  </div>
                  <div className="flex items-center justify-between py-2 border-b border-gray-200">
                    <div className="flex items-center">
                      <div className="w-2 h-2 bg-red-500 rounded-full mr-3"></div>
                      <span className="text-sm text-gray-600">TikTok blocked</span>
                    </div>
                    <span className="text-xs text-telkom-dark-gray">15 min ago</span>
                  </div>
                  <div className="flex items-center justify-between py-2 border-b border-gray-200">
                    <div className="flex items-center">
                      <div className="w-2 h-2 bg-blue-500 rounded-full mr-3"></div>
                      <span className="text-sm text-gray-600">Study mode activated</span>
                    </div>
                    <span className="text-xs text-telkom-dark-gray">1 hour ago</span>
                  </div>
                </div>
              </div>

              <div className="telkom-card">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
                <div className="space-y-3">
                  <button
                    onClick={() => setActiveTab('study-mode')}
                    className="w-full telkom-button text-left"
                  >
                    Toggle Study Mode
                  </button>
                  <button
                    onClick={() => setActiveTab('whitelist')}
                    className="w-full telkom-button-secondary text-left"
                  >
                    Manage Website Access
                  </button>
                  <button
                    onClick={() => setActiveTab('analytics')}
                    className="w-full telkom-button-secondary text-left"
                  >
                    View Detailed Reports
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'whitelist' && (
          <WhitelistManager user={user} />
        )}

        {activeTab === 'study-mode' && (
          <StudyModeToggle user={user} children={children} onUpdate={fetchChildren} />
        )}

        {activeTab === 'analytics' && (
          <AnalyticsDashboard user={user} />
        )}

        {activeTab === 'games' && (
          <StudentGame user={user} />
        )}
      </main>
    </div>
  );
};

export default MyFamilyApp;