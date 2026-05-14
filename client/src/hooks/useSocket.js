import { useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from '../context/AuthContext';

export default function useSocket(onNudge) {
  const { token, userId } = useAuth();
  const socketRef = useRef(null);

  useEffect(() => {
    if (!token) return;

    // const socket = io(import.meta.env.VITE_API_URL, {
    //   transports: ['websocket'],
    // });

    const socket = io('http://localhost:4000', {
      transports: ['websocket'],
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      console.log('Socket connected:', socket.id);
      socket.emit('register', userId);
    });

    // socket.on('nudge', onNudge);
    socket.on('nudge', (data) => {
      console.log('Nudge received:', data);
      onNudge(data);
    });

    socket.on('connect_error', (err) => {
      console.error('Socket connection error:', err.message);
    });

    return () => socket.disconnect();
  }, [token]);

  return socketRef;
}