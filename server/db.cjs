const { MongoClient } = require("mongodb");

let client;
let db;

async function connectDB() {
    const uri = process.env.MONGODB_URI;
    if (!uri) {
        throw new Error("MONGODB_URI is not set. Please configure .env");
    }
    if (db) return db;
    client = new MongoClient(uri);
    await client.connect();
    const dbName = (uri.split("/").pop() || "").split("?")[0] || "budget_trackr";
    db = client.db(dbName);
    await db.collection("cloud_saves").createIndex({ accessKeyHash: 1 }, { unique: true });
    return db;
}

function getDB() {
    if (!db) throw new Error("Database not connected");
    return db;
}

module.exports = { connectDB, getDB };
