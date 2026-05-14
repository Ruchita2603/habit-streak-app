import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { username, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
      <Link to="/dashboard" className="text-xl font-bold text-green-600">🔥 HabitStreak</Link>
      <div className="flex items-center gap-6">
        <Link to="/dashboard" className="text-gray-600 hover:text-green-600 text-sm font-medium">Dashboard</Link>
        <Link to="/friends" className="text-gray-600 hover:text-green-600 text-sm font-medium">Friends</Link>
        <span className="text-gray-400 text-sm">Hi, {username}</span>
        <button
          onClick={handleLogout}
          className="text-sm text-red-500 hover:text-red-700 font-medium"
        >
          Logout
        </button>
      </div>
    </nav>
  );
}
