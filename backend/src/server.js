const env = require('./config/env');
const db = require('./config/db');
const app = require('./app');

(async () => {
  try {
    await db.query('SELECT 1');
    app.listen(env.PORT, () => console.log(`API running on http://localhost:${env.PORT}/api`));
  } catch (err) {
    console.error('Cannot connect to the database:', err.message);
    process.exit(1);
  }
})();
