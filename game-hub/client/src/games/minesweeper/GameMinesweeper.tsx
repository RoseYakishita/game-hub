import { useState, useEffect, useCallback } from 'react';
import GameLayout from '../../components/GameLayout';
import { Flag, Bomb, ShieldAlert } from 'lucide-react';

type Cell = {
  r: number;
  c: number;
  isMine: boolean;
  isRevealed: boolean;
  isFlagged: boolean;
  neighborMines: number;
};

const getGridParams = (mode: string) => {
  if (mode === 'Easy') return { size: 8, mines: 10 };
  if (mode === 'Medium') return { size: 12, mines: 20 };
  return { size: 16, mines: 40 }; // Hard
};

export default function GameMinesweeper() {
  const [mode, setMode] = useState<string>('Easy');
  const { size, mines } = getGridParams(mode);

  const [grid, setGrid] = useState<Cell[][]>([]);
  const [gameOver, setGameOver] = useState<boolean>(false);
  const [gameWon, setGameWon] = useState<boolean>(false);
  const [score, setScore] = useState<number>(0);
  const [minesLeft, setMinesLeft] = useState<number>(0);
  const [firstClick, setFirstClick] = useState<boolean>(true);
  const [gameStarted, setGameStarted] = useState<boolean>(false);

  // Initialize empty grid without mines
  const initEmptyGrid = useCallback(() => {
    const { size, mines } = getGridParams(mode);
    const emptyGrid: Cell[][] = Array.from({ length: size }, (_, r) => 
      Array.from({ length: size }, (_, c) => ({
        r, c, isMine: false, isRevealed: false, isFlagged: false, neighborMines: 0
      }))
    );
    setGrid(emptyGrid);
    setGameOver(false);
    setGameWon(false);
    setScore(0);
    setMinesLeft(mines);
    setFirstClick(true);
    setGameStarted(false);
  }, [mode]);

  useEffect(() => {
    initEmptyGrid();
  }, [initEmptyGrid]);

  const generateBoard = (firstClickR: number, firstClickC: number) => {
    const board = grid.map(row => row.map(cell => ({ ...cell })));
    
    let minesPlaced = 0;
    while (minesPlaced < mines) {
      const r = Math.floor(Math.random() * size);
      const c = Math.floor(Math.random() * size);
      
      // Prevent mines from generating on the very first click or immediately adjacent
      const isSafeZone = Math.abs(r - firstClickR) <= 1 && Math.abs(c - firstClickC) <= 1;
      
      if (!board[r][c].isMine && !isSafeZone) {
        board[r][c].isMine = true;
        minesPlaced++;
      }
    }

    // Calculate neighbors
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (!board[r][c].isMine) {
          let count = 0;
          for (let i = -1; i <= 1; i++) {
            for (let j = -1; j <= 1; j++) {
              const nr = r + i, nc = c + j;
              if (nr >= 0 && nr < size && nc >= 0 && nc < size && board[nr][nc].isMine) {
                count++;
              }
            }
          }
          board[r][c].neighborMines = count;
        }
      }
    }
    return board;
  };

  const revealCell = (r: number, c: number) => {
    if (!gameStarted || gameOver || gameWon || grid[r][c].isRevealed || grid[r][c].isFlagged) return;

    let currentGrid = grid;
    if (firstClick) {
      currentGrid = generateBoard(r, c);
      setFirstClick(false);
    }

    const newGrid = currentGrid.map(row => row.map(cell => ({ ...cell })));
    
    // Hit a mine
    if (newGrid[r][c].isMine) {
      // Reveal all mines
      newGrid.forEach(row => row.forEach(cell => {
        if (cell.isMine) cell.isRevealed = true;
      }));
      setGrid(newGrid);
      setGameOver(true);
      return;
    }

    // Flood fill uncover for 0s
    const stack = [[r, c]];
    let revealedCount = 0;
    
    while (stack.length > 0) {
      const [cr, cc] = stack.pop()!;
      if (!newGrid[cr][cc].isRevealed && !newGrid[cr][cc].isFlagged) {
        newGrid[cr][cc].isRevealed = true;
        revealedCount++;
        
        if (newGrid[cr][cc].neighborMines === 0) {
          for (let i = -1; i <= 1; i++) {
            for (let j = -1; j <= 1; j++) {
              const nr = cr + i, nc = cc + j;
              if (nr >= 0 && nr < size && nc >= 0 && nc < size) {
                stack.push([nr, nc]);
              }
            }
          }
        }
      }
    }

    setGrid(newGrid);

    // Check Win
    let totalRevealed = 0;
    newGrid.forEach(row => row.forEach(cell => {
      if (cell.isRevealed) totalRevealed++;
    }));

    // Every correct reveal adds points
    setScore(prev => prev + (revealedCount * (mode === 'Easy' ? 10 : mode === 'Medium' ? 20 : 30)));

    if (totalRevealed === size * size - mines) {
      setGameWon(true);
      setGameOver(true);
      // Win bonus
      setScore(prev => prev + 1000);
      
      // Auto-flag remaining
      const finalGrid = newGrid.map(row => row.map(cell => {
        if (cell.isMine) return { ...cell, isFlagged: true };
        return cell;
      }));
      setGrid(finalGrid);
      setMinesLeft(0);
    }
  };

  const flagCell = (e: React.MouseEvent, r: number, c: number) => {
    e.preventDefault();
    if (!gameStarted || gameOver || gameWon || grid[r][c].isRevealed) return;

    const newGrid = grid.map(row => row.map(cell => ({ ...cell })));
    const cell = newGrid[r][c];

    if (!cell.isFlagged && minesLeft > 0) {
      cell.isFlagged = true;
      setMinesLeft(prev => prev - 1);
    } else if (cell.isFlagged) {
      cell.isFlagged = false;
      setMinesLeft(prev => prev + 1);
    }
    
    setGrid(newGrid);
  };

  const getNumberColor = (num: number) => {
    switch(num) {
      case 1: return 'text-blue-500';
      case 2: return 'text-green-500';
      case 3: return 'text-red-500';
      case 4: return 'text-purple-500';
      case 5: return 'text-amber-600';
      case 6: return 'text-cyan-600';
      case 7: return 'text-gray-900 dark:text-gray-100';
      case 8: return 'text-gray-600 dark:text-gray-400';
      default: return '';
    }
  };

  const controls = (
    <div className="flex flex-wrap gap-4 w-full justify-center items-center bg-gray-100 dark:bg-gray-800 p-4 rounded-xl border border-gray-200 dark:border-gray-700">
      <select 
        className="px-4 py-2 rounded-lg border dark:bg-gray-700 dark:border-gray-600 outline-none font-semibold text-gray-700 dark:text-gray-200"
        value={mode}
        onChange={e => setMode(e.target.value)}
      >
        <option value="Easy">Easy (8x8)</option>
        <option value="Medium">Medium (12x12)</option>
        <option value="Hard">Hard (16x16)</option>
      </select>

      <div className="flex items-center space-x-2 bg-red-100 dark:bg-red-900/40 px-4 py-2 rounded-lg">
        <Flag className="w-5 h-5 text-red-600 dark:text-red-400" />
        <span className="font-bold text-red-700 dark:text-red-400 text-lg">{String(minesLeft).padStart(2, '0')}</span>
      </div>

      <button 
        onClick={initEmptyGrid} 
        className="px-5 py-2 bg-indigo-500 text-white rounded-lg hover:bg-indigo-600 transition tracking-wide font-bold shadow-md hover:shadow-lg"
      >
        {gameOver && !gameWon ? 'Try Again' : gameWon ? 'Play Again' : 'Restart'}
      </button>
    </div>
  );

  return (
    <GameLayout 
      title="Minesweeper" 
      gameName="minesweeper" 
      currentScore={score} 
      gameOver={gameOver}
      gameStarted={gameStarted}
      onStart={() => setGameStarted(true)}
      onRestart={initEmptyGrid}
      controls={controls}
    >
      <div className="flex flex-col items-center select-none">
        
        {/* Win / Loss Status */}
        {gameOver && (
          <div className={`mb-6 p-4 rounded-xl text-center w-full max-w-sm ${gameWon ? 'bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-400' : 'bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-400'}`}>
            <h2 className="text-2xl font-black mb-1 flex justify-center items-center gap-2">
              {gameWon ? <><Flag className="w-6 h-6"/> You Win!</> : <><Bomb className="w-6 h-6"/> Mine Hit!</>}
            </h2>
            <p className="font-medium">Final Score: {score}</p>
          </div>
        )}

        {/* Grid */}
        <div 
          className="grid gap-1 bg-gray-300 dark:bg-gray-950 p-2 rounded-lg shadow-inner w-fit mx-auto"
          style={{ gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))` }}
          onContextMenu={(e) => e.preventDefault()}
        >
          {grid.map((row, rIdx) => 
            row.map((cell, cIdx) => (
              <div 
                key={`${rIdx}-${cIdx}`}
                onClick={() => revealCell(rIdx, cIdx)}
                onContextMenu={(e) => flagCell(e, rIdx, cIdx)}
                className={`flex items-center justify-center font-bold text-lg md:text-xl transition-all duration-150 cursor-pointer rounded-sm
                  ${mode === 'Hard' ? 'w-6 h-6 sm:w-8 sm:h-8' : mode === 'Medium' ? 'w-8 h-8 sm:w-10 sm:h-10' : 'w-10 h-10 sm:w-12 sm:h-12'}
                  ${cell.isRevealed 
                    ? cell.isMine 
                      ? 'bg-red-500 text-white shadow-[inset_0_0_10px_rgba(0,0,0,0.5)]' 
                      : 'bg-gray-100 dark:bg-gray-800 shadow-[inset_0_0_4px_rgba(0,0,0,0.1)]' 
                    : cell.isFlagged 
                      ? 'bg-indigo-200 dark:bg-indigo-800/80 shadow-[inset_0_-3px_0_rgba(0,0,0,0.15)] hover:bg-indigo-300 dark:hover:bg-indigo-700' 
                      : 'bg-white dark:bg-gray-700 shadow-[inset_0_-3px_0_rgba(0,0,0,0.15)] hover:bg-gray-100 dark:hover:bg-gray-600'}
                `}
              >
                {cell.isRevealed ? (
                  cell.isMine ? <Bomb className="w-4 h-4 md:w-5 md:h-5" /> : 
                  (cell.neighborMines > 0 ? <span className={getNumberColor(cell.neighborMines)}>{cell.neighborMines}</span> : '')
                ) : cell.isFlagged ? (
                  <Flag className="w-4 h-4 md:w-5 md:h-5 text-red-500 dark:text-red-400" />
                ) : ''}
              </div>
            ))
          )}
        </div>

        <p className="mt-8 text-sm text-gray-500 dark:text-gray-400 text-center flex items-center gap-2">
          <ShieldAlert className="w-4 h-4"/> 
          Left click to reveal. Right-click or Long-press to flag mines.
        </p>

      </div>
    </GameLayout>
  );
}
