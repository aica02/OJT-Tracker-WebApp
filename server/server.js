require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const apiRoutes = require('./routes/api');

const app = express();
const PORT = process.env.PORT || 5000;

const cors = require('cors');

app.use(cors({
  origin: [
    'http://localhost:5173',
    ''
  ],
  credentials: true 
}));
app.use(express.json({ limit: '10mb' }));

app.use('/api', apiRoutes);

app.get('/', (req, res) => {
  res.json({ status: 'OJT Tracker API running' });
});

mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/ojt_tracker')
  .then(() => {
    console.log('Connected to MongoDB');
    app.listen(PORT, () => console.log(`Server listening on http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error('MongoDB connection error:', err.message);
  });
