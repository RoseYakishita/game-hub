import { useState, useEffect, useCallback, useRef } from 'react';
import GameLayout from '../../components/GameLayout';
import { api } from '../../lib/axios';

const GRID_SIZE = 20;
const INITIAL_SPEED = 120;

type Point = { r: number; c: number };

const randomPoint = (): Point => ({
  r: Math.floor(Math.random() * GRID_SIZE),
  c: Math.floor(Math.random() * GRID_SIZE),
});

export default function GameSnake() {
  const [snake, setSnake] = useState<Point[]>([{ r: 10, c: 10 }]);
  const [food, setFood] = useState<Point>({ r: 5, c: 5 });
  const [dir, setDir] = useState<Point>({ r: 0, c: 1 });
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);
  const dirRef = useRef(dir);

  useEffect(() => { dirRef.current = dir; }, [dir]);

  const initGame = useCallback(() => {
    setSnake([{ r: 10, c: 10 }]);
    setFood(randomPoint());
    setDir({ r: 0, c: 1 });
    dirRef.current = { r: 0, c: 1 };
    setScore(0);
    setGameOver(false);
    setGameStarted(false);
  }, []);

  useEffect(() => {
    if (gameOver || !gameStarted) return;
    const moveSnake = () => {
      setSnake(prev => {
        const head = prev[0];
        const newHead = { r: head.r + dirRef.current.r, c: head.c + dirRef.current.c };

        if (newHead.r < 0 || newHead.r >= GRID_SIZE || newHead.c < 0 || newHead.c >= GRID_SIZE) {
          setGameOver(true);
          return prev;
        }
        for (const segment of prev) {
          if (segment.r === newHead.r && segment.c === newHead.c) {
            setGameOver(true);
            return prev;
          }
        }

        const newSnake = [newHead, ...prev];
        if (newHead.r === food.r && newHead.c === food.c) {
          setScore(s => s + 10);
          setFood(randomPoint());
        } else {
          newSnake.pop();
        }
        return newSnake;
      });
    };
    const interval = setInterval(moveSnake, INITIAL_SPEED);
    return () => clearInterval(interval);
  }, [gameOver, food, gameStarted]);

  useEffect(() => {
    if (!gameStarted || gameOver) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) e.preventDefault();
      const currentDir = dirRef.current;
      if (e.key === 'ArrowUp' && currentDir.r !== 1) setDir({ r: -1, c: 0 });
      else if (e.key === 'ArrowDown' && currentDir.r !== -1) setDir({ r: 1, c: 0 });
      else if (e.key === 'ArrowLeft' && currentDir.c !== 1) setDir({ r: 0, c: -1 });
      else if (e.key === 'ArrowRight' && currentDir.c !== -1) setDir({ r: 0, c: 1 });
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameStarted, gameOver]);

  const grid = Array.from({ length: GRID_SIZE }, () => Array(GRID_SIZE).fill(0));
  
  return (
    <GameLayout 
      title="Snake" 
      gameName="snake" 
      currentScore={score} 
      gameOver={gameOver}
      gameStarted={gameStarted}
      onStart={() => setGameStarted(true)}
      onRestart={initGame}
    >
      <div 
        className="bg-green-100 dark:bg-green-950 p-1 sm:p-2 rounded-xl shadow-inner border-4 border-green-800 dark:border-green-700"
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${GRID_SIZE}, minmax(0, 1fr))`,
          width: 'min(100%, 500px)',
          aspectRatio: '1',
          gap: '1px'
        }}
      >
        {grid.map((row, rIdx) => 
          row.map((_, cIdx) => {
            const isHead = snake[0].r === rIdx && snake[0].c === cIdx;
            const isSnake = snake.some(s => s.r === rIdx && s.c === cIdx);
            const isFood = food.r === rIdx && food.c === cIdx;
            
            return (
              <div 
                key={`${rIdx}-${cIdx}`}
                className={`w-full h-full rounded-[2px] ${
                  isHead ? 'bg-green-900 dark:bg-green-500 z-10' :
                  isSnake ? 'bg-green-600 dark:bg-green-600' :
                  isFood ? 'bg-red-500 rounded-full scale-[0.8] shadow-[0_0_10px_red]' :
                  'bg-green-200/50 dark:bg-green-900/50'
                }`}
              />
            )
          })
        )}
      </div>
      <div className="absolute -bottom-12 text-sm text-gray-500 font-medium">
        Use Arrow Keys to move
      </div>
    </GameLayout>
  );
}
