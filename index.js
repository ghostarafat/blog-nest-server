const express = require("express");
const cors = require("cors");
require("dotenv").config();
const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB connection
const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.fo0mn81.mongodb.net/?appName=Cluster0`;

const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

const dbName = "blogNestDB";
const collectionName = "products"; // 🔴 OLD data SAFE থাকবে

async function run() {
  try {
    await client.connect();
    const db = client.db(dbName);
    const itemsCollection = db.collection(collectionName);

    console.log("✅ Connected to MongoDB");

    // Root
    app.get("/", (req, res) => {
      res.send("Blog Nest Server is running");
    });

    // ✅ GET all items
    app.get("/items", async (req, res) => {
      const items = await itemsCollection.find({}).toArray();
      res.json(items);
    });

    // ✅ GET single item
    app.get("/items/:id", async (req, res) => {
      try {
        const item = await itemsCollection.findOne({
          _id: new ObjectId(req.params.id),
        });

        if (!item) {
          return res.status(404).json({ message: "Item not found" });
        }

        res.json(item);
      } catch {
        res.status(400).json({ message: "Invalid ID" });
      }
    });

    // ✅ POST new item
    app.post("/items", async (req, res) => {
      const item = req.body;
      const result = await itemsCollection.insertOne(item);
      res.json(result);
    });

    // ✅ UPDATE item
    app.put("/items/:id", async (req, res) => {
      try {
        const result = await itemsCollection.updateOne(
          { _id: new ObjectId(req.params.id) },
          { $set: req.body }
        );

        if (result.matchedCount === 0) {
          return res.status(404).json({ message: "Item not found" });
        }

        res.json({ message: "Item updated successfully" });
      } catch {
        res.status(400).json({ message: "Invalid ID" });
      }
    });

    // ✅ DELETE item
    app.delete("/items/:id", async (req, res) => {
      try {
        const result = await itemsCollection.deleteOne({
          _id: new ObjectId(req.params.id),
        });

        if (result.deletedCount === 0) {
          return res.status(404).json({ message: "Item not found" });
        }

        res.json({ message: "Item deleted successfully" });
      } catch {
        res.status(400).json({ message: "Invalid ID" });
      }
    });

    app.listen(PORT, () =>
      console.log(`Server running on http://localhost:${PORT}`)
    );
  } catch (err) {
    console.error(err);
  }
}

run();
