import { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';

export default function Friends() {
  const [friends, setFriends] = useState([]);
  const [pending, setPending] = useState([]);
  const [searchQ, setSearchQ] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const { token } = useAuth();
  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    axios.get(`${import.meta.env.VITE_API_URL}/friends`, { headers }).then(r => setFriends(r.data));
    axios.get(`${import.meta.env.VITE_API_URL}/friends/pending`, { headers }).then(r => setPending(r.data));
  }, []);

  useEffect(() => {
    if (!searchQ.trim()) { setSearchResults([]); return; }
    const t = setTimeout(() => {
      axios.get(`${import.meta.env.VITE_API_URL}/friends/search?q=${searchQ}`, { headers })
        .then(r => setSearchResults(r.data));
    }, 300);
    return () => clearTimeout(t);
  }, [searchQ]);

  const sendRequest = async (id) => {
    try {
      await axios.post(`${import.meta.env.VITE_API_URL}/friends/request/${id}`, {}, { headers });
      toast.success('Friend request sent!');
      setSearchResults([]);
      setSearchQ('');
    } catch {
      toast.error('Could not send request');
    }
  };

  const respond = async (id, status) => {
    await axios.patch(`${import.meta.env.VITE_API_URL}/friends/request/${id}`, { status }, { headers });
    setPending(pending.filter(p => p.id !== id));
    if (status === 'accepted') {
      const accepted = pending.find(p => p.id === id);
      setFriends([...friends, accepted]);
      toast.success('Friend added!');
    }
  };

  const nudge = async (id) => {
    try {
      await axios.post(`${import.meta.env.VITE_API_URL}/friends/nudge/${id}`, {}, { headers });
      toast.success('Nudge sent! 👋');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Could not nudge');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-2xl mx-auto px-4 py-8 space-y-6">

        {/* Search */}
        <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm">
          <h2 className="font-semibold text-gray-800 mb-3">Find Friends</h2>
          <input
            type="text"
            placeholder="Search by username..."
            className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
            value={searchQ}
            onChange={e => setSearchQ(e.target.value)}
          />
          {searchResults.length > 0 && (
            <div className="mt-3 space-y-2">
              {searchResults.map(u => (
                <div key={u.id} className="flex items-center justify-between py-2">
                  <span className="text-sm font-medium text-gray-700">@{u.username}</span>
                  <button
                    onClick={() => sendRequest(u.id)}
                    className="text-xs bg-green-500 text-white px-3 py-1.5 rounded-lg hover:bg-green-600 transition"
                  >
                    Add Friend
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Pending requests */}
        {pending.length > 0 && (
          <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm">
            <h2 className="font-semibold text-gray-800 mb-3">Pending Requests</h2>
            <div className="space-y-3">
              {pending.map(u => (
                <div key={u.id} className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-700">@{u.username}</span>
                  <div className="flex gap-2">
                    <button
                      onClick={() => respond(u.id, 'accepted')}
                      className="text-xs bg-green-500 text-white px-3 py-1.5 rounded-lg hover:bg-green-600"
                    >
                      Accept
                    </button>
                    <button
                      onClick={() => respond(u.id, 'declined')}
                      className="text-xs bg-gray-100 text-gray-600 px-3 py-1.5 rounded-lg hover:bg-gray-200"
                    >
                      Decline
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Friends list */}
        <div className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm">
          <h2 className="font-semibold text-gray-800 mb-3">My Friends ({friends.length})</h2>
          {friends.length === 0 ? (
            <p className="text-sm text-gray-400 py-4 text-center">No friends yet — search for someone above!</p>
          ) : (
            <div className="space-y-3">
              {friends.map(f => (
                <div key={f.id} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                  <span className="text-sm font-medium text-gray-700">@{f.username}</span>
                  <button
                    onClick={() => nudge(f.id)}
                    className="text-xs bg-orange-100 text-orange-600 px-3 py-1.5 rounded-lg hover:bg-orange-200 transition font-medium"
                  >
                    👋 Nudge
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
