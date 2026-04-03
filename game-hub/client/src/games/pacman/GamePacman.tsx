import { useEffect, useRef, useState, useCallback } from 'react';
import GameLayout from '../../components/GameLayout';
import { api } from '../../lib/axios';

const TILE_SIZE = 20;
const MAP = [
  "1111111111111111111",
  "1........1........1",
  "1.11.111.1.111.11.1",
  "1o11.111.1.111.11o1",
  "1.11.111.1.111.11.1",
  "1.................1",
  "1.11.1.11111.1.11.1",
  "1....1...1...1....1",
  "1111.111 1 111.1111",
  "   1.1       1.1   ",
  "1111.1 11g11 1.1111",
  ".... . 1   1 . ....",
  "1111.1 11111 1.1111",
  "   1.1       1.1   ",
  "1111.1 11111 1.1111",
  "1........1........1",
  "1.11.111.1.111.11.1",
  "1o.1.....p.....1.o1",
  "11.1.1.11111.1.1.11",
  "1....1...1...1....1",
  "1111111111111111111"
];

const ROWS = MAP.length;
const COLS = MAP[0].length;
const WIDTH = COLS * TILE_SIZE;
const HEIGHT = ROWS * TILE_SIZE;

export default function GamePacman() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);
  const requestRef = useRef<number>(0);
  
  // Game State
  const stateRef = useRef({
    grid: MAP.map(row => row.split('')),
    pacman: { r: 17, c: 9, dr: 0, dc: 0, nextDr: 0, nextDc: 0, rPos: 17 * TILE_SIZE, cPos: 9 * TILE_SIZE },
    ghosts: [{ r: 10, c: 9, dr: -1, dc: 0, rPos: 10 * TILE_SIZE, cPos: 9 * TILE_SIZE, color: 'red' }],
    dotsLeft: 0,
  });

  const initGame = useCallback(() => {
    let dots = 0;
    const newGrid = MAP.map((row, r) => {
      const arr = row.split('');
      for (const char of arr) {
        if (char === '.' || char === 'o') dots++;
      }
      return arr;
    });

    stateRef.current = {
      grid: newGrid,
      pacman: { r: 17, c: 9, dr: 0, dc: 0, nextDr: 0, nextDc: 0, rPos: 17 * TILE_SIZE, cPos: 9 * TILE_SIZE },
      ghosts: [{ r: 10, c: 9, dr: -1, dc: 0, rPos: 10 * TILE_SIZE, cPos: 9 * TILE_SIZE, color: 'red' }],
      dotsLeft: dots,
    };
    setScore(0);
    setGameOver(false);
    setGameStarted(false);
  }, []);

  const update = useCallback(() => {
    const s = stateRef.current;
    if (s.dotsLeft === 0) {
      setGameOver(true);
      return;
    }

    // Move Pacman
    const speed = 2;
    const p = s.pacman;
    
    // Try applying next direction if perfectly aligned in grid
    if (p.rPos % TILE_SIZE === 0 && p.cPos % TILE_SIZE === 0) {
      p.r = Math.floor(p.rPos / TILE_SIZE);
      p.c = Math.floor(p.cPos / TILE_SIZE);
      
      const tryR = p.r + p.nextDr;
      const tryC = p.c + p.nextDc;
      
      // Wrapping
      let cSafe = tryC;
      if (cSafe < 0) cSafe = COLS - 1;
      if (cSafe >= COLS) cSafe = 0;
      
      if (s.grid[tryR] && s.grid[tryR][cSafe] !== '1') {
        p.dr = p.nextDr;
        p.dc = p.nextDc;
      }
      
      // Stop if hitting wall in current direction
      let nextR = p.r + p.dr;
      let nextC = p.c + p.dc;
      if (nextC < 0) nextC = COLS - 1;
      if (nextC >= COLS) nextC = 0;

      if (s.grid[nextR] && s.grid[nextR][nextC] === '1') {
        p.dr = 0;
        p.dc = 0;
      }
    }

    p.rPos += p.dr * speed;
    p.cPos += p.dc * speed;
    
    // Wrap around visually
    if (p.cPos < -TILE_SIZE/2) p.cPos = WIDTH;
    if (p.cPos > WIDTH) p.cPos = -TILE_SIZE/2;

    // Eat dots
    const cx = Math.floor((p.cPos + TILE_SIZE/2) / TILE_SIZE);
    const ry = Math.floor((p.rPos + TILE_SIZE/2) / TILE_SIZE);
    if (s.grid[ry] && cx >= 0 && cx < COLS) {
      if (s.grid[ry][cx] === '.') {
        s.grid[ry][cx] = ' ';
        s.dotsLeft--;
        setScore(sc => sc + 10);
      } else if (s.grid[ry][cx] === 'o') {
        s.grid[ry][cx] = ' ';
        s.dotsLeft--;
        setScore(sc => sc + 50);
      }
    }

    // Move Ghosts (very basic random AI)
    s.ghosts.forEach(g => {
      if (g.rPos % TILE_SIZE === 0 && g.cPos % TILE_SIZE === 0) {
        g.r = Math.floor(g.rPos / TILE_SIZE);
        g.c = Math.floor(g.cPos / TILE_SIZE);
        
        const possibleDirs = [
          {dr: -1, dc: 0}, {dr: 1, dc: 0}, {dr: 0, dc: -1}, {dr: 0, dc: 1}
        ].filter(d => {
          // don't reverse
          if (d.dr === -g.dr && d.dc === -g.dc) return false;
          const nr = g.r + d.dr;
          const nc = g.c + d.dc;
          return s.grid[nr] && s.grid[nr][nc] !== '1';
        });

        if (possibleDirs.length > 0) {
          const dir = possibleDirs[Math.floor(Math.random() * possibleDirs.length)];
          g.dr = dir.dr;
          g.dc = dir.dc;
        } else {
          // Reverse if stuck
          g.dr = -g.dr;
          g.dc = -g.dc;
        }
      }
      g.rPos += g.dr * speed;
      g.cPos += g.dc * speed;
      
      // Collision
      const dx = Math.abs(p.cPos - g.cPos);
      const dy = Math.abs(p.rPos - g.rPos);
      if (dx < TILE_SIZE/2 && dy < TILE_SIZE/2) {
        setGameOver(true);
      }
    });

  }, []);

  const draw = useCallback((ctx: CanvasRenderingContext2D) => {
    const s = stateRef.current;
    ctx.fillStyle = '#111827';
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    // Draw Map
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const char = s.grid[r][c];
        const x = c * TILE_SIZE;
        const y = r * TILE_SIZE;

        if (char === '1') {
          ctx.fillStyle = '#1e3a8a';
          ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
          ctx.strokeStyle = '#3b82f6';
          ctx.strokeRect(x, y, TILE_SIZE, TILE_SIZE);
        } else if (char === '.') {
          ctx.fillStyle = '#fef08a';
          ctx.beginPath();
          ctx.arc(x + TILE_SIZE/2, y + TILE_SIZE/2, 2, 0, Math.PI * 2);
          ctx.fill();
        } else if (char === 'o') {
          ctx.fillStyle = '#fef08a';
          ctx.beginPath();
          ctx.arc(x + TILE_SIZE/2, y + TILE_SIZE/2, 6, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // Draw Pacman
    const p = s.pacman;
    ctx.fillStyle = '#eab308';
    ctx.beginPath();
    const angle = p.dr === 1 ? Math.PI/2 : p.dr === -1 ? -Math.PI/2 : p.dc === -1 ? Math.PI : 0;
    const mouthOpen = Math.sin(Date.now() / 100) * 0.25 + 0.25;
    ctx.arc(p.cPos + TILE_SIZE/2, p.rPos + TILE_SIZE/2, TILE_SIZE/2 - 2, angle + mouthOpen, angle + 2*Math.PI - mouthOpen);
    ctx.lineTo(p.cPos + TILE_SIZE/2, p.rPos + TILE_SIZE/2);
    ctx.fill();

    // Draw Ghosts
    s.ghosts.forEach(g => {
      ctx.fillStyle = g.color;
      ctx.beginPath();
      ctx.arc(g.cPos + TILE_SIZE/2, g.rPos + TILE_SIZE/2, TILE_SIZE/2 - 2, Math.PI, 0);
      ctx.lineTo(g.cPos + TILE_SIZE - 2, g.rPos + TILE_SIZE - 2);
      ctx.lineTo(g.cPos + TILE_SIZE/2, g.rPos + TILE_SIZE/2 + 2);
      ctx.lineTo(g.cPos + 2, g.rPos + TILE_SIZE - 2);
      ctx.fill();
    });

  }, []);

  const gameLoop = useCallback(() => {
    if (!gameOver && gameStarted) {
      update();
    }
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) draw(ctx);
    }
    requestRef.current = requestAnimationFrame(gameLoop);
  }, [update, draw, gameOver, gameStarted]);

  useEffect(() => {
    initGame();
  }, [initGame]);

  useEffect(() => {
    requestRef.current = requestAnimationFrame(gameLoop);
    return () => cancelAnimationFrame(requestRef.current!);
  }, [gameLoop]);

  useEffect(() => {
    if (!gameStarted || gameOver) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) e.preventDefault();
      const p = stateRef.current.pacman;
      if (e.key === 'ArrowUp') { p.nextDr = -1; p.nextDc = 0; }
      if (e.key === 'ArrowDown') { p.nextDr = 1; p.nextDc = 0; }
      if (e.key === 'ArrowLeft') { p.nextDr = 0; p.nextDc = -1; }
      if (e.key === 'ArrowRight') { p.nextDr = 0; p.nextDc = 1; }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameStarted, gameOver]);

  return (
    <GameLayout 
      title="Pacman" 
      gameName="pacman" 
      currentScore={score} 
      gameOver={gameOver}
      gameStarted={gameStarted}
      onStart={() => setGameStarted(true)}
      onRestart={initGame}
    >
      <div className="bg-gray-900 border-4 border-blue-900 rounded-lg overflow-hidden shadow-2xl">
        <canvas 
          ref={canvasRef} 
          width={WIDTH} 
          height={HEIGHT} 
          className="block w-full max-w-[500px]"
        />
      </div>
      <div className="absolute -bottom-12 text-sm text-gray-500 font-medium">
        Use Arrow Keys to move
      </div>
    </GameLayout>
  );
}
