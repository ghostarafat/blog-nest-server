const express = require("express");
const cors = require("cors");
require("dotenv").config();
const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");

const app = express();
const PORT = process.env.PORT || 5000;
console.log(process.env);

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
const collectionName = "products";

async function run() {
  try {
    await client.connect();
    const db = client.db(dbName);
    const productsCollection = db.collection(collectionName);

    console.log("Connected to MongoDB!");

    // Root route
    app.get("/", (req, res) => {
      res.send("Blog Nest Server is running");
    });

    // GET all products
    app.get("/products", async (req, res) => {
      const products = await productsCollection.find({}).toArray();
      res.json(products);
    });

    // GET single product
    app.get("/products/:id", async (req, res) => {
      const id = req.params.id;
      try {
        const product = await productsCollection.findOne({
          _id: new ObjectId(id),
        });
        if (!product)
          return res.status(404).json({ message: "Product not found" });
        res.json(product);
      } catch (err) {
        res.status(400).json({ message: "Invalid ID format" });
      }
    });

    // POST new product
    app.post("/products", async (req, res) => {
      const product = req.body;
      const result = await productsCollection.insertOne(product);
      res.json(result);
    });

    // PUT update product
    app.put("/products/:id", async (req, res) => {
      const id = req.params.id;
      const updatedProduct = req.body;
      try {
        const result = await productsCollection.updateOne(
          { _id: new ObjectId(id) },
          { $set: updatedProduct }
        );
        if (result.matchedCount === 0)
          return res.status(404).json({ message: "Product not found" });
        res.json({ message: "Product updated" });
      } catch (err) {
        res.status(400).json({ message: "Invalid ID format" });
      }
    });

    // DELETE product
    app.delete("/products/:id", async (req, res) => {
      const id = req.params.id;
      try {
        const result = await productsCollection.deleteOne({
          _id: new ObjectId(id),
        });
        if (result.deletedCount === 0)
          return res.status(404).json({ message: "Product not found" });
        res.json({ message: "Product deleted" });
      } catch (err) {
        res.status(400).json({ message: "Invalid ID format" });
      }
    });

    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error(err);
  }
}

run().catch(console.dir);
