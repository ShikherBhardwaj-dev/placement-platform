const express = require('express');
const cors = require('cors');
const app = express();

require('./config/redis');
app.use(cors());
app.use(express.json());
app.get('/health', (req, res) => res.json({ status: 'ok', service: 'prep-service' }));
app.use('/api/questions', require('./routes/question.routes'));
app.use('/api/tests', require('./routes/test.routes'));
app.use('/api/progress', require('./routes/progress.routes'));
module.exports = app;
