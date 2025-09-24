import React from 'react';

interface User {
  id: number;
  username: string;
  role: string;
  parent_id?: number;
}

interface TelkomDashboardProps {
  user: User;
  onLogout: () => void;
  onNavigateToMyFamily: () => void;
}

const TelkomDashboard: React.FC<TelkomDashboardProps> = ({ 
  user, 
  onLogout, 
  onNavigateToMyFamily 
}) => {
  return (
    <div className="min-h-screen bg-telkom-gray">
      {/* Telkom Header */}
      <header className="telkom-header">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center">
            <div className="flex items-center">
              <div className="text-2xl font-bold">Telkom</div>
              <div className="ml-4 text-lg">Parental Dashboard</div>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm">Welcome, {user.username}</span>
              <button
                onClick={onNavigateToMyFamily}
                className="bg-white text-telkom-blue px-4 py-2 rounded-md font-medium hover:bg-gray-100 transition-colors duration-200"
              >
                myFamily
              </button>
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

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Welcome to Telkom Parental Dashboard
          </h1>
          <p className="text-telkom-dark-gray">
            Manage your family's digital safety and monitor online activity
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="telkom-card">
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-blue-100">
                <svg className="w-6 h-6 text-telkom-blue" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Family Members</p>
                <p className="text-2xl font-semibold text-gray-900">4</p>
              </div>
            </div>
          </div>

          <div className="telkom-card">
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-green-100">
                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Study Hours Today</p>
                <p className="text-2xl font-semibold text-gray-900">3.5</p>
              </div>
            </div>
          </div>

          <div className="telkom-card">
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-yellow-100">
                <svg className="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Blocked Sites</p>
                <p className="text-2xl font-semibold text-gray-900">12</p>
              </div>
            </div>
          </div>

          <div className="telkom-card">
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-purple-100">
                <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Games Played</p>
                <p className="text-2xl font-semibold text-gray-900">8</p>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="telkom-card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
            <div className="space-y-3">
              <button
                onClick={onNavigateToMyFamily}
                className="w-full telkom-button text-left"
              >
                Manage Family Settings
              </button>
              <button className="w-full telkom-button-secondary text-left">
                View Usage Reports
              </button>
              <button className="w-full telkom-button-secondary text-left">
                Set Study Time
              </button>
              <button className="w-full telkom-button-secondary text-left">
                Block Websites
              </button>
            </div>
          </div>

          <div className="telkom-card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between py-2 border-b border-gray-200">
                <span className="text-sm text-gray-600">Study mode activated</span>
                <span className="text-xs text-telkom-dark-gray">2 hours ago</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-gray-200">
                <span className="text-sm text-gray-600">New website blocked</span>
                <span className="text-xs text-telkom-dark-gray">4 hours ago</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-gray-200">
                <span className="text-sm text-gray-600">Game completed</span>
                <span className="text-xs text-telkom-dark-gray">6 hours ago</span>
              </div>
              <div className="flex items-center justify-between py-2">
                <span className="text-sm text-gray-600">Usage report generated</span>
                <span className="text-xs text-telkom-dark-gray">1 day ago</span>
              </div>
            </div>
          </div>
        </div>

        {/* Telkom Services */}
        <div className="mt-8 telkom-card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Telkom Services</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="w-16 h-16 bg-telkom-blue rounded-full flex items-center justify-center mx-auto mb-3">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
              </div>
              <h4 className="font-medium text-gray-900">Internet</h4>
              <p className="text-sm text-telkom-dark-gray">High-speed broadband</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-telkom-blue rounded-full flex items-center justify-center mx-auto mb-3">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
              </div>
              <h4 className="font-medium text-gray-900">TV</h4>
              <p className="text-sm text-telkom-dark-gray">Digital entertainment</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-telkom-blue rounded-full flex items-center justify-center mx-auto mb-3">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
                </svg>
              </div>
              <h4 className="font-medium text-gray-900">Mobile</h4>
              <p className="text-sm text-telkom-dark-gray">Connectivity solutions</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default TelkomDashboard;