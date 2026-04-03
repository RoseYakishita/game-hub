import { useState, useEffect, useCallback } from 'react';
import GameLayout from '../../components/GameLayout';
import { motion, AnimatePresence } from 'framer-motion';

import { api } from '../../lib/axios';

const GRID_SIZE = 4;

// Helper to get color based on tile value
const getTileColor = (val: number) => {
  const colors: Record<number, string> = {
    0: 'bg-gray-200 dark:bg-gray-700',
    2: 'bg-orange-100 text-gray-800',
    4: 'bg-orange-200 text-gray-800',
    8: 'bg-orange-300 text-white',
    16: 'bg-orange-400 text-white',
    32: 'bg-orange-500 text-white',
    64: 'bg-orange-600 text-white',
    128: 'bg-red-400 text-white',
    256: 'bg-red-500 text-white',
    512: 'bg-red-600 text-white',
    1024: 'bg-yellow-400 text-white shadow-[0_0_10px_#facc15]',
    2048: 'bg-yellow-500 text-white shadow-[0_0_15px_#eab308]',
  };
  return colors[val] || 'bg-gray-900 text-white';
};

export default function Game2048() {
  const [grid, setGrid] = useState<number[][]>([]);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);

  // Initialize
  const initGame = useCallback(() => {
    let newGrid = Array.from({ length: GRID_SIZE }, () => Array(GRID_SIZE).fill(0));
    newGrid = addRandomTile(newGrid);
    newGrid = addRandomTile(newGrid);
    setGrid(newGrid);
    setScore(0);
    setGameOver(false);
    setGameStarted(false);
  }, []);

  useEffect(() => {
    initGame();
  }, [initGame]);

  const addRandomTile = (currentGrid: number[][]) => {
    const emptyCells = [];
    for (let r = 0; r < GRID_SIZE; r++) {
      for (let c = 0; c < GRID_SIZE; c++) {
        if (currentGrid[r][c] === 0) emptyCells.push({ r, c });
      }
    }
    if (emptyCells.length === 0) return currentGrid;
    const { r, c } = emptyCells[Math.floor(Math.random() * emptyCells.length)];
    const newGrid = currentGrid.map(row => [...row]);
    newGrid[r][c] = Math.random() < 0.9 ? 2 : 4;
    return newGrid;
  };

  const moveLeft = (currentGrid: number[][]) => {
    let moved = false;
    let points = 0;
    const newGrid = currentGrid.map(row => {
      let filtered = row.filter(val => val !== 0);
      for (let i = 0; i < filtered.length - 1; i++) {
        if (filtered[i] !== 0 && filtered[i] === filtered[i + 1]) {
          filtered[i] *= 2;
          points += filtered[i];
          filtered[i + 1] = 0;
          moved = true;
        }
      }
      filtered = filtered.filter(val => val !== 0);
      while (filtered.length < GRID_SIZE) filtered.push(0);
      if (filtered.join(',') !== row.join(',')) moved = true;
      return filtered;
    });
    return { newGrid, moved, points };
  };

  const rotateRight = (matrix: number[][]) => {
    const result = Array.from({ length: GRID_SIZE }, () => Array(GRID_SIZE).fill(0));
    for (let r = 0; r < GRID_SIZE; r++) {
      for (let c = 0; c < GRID_SIZE; c++) {
        result[c][GRID_SIZE - 1 - r] = matrix[r][c];
      }
    }
    return result;
  };

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (gameOver) return;
    
    let currentGrid = [...grid];
    let moved = false;
    let points = 0;

    if (e.key === 'ArrowLeft') {
      const res = moveLeft(currentGrid);
      currentGrid = res.newGrid; moved = res.moved; points = res.points;
    } else if (e.key === 'ArrowRight') {
      let rot = rotateRight(rotateRight(currentGrid));
      const res = moveLeft(rot);
      currentGrid = rotateRight(rotateRight(res.newGrid));
      moved = res.moved; points = res.points;
    } else if (e.key === 'ArrowUp') {
      let rot = rotateRight(rotateRight(rotateRight(currentGrid)));
      const res = moveLeft(rot);
      currentGrid = rotateRight(res.newGrid);
      moved = res.moved; points = res.points;
    } else if (e.key === 'ArrowDown') {
      let rot = rotateRight(currentGrid);
      const res = moveLeft(rot);
      currentGrid = rotateRight(rotateRight(rotateRight(res.newGrid)));
      moved = res.moved; points = res.points;
    }

    if (moved) {
      const finalGrid = addRandomTile(currentGrid);
      setGrid(finalGrid);
      setScore(s => s + points);
      checkGameOver(finalGrid);
    }
  }, [grid, gameOver]);

  useEffect(() => {
    if (!gameStarted || gameOver) return;
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown, gameStarted, gameOver]);

  const checkGameOver = (currentGrid: number[][]) => {
    // Check for 0
    for (let r = 0; r < GRID_SIZE; r++) {
      for (let c = 0; c < GRID_SIZE; c++) {
        if (currentGrid[r][c] === 0) return;
      }
    }
    // Check horizontal merges
    for (let r = 0; r < GRID_SIZE; r++) {
      for (let c = 0; c < GRID_SIZE - 1; c++) {
        if (currentGrid[r][c] === currentGrid[r][c + 1]) return;
      }
    }
    // Check vertical merges
    for (let c = 0; c < GRID_SIZE; c++) {
      for (let r = 0; r < GRID_SIZE - 1; r++) {
        if (currentGrid[r][c] === currentGrid[r + 1][c]) return;
      }
    }
    setGameOver(true);
  };

  return (
    <GameLayout 
      title="2048" 
      gameName="2048" 
      currentScore={score} 
      gameOver={gameOver}
      gameStarted={gameStarted}
      onStart={() => setGameStarted(true)}
      onRestart={initGame}
    >
      <div className="bg-gray-300 dark:bg-gray-600 p-3 rounded-xl shadow-inner inline-block select-none touch-none">
        <div className="grid grid-cols-4 gap-3">
          {grid.map((row, rIdx) => 
            row.map((cell, cIdx) => (
              <div 
                key={`${rIdx}-${cIdx}`}
                className="w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 rounded-lg relative"
              >
                {/* Background Empty Cell */}
                <div className="absolute inset-0 bg-gray-200 dark:bg-gray-700 rounded-lg"></div>
                
                {/* Animated Tile */}
                <AnimatePresence>
                  {cell !== 0 && (
                    <motion.div
                      key={`${rIdx}-${cIdx}-${cell}`}
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: 'spring', stiffness: 200, damping: 20 }}
                      className={`absolute inset-0 flex items-center justify-center font-bold text-2xl sm:text-3xl rounded-lg ${getTileColor(cell)}`}
                    >
                      {cell}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))
          )}
        </div>
      </div>
      
      {/* Mobile controls visual hint */}
      <div className="absolute -bottom-12 text-sm text-gray-500">
        Use Arrow Keys to play
      </div>
    </GameLayout>
  );
}
