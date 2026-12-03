const { createHash } = require("node:crypto");
const path = require("node:path");
const mongoose = require("mongoose");
const Product = require("../models/Products");
const connectDB = require("../config/db");
const seedEntries = require("./denimSeedData.json");

require("dotenv").config({ path: path.join(__dirname, "../.env"), quiet: true });

async function verifyImage(image) {
  const response = await fetch(image, { signal: AbortSignal.timeout(15000) });
  const type = response.headers.get("content-type") ?? "";
  await response.body?.cancel();
  if (response.status !== 200 || !type.toLowerCase().startsWith("image/")) {
    throw new Error(`HTTP ${response.status} ${type}`);
  }
  return type;
}

async function seed() {
  const categories = new Set(process.argv.slice(2).map((value) => value.toLowerCase()));
  const entries = seedEntries.filter(({ product }) =>
    !categories.size || categories.has(product.category.toLowerCase())
  );
  if (!entries.length) throw new Error("No seed entries match the requested categories.");

  const operations = [];
  for (const { key, product } of entries) {
    try {
      const type = await verifyImage(product.image);
      const hex = createHash("sha256").update(`denim-hub-catalog:${key}`).digest("hex").slice(0, 24);
      const document = new Product({ ...product, _id: new mongoose.Types.ObjectId(hex) });
      await document.validate();
      const { _id, ...fields } = document.toObject({ versionKey: false });
      operations.push({
        updateOne: {
          filter: { _id },
          update: { $setOnInsert: { ...fields, createdAt: new Date(), updatedAt: new Date() } },
          upsert: true,
          timestamps: false,
        },
      });
      console.log(`HTTP 200 ${type} | ${product.name} | ${product.image}`);
    } catch (error) {
      console.error(`Skipped ${product.name}: ${error.message}`);
      process.exitCode = 1;
    }
  }

  await connectDB();
  const inserted = operations.length ? (await Product.bulkWrite(operations)).upsertedCount : 0;
  console.log(`Inserted ${inserted} new products from ${operations.length} verified entries.`);

  const rows = await Product.aggregate([
    {
      $group: {
        _id: {
          category: { $toLower: { $trim: { input: "$category" } } },
          gender: { $toLower: { $trim: { input: "$gender" } } },
        },
        count: { $sum: 1 },
        saleCount: { $sum: { $cond: ["$isSale", 1, 0] } },
      },
    },
    { $sort: { "_id.category": 1, "_id.gender": 1 } },
  ]);
  console.log(JSON.stringify(rows, null, 2));
}

seed()
  .catch((error) => {
    console.error(`Catalog seed failed: ${error.name} ${error.code ?? ""}`);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
