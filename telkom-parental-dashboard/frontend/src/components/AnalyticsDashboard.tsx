import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Plot from 'react-plotly.js';

interface User {
  id: number;
  username: string;
  role: string;
  parent_id?: number;
}

interface AnalyticsData {
  pie_chart: any;
  daily_chart: any;
  summary: {
    study_time: number;
    allowed_time: number;
    blocked_time: number;
    total_time: number;
  };
}

const AnalyticsDashboard: React.FC<{ user: User }> = ({ user }) => {
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/analytics');
      setAnalyticsData(response.data);
    } catch (error) {
      setError('Failed to load analytics data');
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  };

  if (loading) {
    return (
      <div className="telkom-card">
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-telkom-blue"></div>
          <span className="ml-3 text-telkom-dark-gray">Loading analytics...</span>
        </div>
      </div>
    );
  }

  if (error || !analyticsData) {
    return (
      <div className="telkom-card">
        <div className="text-center py-12">
          <p className="text-red-600 mb-4">{error || 'No analytics data available'}</p>
          <button
            onClick={fetchAnalytics}
            className="telkom-button"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="telkom-card">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-blue-100">
              <svg className="w-6 h-6 text-telkom-blue" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Study Time</p>
              <p className="text-2xl font-semibold text-gray-900">
                {formatTime(analyticsData.summary.study_time)}
              </p>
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
              <p className="text-sm font-medium text-gray-600">Allowed Sites</p>
              <p className="text-2xl font-semibold text-gray-900">
                {formatTime(analyticsData.summary.allowed_time)}
              </p>
            </div>
          </div>
        </div>

        <div className="telkom-card">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-red-100">
              <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728L5.636 5.636m12.728 12.728L18.364 5.636M5.636 18.364l12.728-12.728" />
              </svg>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Blocked Sites</p>
              <p className="text-2xl font-semibold text-gray-900">
                {formatTime(analyticsData.summary.blocked_time)}
              </p>
            </div>
          </div>
        </div>

        <div className="telkom-card">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-purple-100">
              <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Time</p>
              <p className="text-2xl font-semibold text-gray-900">
                {formatTime(analyticsData.summary.total_time)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="telkom-card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Weekly Usage Breakdown</h3>
          <div className="h-80">
            <Plot
              data={JSON.parse(analyticsData.pie_chart).data}
              layout={{
                ...JSON.parse(analyticsData.pie_chart).layout,
                height: 300,
                margin: { t: 40, b: 40, l: 40, r: 40 },
                font: { family: 'Arial, sans-serif', size: 12 }
              }}
              config={{ displayModeBar: false }}
            />
          </div>
        </div>

        <div className="telkom-card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Daily Usage Trend</h3>
          <div className="h-80">
            <Plot
              data={JSON.parse(analyticsData.daily_chart).data}
              layout={{
                ...JSON.parse(analyticsData.daily_chart).layout,
                height: 300,
                margin: { t: 40, b: 40, l: 40, r: 40 },
                font: { family: 'Arial, sans-serif', size: 12 }
              }}
              config={{ displayModeBar: false }}
            />
          </div>
        </div>
      </div>

      {/* Insights */}
      <div className="telkom-card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Usage Insights</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div className="flex items-start">
              <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center mr-3 mt-1">
                <svg className="w-4 h-4 text-telkom-blue" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <h4 className="font-medium text-gray-900">Study Time Analysis</h4>
                <p className="text-sm text-telkom-dark-gray">
                  {analyticsData.summary.study_time > 0 
                    ? `Great! Your child spent ${formatTime(analyticsData.summary.study_time)} on educational content this week.`
                    : 'No study time recorded this week. Consider enabling study mode.'
                  }
                </p>
              </div>
            </div>
            <div className="flex items-start">
              <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center mr-3 mt-1">
                <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <h4 className="font-medium text-gray-900">Website Access</h4>
                <p className="text-sm text-telkom-dark-gray">
                  {analyticsData.summary.allowed_time > 0 
                    ? `Your child accessed allowed websites for ${formatTime(analyticsData.summary.allowed_time)}.`
                    : 'No time spent on allowed websites this week.'
                  }
                </p>
              </div>
            </div>
          </div>
          <div className="space-y-4">
            <div className="flex items-start">
              <div className="w-6 h-6 bg-red-100 rounded-full flex items-center justify-center mr-3 mt-1">
                <svg className="w-4 h-4 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
              </div>
              <div>
                <h4 className="font-medium text-gray-900">Blocked Attempts</h4>
                <p className="text-sm text-telkom-dark-gray">
                  {analyticsData.summary.blocked_time > 0 
                    ? `${formatTime(analyticsData.summary.blocked_time)} of blocked content was prevented.`
                    : 'No blocked content attempts this week.'
                  }
                </p>
              </div>
            </div>
            <div className="flex items-start">
              <div className="w-6 h-6 bg-purple-100 rounded-full flex items-center justify-center mr-3 mt-1">
                <svg className="w-4 h-4 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <div>
                <h4 className="font-medium text-gray-900">Recommendations</h4>
                <p className="text-sm text-telkom-dark-gray">
                  {analyticsData.summary.study_time / analyticsData.summary.total_time < 0.5 
                    ? 'Consider enabling study mode more frequently to increase educational content usage.'
                    : 'Excellent balance between study time and recreational browsing!'
                  }
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsDashboard;