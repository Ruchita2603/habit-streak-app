const router = require('express').Router();
const auth = require('../middleware/auth');
const db = require('../db');

function calculateStreak(completionDates) {
  const sorted = completionDates
    .map(d => new Date(d))
    .sort((a, b) => b - a);
  let streak = 0;
  let current = new Date();
  current.setHours(0, 0, 0, 0);
  for (const date of sorted) {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    const diff = (current - d) / (1000 * 60 * 60 * 24);
    if (diff === 0 || diff === 1) { streak++; current = d; }
    else break;
  }
  return streak;
}

router.get('/', auth, async (req, res) => {
  const habits = await db.query(
    'SELECT * FROM habits WHERE user_id=$1 ORDER BY created_at DESC',
    [req.user.userId]
  );
  // Attach streak and today's completion to each habit
  const today = new Date().toISOString().split('T')[0];
  const enriched = await Promise.all(habits.rows.map(async (habit) => {
    const completions = await db.query(
      'SELECT completed_date FROM completions WHERE habit_id=$1 ORDER BY completed_date DESC',
      [habit.id]
    );
    const dates = completions.rows.map(r => r.completed_date);
    const streak = calculateStreak(dates);
    const completedToday = dates.some(d => {
      const dateStr = new Date(d).toISOString().split('T')[0];
      return dateStr === today;
    });
    return { ...habit, streak, completedToday };
  }));
  res.json(enriched);
});

router.post('/', auth, async (req, res) => {
  const { name, frequency } = req.body;
  const result = await db.query(
    'INSERT INTO habits (user_id, name, frequency) VALUES ($1,$2,$3) RETURNING *',
    [req.user.userId, name, frequency || 'daily']
  );
  res.json({ ...result.rows[0], streak: 0, completedToday: false });
});

router.delete('/:id', auth, async (req, res) => {
  await db.query('DELETE FROM habits WHERE id=$1 AND user_id=$2',
    [req.params.id, req.user.userId]);
  res.json({ success: true });
});

router.post('/:id/complete', auth, async (req, res) => {
  const today = new Date().toISOString().split('T')[0];
  const existing = await db.query(
    'SELECT * FROM completions WHERE habit_id=$1 AND completed_date=$2',
    [req.params.id, today]
  );
  if (existing.rows.length > 0) {
    await db.query('DELETE FROM completions WHERE habit_id=$1 AND completed_date=$2',
      [req.params.id, today]);
    res.json({ completed: false });
  } else {
    await db.query('INSERT INTO completions (habit_id, completed_date) VALUES ($1,$2)',
      [req.params.id, today]);
    res.json({ completed: true });
  }
});

router.get('/:id/completions', auth, async (req, res) => {
  const result = await db.query(
    'SELECT completed_date FROM completions WHERE habit_id=$1 ORDER BY completed_date DESC',
    [req.params.id]
  );
  res.json(result.rows.map(r => r.completed_date));
});

module.exports = router;
