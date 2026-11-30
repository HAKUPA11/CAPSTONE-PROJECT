/**
 * db.js - Mongoose connection helper.
 * Call connectDB() once at startup. Logs success or exits on failure.
 */
const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`✅  MongoDB connected: ${conn.connection.host}`);
  } catch (err) {
    console.error(`❌  MongoDB connection error: ${err.message}`);
    process.exit(1); // Crash fast — nothing works without the DB
  }
};

module.exports = connectDB;
