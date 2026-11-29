const express = require('express');
const cors = require('cors');
const app = express();

app.set('trust proxy', 1);
app.use(cors());
app.use(express.json());
app.get('/health', (req, res) => res.json({ status: 'ok', service: 'auth-service' }));
app.use('/api/auth', require('./routes/auth.routes'));
module.exports = app;