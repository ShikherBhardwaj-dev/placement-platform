require('dotenv').config();
const app = require('./src/app');
const connectDB = require('./src/config/db');

const PORT = process.env.PORT || 4003;
connectDB().then(() => app.listen(PORT, () => console.log(`placement-service running on ${PORT}`)));
