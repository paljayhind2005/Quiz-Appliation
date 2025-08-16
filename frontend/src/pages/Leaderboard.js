import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import toast from 'react-hot-toast';

const Leaderboard = () => {
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  const fetchLeaderboard = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost:5000/api/leaderboard');
      const data = await response.json();

      if (data.success) {
        setLeaderboard(data.data);
      } else {
        toast.error('Failed to load leaderboard');
      }
    } catch (error) {
      console.error('Error fetching leaderboard:', error);
      toast.error('Failed to load leaderboard');
    } finally {
      setLoading(false);
    }
  };

  const getRankIcon = (rank) => {
    switch (rank) {
      case 1:
        return '🥇';
      case 2:
        return '🥈';
      case 3:
        return '🥉';
      default:
        return `#${rank}`;
    }
  };

  const getRankColor = (rank) => {
    switch (rank) {
      case 1:
        return 'text-yellow-600 bg-yellow-100';
      case 2:
        return 'text-gray-600 bg-gray-100';
      case 3:
        return 'text-orange-600 bg-orange-100';
      default:
        return 'text-blue-600 bg-blue-100';
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Never';
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Leaderboard</h1>
          <p className="text-gray-600 mt-2">See how you rank against other developers</p>
        </div>

        {leaderboard.length === 0 ? (
          <div className="bg-white rounded-lg shadow-lg p-8">
            <div className="text-center py-12 text-gray-500">
              <svg className="w-16 h-16 mx-auto mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
              <h3 className="text-lg font-semibold mb-2">No Rankings Yet</h3>
              <p className="mb-4">The leaderboard will appear once users start taking quizzes!</p>
              <Link
                to="/quiz"
                className="inline-block bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                Take Your First Quiz
              </Link>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-lg overflow-hidden">
            {/* Top 3 Podium */}
            {leaderboard.length >= 3 && (
              <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white p-8">
                <div className="flex justify-center items-end space-x-8">
                  {/* 2nd Place */}
                  <div className="text-center">
                    <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mb-2 mx-auto">
                      <span className="text-2xl">🥈</span>
                    </div>
                    <h3 className="font-semibold">{leaderboard[1].name}</h3>
                    <p className="text-sm opacity-90">{leaderboard[1].averageScore}% avg</p>
                  </div>

                  {/* 1st Place */}
                  <div className="text-center">
                    <div className="w-20 h-20 bg-yellow-400 rounded-full flex items-center justify-center mb-2 mx-auto">
                      <span className="text-3xl">🥇</span>
                    </div>
                    <h3 className="font-bold text-lg">{leaderboard[0].name}</h3>
                    <p className="text-sm opacity-90">{leaderboard[0].averageScore}% avg</p>
                  </div>

                  {/* 3rd Place */}
                  <div className="text-center">
                    <div className="w-16 h-16 bg-orange-300 rounded-full flex items-center justify-center mb-2 mx-auto">
                      <span className="text-2xl">🥉</span>
                    </div>
                    <h3 className="font-semibold">{leaderboard[2].name}</h3>
                    <p className="text-sm opacity-90">{leaderboard[2].averageScore}% avg</p>
                  </div>
                </div>
              </div>
            )}

            {/* Full Leaderboard Table */}
            <div className="p-6">
              <div className="space-y-4">
                {leaderboard.map((user) => (
                  <div key={user.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                    <div className="flex items-center">
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center mr-4 font-bold ${getRankColor(user.rank)}`}>
                        {getRankIcon(user.rank)}
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">{user.name}</h3>
                        <p className="text-sm text-gray-600">
                          {user.quizzesTaken} quiz{user.quizzesTaken !== 1 ? 'es' : ''} • {user.categoriesAttempted} categories
                        </p>
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="text-lg font-bold text-gray-900">
                        {user.averageScore}%
                      </div>
                      <div className="text-sm text-gray-600">
                        Best: {user.bestScore}%
                      </div>
                      <div className="text-xs text-gray-500">
                        Last: {formatDate(user.lastQuizDate)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Call to Action */}
        <div className="text-center mt-8">
          <Link
            to="/quiz"
            className="inline-block bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 transition-colors font-medium"
          >
            Take a Quiz to Join the Leaderboard
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Leaderboard;
