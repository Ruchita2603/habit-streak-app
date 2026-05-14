const router = require('express').Router();
const auth = require('../middleware/auth');
const db = require('../db');

router.get('/search', auth, async (req, res) => {
  const { q } = req.query;
  const result = await db.query(
    `SELECT id, username FROM users WHERE username ILIKE $1 AND id != $2 LIMIT 10`,
    [`%${q}%`, req.user.userId]
  );
  res.json(result.rows);
});

router.post('/request/:id', auth, async (req, res) => {
  try {
    await db.query(
      'INSERT INTO friendships (requester_id, receiver_id) VALUES ($1, $2)',
      [req.user.userId, req.params.id]
    );
    res.json({ success: true });
  } catch {
    res.status(400).json({ error: 'Request already sent' });
  }
});

router.patch('/request/:id', auth, async (req, res) => {
  const { status } = req.body;
  await db.query(
    `UPDATE friendships SET status=$1 WHERE requester_id=$2 AND receiver_id=$3`,
    [status, req.params.id, req.user.userId]
  );
  res.json({ success: true });
});

router.get('/pending', auth, async (req, res) => {
  const result = await db.query(
    `SELECT u.id, u.username FROM users u
     JOIN friendships f ON f.requester_id = u.id
     WHERE f.receiver_id = $1 AND f.status = 'pending'`,
    [req.user.userId]
  );
  res.json(result.rows);
});

router.get('/', auth, async (req, res) => {
  const result = await db.query(
    `SELECT u.id, u.username FROM users u
     JOIN friendships f ON (f.requester_id = u.id OR f.receiver_id = u.id)
     WHERE (f.requester_id = $1 OR f.receiver_id = $1)
       AND f.status = 'accepted' AND u.id != $1`,
    [req.user.userId]
  );
  res.json(result.rows);
});

router.get('/:id/habits', auth, async (req, res) => {
  const habits = await db.query(
    `SELECT h.id, h.name, COUNT(c.id) as total_completions
     FROM habits h
     LEFT JOIN completions c ON c.habit_id = h.id
     WHERE h.user_id = $1
     GROUP BY h.id`,
    [req.params.id]
  );
  res.json(habits.rows);
});

router.post('/nudge/:id', auth, async (req, res) => {
  const io = req.app.get('io');
  const onlineUsers = req.app.get('onlineUsers');

  const recent = await db.query(
    `SELECT * FROM nudges WHERE sender_id=$1 AND receiver_id=$2
     AND sent_at > NOW() - INTERVAL '24 hours'`,
    [req.user.userId, req.params.id]
  );
  if (recent.rows.length > 0)
    return res.status(429).json({ error: 'Already nudged today' });

  await db.query(
    'INSERT INTO nudges (sender_id, receiver_id) VALUES ($1, $2)',
    [req.user.userId, req.params.id]
  );

  const targetSocket = onlineUsers[req.params.id];
  if (targetSocket) {
    const sender = await db.query('SELECT username FROM users WHERE id=$1', [req.user.userId]);
    io.to(targetSocket).emit('nudge', {
      from: sender.rows[0].username,
      message: `${sender.rows[0].username} is nudging you to complete your habits!`
    });
  }

  res.json({ success: true });
});

module.exports = router;
