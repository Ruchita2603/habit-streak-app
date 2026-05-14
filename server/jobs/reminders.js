const cron = require('node-cron');
const nodemailer = require('nodemailer');
const db = require('../db');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

// Runs every day at 8pm
cron.schedule('0 20 * * *', async () => {
  console.log('Running daily reminder job...');
  const today = new Date().toISOString().split('T')[0];
  try {
    const result = await db.query(`
      SELECT DISTINCT u.email, u.username
      FROM users u
      JOIN habits h ON h.user_id = u.id
      WHERE u.email_reminders = true
        AND h.id NOT IN (
          SELECT habit_id FROM completions WHERE completed_date = $1
        )
    `, [today]);

    for (const user of result.rows) {
      await transporter.sendMail({
        from: process.env.EMAIL_USER,
        to: user.email,
        subject: "Don't break your streak! 🔥",
        text: `Hey ${user.username}, you still have habits to complete today. Keep your streak alive!`
      });
      console.log(`Reminder sent to ${user.email}`);
    }
  } catch (err) {
    console.error('Reminder job error:', err.message);
  }
});
