require('dotenv').config();
const { pool } = require('./config/db');

pool
  .query('SELECT DATABASE() AS db')
  .then(([r]) => {
    console.log('BERHASIL:', r);
    process.exit(0);
  })
  .catch((e) => {
    console.log('GAGAL');
    console.log('code   :', e.code);
    console.log('message:', e.message);
    if (e.errors) e.errors.forEach((x) => console.log(' -', x.code, x.address, x.port));
    process.exit(1);
  });