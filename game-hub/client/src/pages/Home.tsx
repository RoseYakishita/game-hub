import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart, Target } from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';
import { api } from '../lib/axios';

const games = [
  { id: '2048', name: '2048', description: 'Slide and merge tiles to reach 2048!', color: 'bg-orange-500', path: '/game/2048' },
  { id: 'pacman', name: 'Pacman', description: 'Classic arcade action. Chomp dots and avoid ghosts!', color: 'bg-yellow-400', path: '/game/pacman' },
  { id: 'snake', name: 'Snake', description: 'Grow your snake by eating apples. Don\'t hit the walls!', color: 'bg-green-500', path: '/game/snake' },
  { id: 'sudoku', name: 'Sudoku', description: 'Test your logic with this classic number puzzle.', color: 'bg-blue-500', path: '/game/sudoku' },
  { id: 'minesweeper', name: 'Minesweeper', description: 'Clear the board without detonating any hidden landmines.', color: 'bg-red-500', path: '/game/minesweeper' }
];

export default function Home() {
  const { user, toggleFavoriteClient } = useAuthStore();

  const handleToggleFavorite = async (gameId: string) => {
    if (!user) return;
    // Optimistic UI update
    toggleFavoriteClient(gameId);
    try {
      await api.post('/users/favorites', { gameName: gameId });
    } catch (err) {
      console.error(err);
      // Revert on failure
      toggleFavoriteClient(gameId);
    }
  };

  return (
    <div className="flex flex-col items-center">
      <motion.h1 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 mb-8"
      >
        Welcome to Game Hub
      </motion.h1>
      <p className="text-lg text-gray-600 dark:text-gray-300 mb-12 text-center max-w-2xl">
        Dive into our collection of classic minigames. Compete on the leaderboards and set new high scores!
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 w-full max-w-[1400px]">
        {games.map((game, index) => {
          const isFavorite = user?.favoriteGames?.includes(game.id);
          return (
            <motion.div
              key={game.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ y: -5 }}
              className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl overflow-hidden hover:shadow-2xl transition-all duration-300 flex flex-col"
            >
              <div className={`h-32 ${game.color} flex items-center justify-center relative`}>
                <span className="text-4xl font-bold text-white drop-shadow-md">{game.name}</span>
                {user && (
                  <button 
                    onClick={() => handleToggleFavorite(game.id)}
                    className="absolute top-3 right-3 p-2 bg-white/20 hover:bg-white/40 rounded-full backdrop-blur-sm transition z-10"
                    title={isFavorite ? "Remove from Favorites" : "Add to Favorites"}
                  >
                    <Heart 
                      className={`w-6 h-6 ${isFavorite ? 'text-red-500 fill-red-500 drop-shadow-[0_0_8px_rgba(239,68,68,0.8)]' : 'text-white'}`} 
                    />
                  </button>
                )}
              </div>
              <div className="p-6 flex flex-col flex-grow">
                <p className="text-gray-600 dark:text-gray-400 mb-6 flex-grow">
                  {game.description}
                </p>
                <div className="flex gap-2">
                  <Link 
                    to={game.path}
                    className="flex-grow block text-center py-2 px-4 rounded-lg bg-indigo-50 font-medium text-indigo-600 hover:bg-indigo-100 dark:bg-gray-700 dark:text-indigo-400 dark:hover:bg-gray-600 transition"
                  >
                    Play Now
                  </Link>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
