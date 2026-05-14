const express = require('express');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: 'http://localhost:5173' }
});

const onlineUsers = {};
io.on('connection', (socket) => {
  socket.on('register', (userId) => {
    onlineUsers[userId] = socket.id;
    console.log(`User ${userId} connected`);
  });
  socket.on('disconnect', () => {
    for (const [uid, sid] of Object.entries(onlineUsers)) {
      if (sid === socket.id) delete onlineUsers[uid];
    }
  });
});

app.set('io', io);
app.set('onlineUsers', onlineUsers);

app.use('/auth', require('./routes/auth'));
app.use('/habits', require('./routes/habits'));
app.use('/friends', require('./routes/friends'));

app.get('/health', (req, res) => res.json({ status: 'ok' }));

require('./jobs/reminders');

server.listen(process.env.PORT || 4000, () =>
  console.log(`Server running on port ${process.env.PORT || 4000}`)
);
