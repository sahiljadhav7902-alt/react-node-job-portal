const db = require('../config/db');
const bcrypt = require('bcrypt');

const email = process.argv[2];
const newPassword = process.argv[3];

if (!email || !newPassword) {
  console.error('Usage: node resetAdminPassword.js <email> <newPassword>');
  process.exit(1);
}

(async () => {
  try {
    const hash = await bcrypt.hash(newPassword, 10);
    const [result] = await db.query('UPDATE users SET password = ? WHERE email = ?', [hash, email]);
    console.log('Rows affected:', result.affectedRows);
    if (result.affectedRows === 0) {
      console.error('No user updated. Email not found.');
      process.exit(3);
    }
    console.log('Password updated successfully for', email);
    process.exit(0);
  } catch (err) {
    console.error('Hash error', err);
    process.exit(4);
  }
})();