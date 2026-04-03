import { useState, useEffect, useCallback } from 'react';
import GameLayout from '../../components/GameLayout';

const getGridParams = (mode: string) => {
  if (mode === 'Easy') return { size: 4, boxR: 2, boxC: 2 };
  if (mode === 'Medium') return { size: 6, boxR: 2, boxC: 3 };
  return { size: 9, boxR: 3, boxC: 3 };
};

const generateEmptyGrid = (size: number) => Array.from({ length: size }, () => Array(size).fill(0));

const isValid = (grid: number[][], r: number, c: number, k: number, size: number, boxR: number, boxC: number) => {
    for (let i = 0; i < size; i++) {
        if (grid[r][i] === k || grid[i][c] === k) return false;
    }
    const boxRowStart = Math.floor(r / boxR) * boxR;
    const boxColStart = Math.floor(c / boxC) * boxC;
    for (let i = 0; i < boxR; i++) {
        for (let j = 0; j < boxC; j++) {
            if (grid[boxRowStart + i][boxColStart + j] === k) return false;
        }
    }
    return true;
};

const solveSudoku = (grid: number[][], size: number, boxR: number, boxC: number) => {
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (grid[r][c] === 0) {
        const nums = Array.from({length: size}, (_, i) => i + 1).sort(() => Math.random() - 0.5);
        for (let k of nums) {
          if (isValid(grid, r, c, k, size, boxR, boxC)) {
            grid[r][c] = k;
            if (solveSudoku(grid, size, boxR, boxC)) return true;
            grid[r][c] = 0;
          }
        }
        return false;
      }
    }
  }
  return true;
};

export default function GameSudoku() {
  const [mode, setMode] = useState<string>('Easy');
  const [level, setLevel] = useState<number>(1);
  const { size } = getGridParams(mode);

  const [grid, setGrid] = useState<number[][]>(generateEmptyGrid(4));
  const [initialGrid, setInitialGrid] = useState<number[][]>(generateEmptyGrid(4));
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [selectedCell, setSelectedCell] = useState<{r: number, c: number} | null>(null);
  const [timeLeft, setTimeLeft] = useState(0);
  const [timerActive, setTimerActive] = useState(false);
  const [levelTransition, setLevelTransition] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);

  const getTimeLimit = (m: string, l: number) => {
    if (m === 'Easy') return 180 + (l - 1) * 15; // 3 min to 5m15s
    if (m === 'Medium') return 300 + (l - 1) * 30; // 5 min to 9m30s
    if (m === 'Hard') return 600 + (l - 1) * 60; // 10 min to 19m
    return 300;
  };

  const getRemovals = (m: string, l: number, s: number) => {
    const total = s * s;
    let basePercent = 0.3; // 30% empty
    let maxPercent = 0.65; // 65% empty
    const percent = basePercent + ((l - 1) / 9) * (maxPercent - basePercent);
    return Math.floor(total * percent);
  };

  const initGame = useCallback(() => {
    const { size, boxR, boxC } = getGridParams(mode);
    let board = generateEmptyGrid(size);
    solveSudoku(board, size, boxR, boxC);
    
    let removals = getRemovals(mode, level, size);
    while(removals > 0) {
      const r = Math.floor(Math.random() * size);
      const c = Math.floor(Math.random() * size);
      if (board[r][c] !== 0) {
        board[r][c] = 0;
        removals--;
      }
    }
    
    const initial = board.map(row => [...row]);
    setInitialGrid(initial);
    setGrid(board.map(row => [...row]));
    // Don't reset score here because score accumulates across auto-advancing levels unless it's a manual restart
    if (gameOver || Number.isNaN(score)) {
       setScore(0);
    }
    setGameOver(false);
    setSelectedCell(null);
    setLevelTransition(false);
    setGameStarted(false);
    
    // Timer setup
    setTimeLeft(getTimeLimit(mode, level));
    setTimerActive(false);
  }, [mode, level]);

  useEffect(() => {
    initGame();
    // When mode changes manually, reset score
  }, [initGame]);

  // Handle Score reset explicitly on manual Game restarts
  const handleManualRestart = () => {
    setScore(0);
    initGame();
  };

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (timerActive && timeLeft > 0 && !levelTransition && !gameOver && gameStarted) {
      interval = setInterval(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && timerActive && !levelTransition && !gameOver && gameStarted) {
      setGameOver(true);
      setTimerActive(false);
    }
    return () => clearInterval(interval);
  }, [timerActive, timeLeft, levelTransition, gameOver, gameStarted]);

  const handleInput = (num: number) => {
    if (gameOver || !selectedCell || !gameStarted) return;
    const { r, c } = selectedCell;
    if (initialGrid[r][c] !== 0) return;

    const newGrid = grid.map(row => [...row]);
    newGrid[r][c] = num;
    setGrid(newGrid);

    const isFull = newGrid.every(row => row.every(cell => cell !== 0));
    if (isFull) {
      let win = true;
      const { size, boxR, boxC } = getGridParams(mode);
      for(let i=0; i<size; i++) {
        for(let j=0; j<size; j++) {
          const val = newGrid[i][j];
          newGrid[i][j] = 0;
          if (!isValid(newGrid, i, j, val, size, boxR, boxC)) win = false;
          newGrid[i][j] = val;
        }
      }
      if (win) {
        setTimerActive(false);
        const basePoints = getRemovals(mode, level, size) * 10;
        const timeBonus = timeLeft * 5;
        setScore(prev => prev + basePoints + timeBonus);

        if (level < 10) {
          setLevelTransition(true);
          setTimeout(() => {
            setLevel(prev => prev + 1);
          }, 1500);
        } else {
          setGameOver(true);
        }
      }
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const { size } = getGridParams(mode);
      if (e.key >= '1' && e.key <= size.toString()) {
        handleInput(parseInt(e.key));
      } else if (e.key === 'Backspace' || e.key === 'Delete') {
        handleInput(0);
      } else if (selectedCell && ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault();
        let { r, c } = selectedCell;
        if (e.key === 'ArrowUp') r = Math.max(0, r - 1);
        if (e.key === 'ArrowDown') r = Math.min(size - 1, r + 1);
        if (e.key === 'ArrowLeft') c = Math.max(0, c - 1);
        if (e.key === 'ArrowRight') c = Math.min(size - 1, c + 1);
        setSelectedCell({ r, c });
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [grid, selectedCell, gameOver, mode]);

  const getCellSizeClass = () => {
    if (mode === 'Easy') return 'w-10 h-10 sm:w-14 sm:h-14 md:w-16 md:h-16 text-xl sm:text-3xl font-black';
    if (mode === 'Medium') return 'w-10 h-10 sm:w-12 sm:h-12 md:w-14 md:h-14 text-lg sm:text-2xl font-bold';
    return 'w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 text-base sm:text-xl font-semibold'; // Hard
  };

  const { boxR, boxC } = getGridParams(mode);

  const controls = (
    <div className="flex flex-wrap gap-2 w-full justify-center bg-gray-100 dark:bg-gray-800 p-4 rounded-xl border border-gray-200 dark:border-gray-700">
      <select 
        className="px-4 py-2 rounded-lg border dark:bg-gray-700 dark:border-gray-600 outline-none font-semibold text-gray-700 dark:text-gray-200"
        value={mode}
        onChange={e => setMode(e.target.value)}
      >
        <option value="Easy">Easy</option>
        <option value="Medium">Medium</option>
        <option value="Hard">Hard</option>
      </select>
      <select 
        className="px-4 py-2 rounded-lg border dark:bg-gray-700 dark:border-gray-600 outline-none font-semibold text-gray-700 dark:text-gray-200"
        value={level}
        onChange={e => setLevel(Number(e.target.value))}
      >
        {[1,2,3,4,5,6,7,8,9,10].map(lvl => (
          <option key={lvl} value={lvl}>Level {lvl}</option>
        ))}
      </select>
      <div className="flex items-center justify-center bg-gray-900 text-white font-mono text-xl px-4 py-2 rounded-lg border-2 border-gray-700 w-[100px]">
        {Math.floor(timeLeft / 60).toString().padStart(2, '0')}:{(timeLeft % 60).toString().padStart(2, '0')}
      </div>
      <button onClick={handleManualRestart} className="px-5 py-2 bg-indigo-500 text-white rounded-lg hover:bg-indigo-600 transition tracking-wide font-bold shadow-md hover:shadow-lg">
        New Game
      </button>
    </div>
  );

  return (
    <GameLayout 
      title="Sudoku" 
      gameName="sudoku" 
      currentScore={score} 
      gameOver={gameOver}
      gameStarted={gameStarted}
      onStart={() => {
        setGameStarted(true);
        setTimerActive(true);
      }}
      onRestart={handleManualRestart}
      controls={controls}
    >
      <div className="flex flex-col items-center">
        
        <div 
          className="grid gap-[1px] bg-gray-400 dark:bg-gray-900 border-[3px] border-gray-600 w-fit relative"
          style={{ gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))` }}
        >
          {levelTransition && (
            <div className="absolute inset-0 z-20 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center rounded-sm">
              <span className="text-4xl font-black text-green-400 drop-shadow-md">LEVEL CLEARED!</span>
              <span className="text-white mt-2 font-bold">+Time Bonus</span>
            </div>
          )}
          {grid.map((row, rIdx) => 
            row.map((cell, cIdx) => {
              const isSelected = selectedCell?.r === rIdx && selectedCell?.c === cIdx;
              const isInitial = initialGrid && initialGrid[rIdx] && initialGrid[rIdx][cIdx] !== 0;
              const rightBorder = (cIdx + 1) % boxC === 0 && cIdx !== size - 1 ? 'border-r-[3px] border-gray-600' : '';
              const bottomBorder = (rIdx + 1) % boxR === 0 && rIdx !== size - 1 ? 'border-b-[3px] border-gray-600' : '';

              return (
                <div 
                  key={`${rIdx}-${cIdx}`}
                  onClick={() => setSelectedCell({ r: rIdx, c: cIdx })}
                  className={`flex items-center justify-center cursor-pointer transition-colors duration-200 ${getCellSizeClass()} ${rightBorder} ${bottomBorder} ${
                    isSelected ? 'bg-indigo-200 dark:bg-indigo-900/50' : 
                    isInitial ? 'bg-gray-200 dark:bg-gray-700 text-black dark:text-white' : 
                    'bg-white dark:bg-gray-800 text-indigo-600 dark:text-indigo-400'
                  }`}
                >
                  {cell !== 0 ? cell : ''}
                </div>
              )
            })
          )}
        </div>

        <div className="flex flex-wrap gap-2 mt-6 sm:hidden w-full max-w-sm justify-center">
          {Array.from({length: size}, (_, i) => i + 1).map(n => (
            <button 
              key={n}
              onClick={() => handleInput(n)}
              className="w-10 h-10 bg-indigo-100 dark:bg-gray-700 rounded text-xl font-bold flex items-center justify-center text-indigo-700 dark:text-indigo-300"
            >
              {n}
            </button>
          ))}
          <button 
            onClick={() => handleInput(0)}
            className="w-10 h-10 px-2 bg-red-100 dark:bg-red-900/40 rounded text-xs font-bold flex items-center justify-center text-red-700 dark:text-red-400"
          >
            DEL
          </button>
        </div>
      </div>
    </GameLayout>
  );
}
