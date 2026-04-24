const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const resourceRoutes = require('./routes/resourceRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
// Serve local uploads if we use local disk fallback
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Connect to MongoDB
const MONGO_URI = process.env.MONGO_URI;
if (MONGO_URI) {
  mongoose.connect(MONGO_URI)
    .then(() => console.log('MongoDB connected successfully'))
    .catch(err => console.error('MongoDB connection error:', err));
} else {
  console.warn('\n======================================================');
  console.warn('WARNING: MONGO_URI is not defined in .env.');
  console.warn('The application will use an in-memory fallback for data.');
  console.warn('Data will be lost when the server restarts.');
  console.warn('======================================================\n');
}

// Routes
app.use('/api/resources', resourceRoutes);

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
