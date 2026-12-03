const app = require("./app");
const connectDB = require("./config/db");
const Order = require("./models/Order");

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
