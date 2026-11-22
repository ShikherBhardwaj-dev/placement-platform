const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());
app.get('/health', (req, res) => res.json({ status: 'ok', service: 'user-service' }));
app.use('/api/users', require('./routes/user.routes'));
module.exports = app;
