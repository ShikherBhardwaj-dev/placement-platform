const express = require('express');
const cors = require('cors');
const app = express();

require('./config/redis');
app.use(cors());
app.use(express.json());
app.get('/health', (req, res) => res.json({ status: 'ok', service: 'placement-service' }));
app.use('/api/companies', require('./routes/company.routes'));
app.use('/api/drives', require('./routes/drive.routes'));
app.use('/api/applications', require('./routes/application.routes'));
module.exports = app;
