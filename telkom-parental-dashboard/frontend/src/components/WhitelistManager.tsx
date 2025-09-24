import React, { useState, useEffect } from 'react';
import axios from 'axios';

interface User {
  id: number;
  username: string;
  role: string;
  parent_id?: number;
}

interface WhitelistRule {
  id: number;
  domain: string;
  is_active: boolean;
  created_at: string;
}

interface WhitelistManagerProps {
  user: User;
}

const WhitelistManager: React.FC<WhitelistManagerProps> = ({ user }) => {
  const [whitelist, setWhitelist] = useState<WhitelistRule[]>([]);
  const [newDomain, setNewDomain] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchWhitelist();
  }, []);

  const fetchWhitelist = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/whitelist');
      setWhitelist(response.data);
    } catch (error) {
      console.error('Error fetching whitelist:', error);
    }
  };

  const addDomain = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDomain.trim()) return;

    setLoading(true);
    try {
      await axios.post('http://localhost:5000/api/whitelist', {
        domain: newDomain.trim()
      });
      setNewDomain('');
      setMessage('Domain added successfully!');
      fetchWhitelist();
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      setMessage('Error adding domain');
      setTimeout(() => setMessage(''), 3000);
    } finally {
      setLoading(false);
    }
  };

  const removeDomain = async (ruleId: number) => {
    try {
      await axios.delete(`http://localhost:5000/api/whitelist/${ruleId}`);
      setMessage('Domain removed successfully!');
      fetchWhitelist();
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      setMessage('Error removing domain');
      setTimeout(() => setMessage(''), 3000);
    }
  };

  const toggleRule = async (ruleId: number, isActive: boolean) => {
    try {
      await axios.put(`http://localhost:5000/api/whitelist/${ruleId}`, {
        is_active: !isActive
      });
      fetchWhitelist();
    } catch (error) {
      console.error('Error toggling rule:', error);
    }
  };

  return (
    <div className="space-y-6">
      <div className="telkom-card">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Website Access Control</h2>
        <p className="text-telkom-dark-gray mb-6">
          Manage which websites your children can access. Add domains to the whitelist to allow access.
        </p>

        {message && (
          <div className={`mb-4 p-3 rounded-md ${
            message.includes('successfully') 
              ? 'bg-green-100 text-green-700 border border-green-300' 
              : 'bg-red-100 text-red-700 border border-red-300'
          }`}>
            {message}
          </div>
        )}

        <form onSubmit={addDomain} className="mb-6">
          <div className="flex gap-4">
            <input
              type="text"
              value={newDomain}
              onChange={(e) => setNewDomain(e.target.value)}
              placeholder="Enter domain (e.g., khanacademy.org)"
              className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-telkom-blue focus:border-transparent"
            />
            <button
              type="submit"
              disabled={loading || !newDomain.trim()}
              className="telkom-button disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Adding...' : 'Add Domain'}
            </button>
          </div>
        </form>

        <div className="space-y-3">
          <h3 className="text-lg font-semibold text-gray-900">Allowed Websites</h3>
          {whitelist.length === 0 ? (
            <p className="text-telkom-dark-gray py-4">No websites in whitelist yet.</p>
          ) : (
            whitelist.map((rule) => (
              <div
                key={rule.id}
                className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border"
              >
                <div className="flex items-center">
                  <div className={`w-3 h-3 rounded-full mr-3 ${
                    rule.is_active ? 'bg-green-500' : 'bg-gray-400'
                  }`}></div>
                  <div>
                    <p className="font-medium text-gray-900">{rule.domain}</p>
                    <p className="text-sm text-telkom-dark-gray">
                      Added {new Date(rule.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => toggleRule(rule.id, rule.is_active)}
                    className={`px-3 py-1 rounded-md text-sm font-medium ${
                      rule.is_active
                        ? 'bg-green-100 text-green-800 hover:bg-green-200'
                        : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
                    }`}
                  >
                    {rule.is_active ? 'Active' : 'Inactive'}
                  </button>
                  <button
                    onClick={() => removeDomain(rule.id)}
                    className="px-3 py-1 bg-red-100 text-red-800 rounded-md text-sm font-medium hover:bg-red-200"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="telkom-card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Popular Educational Sites</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            'khanacademy.org',
            'youtube.com/education',
            'wikipedia.org',
            'duolingo.com',
            'coursera.org',
            'edx.org',
            'codecademy.com',
            'scratch.mit.edu',
            'nationalgeographic.com'
          ].map((domain) => (
            <button
              key={domain}
              onClick={() => setNewDomain(domain)}
              className="p-3 text-left border border-gray-200 rounded-lg hover:border-telkom-blue hover:bg-blue-50 transition-colors duration-200"
            >
              <p className="font-medium text-gray-900">{domain}</p>
              <p className="text-sm text-telkom-dark-gray">Click to add</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default WhitelistManager;