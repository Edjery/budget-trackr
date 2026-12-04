require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { connectDB, getDB } = require("./db.cjs");
const { generateAccessKey, hashKey } = require("./accessKey.cjs");

const app = express();
app.use(cors());
app.use(express.json({ limit: "5mb" }));

app.get("/api/health", (_req, res) => res.json({ ok: true }));

app.post("/api/cloud-saves", async (req, res) => {
    try {
        const db = getDB();
        const col = db.collection("cloud_saves");
        const { settings, transactions } = req.body || {};
        if (!settings || !transactions) {
            return res.status(400).json({ message: "Missing data" });
        }
        const accessKey = generateAccessKey();
        const accessKeyHash = hashKey(accessKey);
        const now = new Date();
        const doc = {
            accessKeyHash,
            data: { settings, transactions },
            createdAt: now,
            updatedAt: now,
        };
        await col.insertOne(doc);
        return res.status(201).json({ accessKey, createdAt: now, updatedAt: now });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: "Failed to create cloud save" });
    }
});

app.get("/api/cloud-saves/:key", async (req, res) => {
    try {
        const db = getDB();
        const col = db.collection("cloud_saves");
        const hash = hashKey(req.params.key);
        const doc = await col.findOne({ accessKeyHash: hash });
        if (!doc) return res.status(404).json({ message: "Save not found" });
        return res.json({
            settings: doc.data.settings,
            transactions: doc.data.transactions,
            createdAt: doc.createdAt,
            updatedAt: doc.updatedAt,
        });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: "Failed to load cloud save" });
    }
});

app.put("/api/cloud-saves/:key", async (req, res) => {
    try {
        const db = getDB();
        const col = db.collection("cloud_saves");
        const hash = hashKey(req.params.key);
        const { settings, transactions } = req.body || {};
        if (!settings || !transactions) {
            return res.status(400).json({ message: "Missing data" });
        }
        const now = new Date();
        const result = await col.findOneAndUpdate(
            { accessKeyHash: hash },
            { $set: { data: { settings, transactions }, updatedAt: now } },
            { returnDocument: "after" }
        );
        if (!result) return res.status(404).json({ message: "Save not found" });
        return res.json({ accessKey: req.params.key, createdAt: result.createdAt, updatedAt: now });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: "Failed to overwrite cloud save" });
    }
});

const port = process.env.PORT || 3001;
connectDB()
    .then(() => {
        app.listen(port, () => console.log(`Cloud save server running on ${port}`));
    })
    .catch((err) => {
        console.error("Failed to connect to MongoDB:", err.message);
        process.exit(1);
    });
