const express = require("express");
const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");

const upload = require("../Config/multer");
const Document = require("../models/document");

const router = express.Router();

/**
 * ✅ UPLOAD DOCUMENT
 */
router.post("/upload", upload.single("file"), async (req, res, next) => {
    console.log("file",req.file);
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    const document = new Document({
      filename: req.file.originalname,
      filepath: req.file.filename,
      filesize: req.file.size,
    });

    await document.save();

    res.json({
      message: "File uploaded successfully",
      document,
    });
  } catch (error) {
    console.log("error in upload",error);
    next(error);
  }
});

/**
 * ✅ GET ALL DOCUMENTS
 */
router.get("/", async (req, res) => {
  try {
    const documents = await Document.find().sort({ uploadedAt: -1 });
    console.log("all documents",documents);
    res.json(documents);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch documents" });
  }
});

/**
 * ✅ VIEW / DOWNLOAD DOCUMENT
 */
router.get("/:id", async (req, res) => {
  try {
    const documentId = req.params.id;

    // check valid Mongo ID
    if (!mongoose.Types.ObjectId.isValid(documentId)) {
      return res.status(400).json({ message: "Invalid document ID" });
    }

    const document = await Document.findById(documentId);
    if (!document) {
      return res.status(404).json({ message: "Document not found" });
    }

    const filePath = path.join(
      __dirname,
      "../uploads",
      document.filepath
    );

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ message: "File not found on server" });
    }

    res.sendFile(filePath);
  } catch (error) {
    res.status(500).json({ message: "Unable to open document" });
  }
});

/**
 * ✅ DELETE DOCUMENT
 */
router.delete("/:id", async (req, res) => {
  try {
    const documentId = req.params.id;

    if (!mongoose.Types.ObjectId.isValid(documentId)) {
      return res.status(400).json({ message: "Invalid document ID" });
    }

    const document = await Document.findById(documentId);
    if (!document) {
      return res.status(404).json({ message: "Document not found" });
    }

    const filePath = path.join(
      __dirname,
      "../uploads",
      document.filepath
    );

    // delete file if exists
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    await Document.findByIdAndDelete(documentId);

    res.json({ message: "Document deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Delete failed" });
  }
});

module.exports = router;
