import { useEffect, useState, useCallback } from 'react';
import { api } from '../lib/axios';
import { useAuthStore } from '../store/useAuthStore';

interface GameLayoutProps {
  title: string;
  gameName: string;
  currentScore: number;
  gameOver: boolean;
  gameStarted?: boolean;
  onStart?: () => void;
  controls?: React.ReactNode;
  children: React.ReactNode;
  onRestart: () => void;
}

export default function GameLayout({ title, gameName, currentScore, gameOver, gameStarted, onStart, controls, children, onRestart }: GameLayoutProps) {
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const { user } = useAuthStore();
  const [saved, setSaved] = useState(false);

  const fetchLeaderboard = useCallback(() => {
    api.get(`/games/leaderboard/${gameName}`).then((res: any) => setLeaderboard(res.data)).catch(console.error);
  }, [gameName]);

  useEffect(() => {
    fetchLeaderboard();
  }, [fetchLeaderboard]);

  useEffect(() => {
    if (gameOver && user && !saved && currentScore > 0) {
      api.post('/games/score', { gameName, score: currentScore })
        .then(() => {
          setSaved(true);
          fetchLeaderboard();
        })
        .catch(console.error);
    }
  }, [gameOver, user, saved, currentScore, gameName, fetchLeaderboard]);

  useEffect(() => {
    if (!gameOver) setSaved(false);
  }, [gameOver]);

  return (
    <div className="flex flex-col lg:flex-row gap-8 max-w-6xl mx-auto">
      {/* Game Area */}
      <div className="flex-grow bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-xl flex flex-col items-center relative overflow-hidden">
        <h2 className="text-3xl font-bold mb-4">{title}</h2>
        <div className="text-2xl font-semibold mb-6 bg-gray-100 dark:bg-gray-700 px-6 py-2 rounded-lg">
          Score: <span className="text-indigo-600 dark:text-indigo-400">{currentScore}</span>
        </div>
        
        {controls && (
          <div className="w-full mb-6 relative z-50">
            {controls}
          </div>
        )}

        <div className="w-full flex justify-center relative min-h-[300px]">
          {children}
          
          {gameStarted === false && onStart && (
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center rounded-xl z-40">
              <h3 className="text-4xl font-black text-white mb-6 drop-shadow-lg tracking-wider">READY?</h3>
              <button 
                onClick={onStart}
                className="px-12 py-4 bg-gradient-to-r from-green-400 to-green-600 hover:from-green-500 hover:to-green-700 text-white text-2xl font-black rounded-full shadow-[0_0_20px_rgba(74,222,128,0.5)] transition transform hover:scale-110"
              >
                PLAY NOW
              </button>
            </div>
          )}
          
          {gameOver && (
            <div className="absolute inset-0 bg-black/50 backdrop-blur-sm flex flex-col items-center justify-center rounded-xl z-50">
              <h3 className="text-4xl font-black text-white mb-4 drop-shadow-lg">Game Over!</h3>
              <p className="text-xl text-white mb-6">Final Score: {currentScore}</p>
              <button 
                onClick={onRestart}
                className="px-8 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-full shadow-lg transition transform hover:scale-105"
              >
                Play Again
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Leaderboard Sidebar */}
      <div className="w-full lg:w-80 bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-xl h-fit">
        <h3 className="text-2xl font-bold mb-6 text-center text-indigo-600 dark:text-indigo-400">Leaderboard</h3>
        {leaderboard.length === 0 ? (
          <p className="text-center text-gray-500">No scores yet</p>
        ) : (
          <ul className="space-y-3">
            {leaderboard.map((entry, idx) => (
              <li key={entry._id} className="flex justify-between items-center p-3 rounded-lg bg-gray-50 dark:bg-gray-700">
                <span className="font-semibold flex items-center">
                  <span className={`w-6 text-center mr-2 ${idx === 0 ? 'text-yellow-500' : idx === 1 ? 'text-gray-400' : idx === 2 ? 'text-amber-600' : ''}`}>
                    #{idx + 1}
                  </span>
                  {entry.userId?.username || 'Unknown'}
                </span>
                <span className="font-bold text-indigo-600 dark:text-indigo-400">{entry.score}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
