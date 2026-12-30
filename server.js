require('dns').setServers(['8.8.8.8', '1.1.1.1']);
require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const courseRouter = require('./routes/courseRouter');

const app = express();

// Without this, req.body is undefined for JSON requests
app.use(express.json());

// Mount the router: everything inside it now lives under /api/courses
app.use('/api/courses', courseRouter);

// Fallback for unknown routes
app.use((req, res) => {
  res.status(404).send('Page not found');
});

// Paste your Atlas URL in MONGO_URI, or it falls back to a local MongoDB
const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/course-api';
const PORT = process.env.PORT || 5000;

const start = async () => {
  try {
    await mongoose.connect(uri);
    console.log(`Successful Connection to MongoDB (${mongoose.connection.host} / ${mongoose.connection.name})`);
    app.listen(PORT, () => {
      console.log(`Server is running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.log(error);
  }
};

start();
