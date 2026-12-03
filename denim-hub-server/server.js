const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const path = require("node:path");
const connectDB = require("./config/db");
const userRoutes = require("./routes/userRoutes");
const productRoutes = require("./routes/productRoutes");
const orderRoutes = require("./routes/orderRoutes");
const Order = require("./models/Order");

dotenv.config({ path: path.join(__dirname, ".env"), quiet: true });

const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_URL || false,
    credentials: true,
  }),
);

app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api/users", userRoutes);
app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);

const PORT = process.env.PORT || 5000;

async function start() {
  for (const name of ["MONGO_URI", "JWT_SECRET"]) {
    if (!process.env[name]?.trim()) throw new Error(`${name} is required`);
  }
  await connectDB();
  await Order.init();
  app.listen(PORT, (error) => {
    if (error) {
      console.error(`Could not listen on port ${PORT}: ${error.code}`);
      process.exit(1);
    }
    console.log(`Server running on port ${PORT}`);
  });
}

if (require.main === module) {
  start().catch((error) => {
    console.error(`Startup failed: ${error.message}`);
    process.exit(1);
  });
}

module.exports = app;
