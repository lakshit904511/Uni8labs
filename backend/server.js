require("dotenv").config();

const express = require("express");
const cors = require("cors");
const path = require("path");

const connectDB = require("./Config/db");
const documentRoutes = require("./Routes/documentRoute");

const app = express();

// middlewares
app.use(cors());
app.use(express.json());

// serve uploaded files
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// routes
app.use("/documents", documentRoutes);

// test route
app.get("/", (req, res) => {
  res.json({ message: "Backend working ✅" });
});

// ✅ GLOBAL ERROR HANDLER (VERY IMPORTANT)
app.use((err, req, res, next) => {
  console.error("Error:", err.message);

  if (err.message.includes("Only PDF files")) {
    return res.status(400).json({ message: err.message });
  }

  res.status(500).json({
    message: "Something went wrong on server",
  });
});

// connect DB & start server
connectDB();

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`✅ Server running on port ${PORT}`);
});
