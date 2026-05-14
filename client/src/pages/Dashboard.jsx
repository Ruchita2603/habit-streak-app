import { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import useSocket from '../hooks/useSocket';
import Navbar from '../components/Navbar';
import HabitHeatmap from '../components/HabitHeatmap';
import WeeklyChart from '../components/WeeklyChart';

function HabitCard({ habit, onToggle, onDelete }) {
  const [completions, setCompletions] = useState([]);
  const [expanded, setExpanded] = useState(false);
  const { token } = useAuth();

  useEffect(() => {
    if (expanded) {
      axios.get(`${import.meta.env.VITE_API_URL}/habits/${habit.id}/completions`, {
        headers: { Authorization: `Bearer ${token}` }
      }).then(r => setCompletions(r.data));
    }
  }, [expanded, habit.id]);

  return (
    <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-3">
          <button
            onClick={() => onToggle(habit.id)}
            className={`w-8 h-8 rounded-full border-2 flex items-center justify-center transition
              ${habit.completedToday
                ? 'bg-green-500 border-green-500 text-white'
                : 'border-gray-300 hover:border-green-400'}`}
          >
            {habit.completedToday && '✓'}
          </button>
          <div>
            <h3 className="font-semibold text-gray-800">{habit.name}</h3>
            <p className="text-xs text-gray-400">{habit.frequency}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-right">
            <div className="text-lg font-bold text-green-600">🔥 {habit.streak}</div>
            <div className="text-xs text-gray-400">day streak</div>
          </div>
          <button onClick={() => setExpanded(!expanded)} className="text-gray-400 hover:text-gray-600 text-sm">
            {expanded ? '▲' : '▼'}
          </button>
          <button onClick={() => onDelete(habit.id)} className="text-gray-300 hover:text-red-400 text-sm">✕</button>
        </div>
      </div>
      {expanded && (
        <div className="mt-4 pt-4 border-t border-gray-100">
          <p className="text-xs text-gray-500 mb-2 font-medium">Last 90 days</p>
          <HabitHeatmap completions={completions} />
          <div className="mt-4">
            <p className="text-xs text-gray-500 mb-2 font-medium">Completions by day of week</p>
            <WeeklyChart completions={completions} />
          </div>
        </div>
      )}
    </div>
  );
}

export default function Dashboard() {
  const [habits, setHabits] = useState([]);
  const [newHabit, setNewHabit] = useState('');
  const [frequency, setFrequency] = useState('daily');
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const { token } = useAuth();

  const headers = { Authorization: `Bearer ${token}` };

  useSocket(({ message }) => toast(message, { icon: '👋' }));

  useEffect(() => {
    axios.get(`${import.meta.env.VITE_API_URL}/habits`, { headers })
      .then(r => setHabits(r.data))
      .finally(() => setLoading(false));
  }, []);

  const addHabit = async () => {
    if (!newHabit.trim()) return;
    try {
      const { data } = await axios.post(`${import.meta.env.VITE_API_URL}/habits`,
        { name: newHabit, frequency }, { headers });
      setHabits([data, ...habits]);
      setNewHabit('');
      setShowForm(false);
      toast.success('Habit added!');
    } catch {
      toast.error('Failed to add habit');
    }
  };

  const toggleHabit = async (id) => {
    const { data } = await axios.post(
      `${import.meta.env.VITE_API_URL}/habits/${id}/complete`, {}, { headers }
    );
    setHabits(habits.map(h => h.id === id
      ? { ...h, completedToday: data.completed, streak: data.completed ? h.streak + 1 : Math.max(0, h.streak - 1) }
      : h
    ));
  };

  const deleteHabit = async (id) => {
    await axios.delete(`${import.meta.env.VITE_API_URL}/habits/${id}`, { headers });
    setHabits(habits.filter(h => h.id !== id));
    toast.success('Habit deleted');
  };

  const completed = habits.filter(h => h.completedToday).length;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-2xl mx-auto px-4 py-8">
        {/* Summary bar */}
        <div className="bg-green-50 border border-green-100 rounded-2xl p-5 mb-6 flex items-center justify-between">
          <div>
            <p className="text-sm text-green-700 font-medium">Today's Progress</p>
            <p className="text-2xl font-bold text-green-800">{completed} / {habits.length} habits</p>
          </div>
        </div>

        {/* Add habit */}
        <div className="mb-6">
          {!showForm ? (
            <button
              onClick={() => setShowForm(true)}
              className="w-full border-2 border-dashed border-gray-300 rounded-2xl py-4 text-gray-400 hover:border-green-400 hover:text-green-500 transition text-sm font-medium"
            >
              + Add a new habit
            </button>
          ) : (
            <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm">
              <input
                autoFocus
                type="text"
                placeholder="Habit name (e.g. Exercise, Read, Meditate)"
                className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm mb-3 focus:outline-none focus:ring-2 focus:ring-green-500"
                value={newHabit}
                onChange={e => setNewHabit(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && addHabit()}
              />
              <div className="flex items-center gap-3">
                <select
                  className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none"
                  value={frequency}
                  onChange={e => setFrequency(e.target.value)}
                >
                  <option value="daily">Daily</option>
                  <option value="weekly">Weekly</option>
                </select>
                <button onClick={addHabit} className="bg-green-500 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-green-600 transition">
                  Add
                </button>
                <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-600 text-sm">
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Habits list */}
        {loading ? (
          <div className="text-center py-12 text-gray-400">Loading habits...</div>
        ) : habits.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            <div className="text-5xl mb-3">🌱</div>
            <p className="font-medium">No habits yet</p>
            <p className="text-sm mt-1">Add your first habit above to get started</p>
          </div>
        ) : (
          <div className="space-y-3">
            {habits.map(habit => (
              <HabitCard
                key={habit.id}
                habit={habit}
                onToggle={toggleHabit}
                onDelete={deleteHabit}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
