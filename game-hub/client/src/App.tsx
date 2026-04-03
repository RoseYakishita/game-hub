import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';
import Game2048 from './games/2048/Game2048';
import GameSnake from './games/snake/GameSnake';
import GamePacman from './games/pacman/GamePacman';
import GameSudoku from './games/sudoku/GameSudoku';
import GameMinesweeper from './games/minesweeper/GameMinesweeper';
import { useAuthStore } from './store/useAuthStore';

function App() {
  const token = useAuthStore(state => state.token);

  return (
    <Router>
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-grow container mx-auto px-4 py-8">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={!token ? <Login /> : <Navigate to="/" />} />
            <Route path="/register" element={!token ? <Register /> : <Navigate to="/" />} />
            <Route path="/profile" element={token ? <Profile /> : <Navigate to="/login" />} />
            <Route path="/game/2048" element={<Game2048 />} />
            <Route path="/game/snake" element={<GameSnake />} />
            <Route path="/game/pacman" element={<GamePacman />} />
            <Route path="/game/sudoku" element={<GameSudoku />} />
            <Route path="/game/minesweeper" element={<GameMinesweeper />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
