const mongoose = require("mongoose");

/**
 * Connects to MongoDB using Mongoose and the configured MONGODB_URI.
 */
async function connectDB() {
  const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/fesekaa";

  mongoose.set("strictQuery", true);

  const conn = await mongoose.connect(uri);
  console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
  return conn;
}

module.exports = connectDB;
