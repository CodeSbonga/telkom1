import React, { useState } from 'react';
import axios from 'axios';

interface User {
  id: number;
  username: string;
  role: string;
  parent_id?: number;
}

interface Child {
  child_id: number;
  child_name: string;
  study_mode_active: boolean;
}

interface StudyModeToggleProps {
  user: User;
  children: Child[];
  onUpdate: () => void;
}

const StudyModeToggle: React.FC<StudyModeToggleProps> = ({ user, children, onUpdate }) => {
  const [loading, setLoading] = useState<number | null>(null);
  const [message, setMessage] = useState('');

  const toggleStudyMode = async (childId: number, enabled: boolean) => {
    setLoading(childId);
    try {
      await axios.post('http://localhost:5000/api/study-mode', {
        child_id: childId,
        enabled: enabled
      });
      setMessage(`Study mode ${enabled ? 'enabled' : 'disabled'} for child`);
      onUpdate();
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      setMessage('Error updating study mode');
      setTimeout(() => setMessage(''), 3000);
    } finally {
      setLoading(null);
    }
  };

  if (user.role === 'student') {
    return (
      <div className="telkom-card">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Study Mode</h2>
        <p className="text-telkom-dark-gray mb-6">
          Study mode helps you focus on educational content. When enabled, only approved educational websites are accessible.
        </p>
        
        <div className="bg-blue-50 p-6 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-blue-900">Current Status</h3>
              <p className="text-blue-700">
                Study mode is currently <span className="font-semibold">inactive</span>
              </p>
              <p className="text-sm text-blue-600 mt-2">
                Contact your parent to enable study mode for focused learning.
              </p>
            </div>
            <div className="w-16 h-16 bg-blue-200 rounded-full flex items-center justify-center">
              <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="telkom-card">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Study Mode Control</h2>
        <p className="text-telkom-dark-gray mb-6">
          Enable study mode for your children to restrict access to only educational websites during study time.
        </p>

        {message && (
          <div className="mb-4 p-3 rounded-md bg-green-100 text-green-700 border border-green-300">
            {message}
          </div>
        )}

        {children.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-telkom-dark-gray">No children found. Please add child accounts first.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {children.map((child) => (
              <div
                key={child.child_id}
                className="flex items-center justify-between p-6 bg-gray-50 rounded-lg border"
              >
                <div className="flex items-center">
                  <div className="w-12 h-12 bg-telkom-blue rounded-full flex items-center justify-center mr-4">
                    <span className="text-white font-semibold text-lg">
                      {child.child_name.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">{child.child_name}</h3>
                    <p className="text-sm text-telkom-dark-gray">
                      Study mode: <span className={`font-medium ${
                        child.study_mode_active ? 'text-green-600' : 'text-gray-600'
                      }`}>
                        {child.study_mode_active ? 'Active' : 'Inactive'}
                      </span>
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <button
                    onClick={() => toggleStudyMode(child.child_id, !child.study_mode_active)}
                    disabled={loading === child.child_id}
                    className={`px-6 py-2 rounded-md font-medium transition-colors duration-200 ${
                      child.study_mode_active
                        ? 'bg-red-100 text-red-800 hover:bg-red-200'
                        : 'bg-green-100 text-green-800 hover:bg-green-200'
                    } disabled:opacity-50 disabled:cursor-not-allowed`}
                  >
                    {loading === child.child_id ? (
                      <div className="flex items-center">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current mr-2"></div>
                        Updating...
                      </div>
                    ) : (
                      child.study_mode_active ? 'Disable Study Mode' : 'Enable Study Mode'
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="telkom-card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Study Mode Benefits</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div className="flex items-start">
              <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center mr-3 mt-1">
                <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <div>
                <h4 className="font-medium text-gray-900">Focused Learning</h4>
                <p className="text-sm text-telkom-dark-gray">Blocks distracting websites during study time</p>
              </div>
            </div>
            <div className="flex items-start">
              <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center mr-3 mt-1">
                <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <div>
                <h4 className="font-medium text-gray-900">Educational Content</h4>
                <p className="text-sm text-telkom-dark-gray">Only allows access to approved educational websites</p>
              </div>
            </div>
          </div>
          <div className="space-y-4">
            <div className="flex items-start">
              <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center mr-3 mt-1">
                <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <div>
                <h4 className="font-medium text-gray-900">Usage Tracking</h4>
                <p className="text-sm text-telkom-dark-gray">Monitors study time and provides detailed reports</p>
              </div>
            </div>
            <div className="flex items-start">
              <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center mr-3 mt-1">
                <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <div>
                <h4 className="font-medium text-gray-900">Parental Control</h4>
                <p className="text-sm text-telkom-dark-gray">Easy to enable/disable from parent dashboard</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudyModeToggle;