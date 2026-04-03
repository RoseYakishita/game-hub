import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import { api } from '../lib/axios';
import { Trophy, Clock, Target, Calendar, Heart } from 'lucide-react';

interface GameScore {
  _id: string;
  gameName: string;
  score: number;
  createdAt: string;
}

export default function Profile() {
  const { user } = useAuthStore();
  const [history, setHistory] = useState<GameScore[]>([]);
  const [loading, setLoading] = useState(true);
  const [showFavoritesModal, setShowFavoritesModal] = useState(false);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const response = await api.get('/games/history');
        // The API returns an array of documents containing gameName, score, date, etc.
        setHistory(response.data);
      } catch (error) {
        console.error('Failed to fetch game history:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, []);

  const totalGamesPlayed = history.length;
  const gamesStats = history.reduce((acc, game) => {
    if (!acc[game.gameName]) {
      acc[game.gameName] = { count: 0, highestScore: 0 };
    }
    acc[game.gameName].count += 1;
    acc[game.gameName].highestScore = Math.max(acc[game.gameName].highestScore, game.score);
    return acc;
  }, {} as Record<string, { count: number; highestScore: number }>);

  if (!user) {
    return <div className="text-center p-8">Please login to view your profile.</div>;
  }

  return (
    <div className="max-w-4xl mx-auto py-8">
      {/* Profile Header */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-8 mb-8 border border-gray-100 dark:border-gray-700 flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="flex items-center space-x-6 w-full md:w-auto">
          <div className="w-24 h-24 bg-gradient-to-tr from-indigo-500 to-purple-500 rounded-full shrink-0 flex items-center justify-center text-4xl text-white font-bold shadow-lg">
            {user.username.charAt(0).toUpperCase()}
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">{user.username}</h1>
            <p className="text-gray-500 dark:text-gray-400">{user.email}</p>
          </div>
        </div>

        <button 
          onClick={() => setShowFavoritesModal(true)}
          className="bg-gray-50 dark:bg-gray-700 rounded-xl shadow-sm p-4 border border-gray-200 dark:border-gray-600 flex items-center justify-between space-x-4 hover:shadow-md transition-shadow cursor-pointer w-full md:w-auto min-w-[240px]"
        >
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-red-100 dark:bg-red-900/50 rounded-lg text-red-600 dark:text-red-500">
              <Heart className="w-6 h-6" />
            </div>
            <div className="text-left">
              <p className="text-xs text-gray-500 dark:text-gray-400 font-medium uppercase tracking-wide">Favorite Games</p>
              <p className="text-xl font-bold text-gray-900 dark:text-white leading-tight">
                {user.favoriteGames?.length || 0}
              </p>
            </div>
          </div>
          <div className="text-xs font-semibold text-indigo-500 hover:text-indigo-600 transition ml-2 uppercase">View All</div>
        </button>
      </div>

      {/* Games Played Table */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md overflow-hidden border border-gray-100 dark:border-gray-700 mb-8">
        <div className="px-6 py-5 border-b border-gray-100 dark:border-gray-700">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center">
            <Clock className="w-5 h-5 mr-2 text-indigo-500" />
            Games Played ({totalGamesPlayed} Total Sessions)
          </h2>
        </div>
        
        {Object.keys(gamesStats).length === 0 ? (
          <div className="p-10 text-center text-gray-500 dark:text-gray-400">
            You haven't played any games yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead className="bg-gray-50 dark:bg-gray-700/50">
                <tr>
                  <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-gray-500 dark:text-gray-300 uppercase tracking-wider w-1/3">
                    Game
                  </th>
                  <th scope="col" className="px-6 py-4 text-center text-xs font-semibold text-gray-500 dark:text-gray-300 uppercase tracking-wider w-1/3">
                    Play Count
                  </th>
                  <th scope="col" className="px-6 py-4 text-center text-xs font-semibold text-gray-500 dark:text-gray-300 uppercase tracking-wider w-1/3">
                    Highest Score
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                {Object.entries(gamesStats).map(([name, stats]) => (
                  <tr key={name} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap text-left">
                      <span className="px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-indigo-100 dark:bg-indigo-900/40 text-indigo-800 dark:text-indigo-300 capitalize">
                        {name}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900 dark:text-white text-center">
                      {String(stats.count)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-yellow-600 dark:text-yellow-500 text-center">
                      {stats.highestScore.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Favorites Modal */}
      {showFavoritesModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl p-6 w-full max-w-md border border-gray-200 dark:border-gray-700">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold flex items-center">
                <Heart className="w-5 h-5 text-red-500 mr-2" /> 
                My Favorite Games
              </h3>
              <button onClick={() => setShowFavoritesModal(false)} className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 text-2xl leading-none">
                &times;
              </button>
            </div>
            {(!user?.favoriteGames || user.favoriteGames.length === 0) ? (
              <p className="text-gray-500 text-center py-4">No favorite games yet.</p>
            ) : (
              <div className="space-y-3">
                {user.favoriteGames.map(game => (
                  <Link 
                    key={game} 
                    to={`/game/${game}`}
                    className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700 rounded-lg hover:bg-indigo-50 dark:hover:bg-gray-600 transition group"
                  >
                    <span className="font-semibold capitalize text-lg text-gray-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400">{game}</span>
                    <Heart className="w-6 h-6 fill-red-500 text-red-500" />
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
