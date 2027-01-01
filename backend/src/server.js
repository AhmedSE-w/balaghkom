const app = require("./app");
const {pool} = require("./db");

const start = async () => {
  try {
    await pool.query("SELECT 1");
    console.log("Connected to the database");
  } catch (err) {
    console.error("Could not connect to the database:", err.code);
    process.exit(1);
  }

  app.listen(3000, () => {
    console.log("Server is running on port 3000");
  });
};

start();
