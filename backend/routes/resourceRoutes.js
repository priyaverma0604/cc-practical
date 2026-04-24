const express = require('express');
const router = express.Router();
const multer = require('multer');
const { S3Client } = require('@aws-sdk/client-s3');
const multerS3 = require('multer-s3');
const path = require('path');
const fs = require('fs');
const mongoose = require('mongoose');
const Resource = require('../models/Resource');

// Fallback in-memory storage if DB is not configured
const inMemoryResources = [];

// Configure S3 vs Local Upload based on .env
let upload;
const useS3 = process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY && process.env.AWS_REGION && process.env.AWS_S3_BUCKET_NAME;

if (useS3) {
  const s3 = new S3Client({
    region: process.env.AWS_REGION,
    credentials: {
      accessKeyId: process.env.AWS_ACCESS_KEY_ID,
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    }
  });

  upload = multer({
    storage: multerS3({
      s3: s3,
      bucket: process.env.AWS_S3_BUCKET_NAME,
      metadata: function (req, file, cb) {
        cb(null, { fieldName: file.fieldname });
      },
      key: function (req, file, cb) {
        cb(null, Date.now().toString() + '-' + file.originalname);
      }
    })
  });
  console.log('Storage configured: AWS S3');
} else {
  // Local fallback
  const uploadDir = path.join(__dirname, '..', 'uploads');
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }

  const storage = multer.diskStorage({
    destination: function (req, file, cb) {
      cb(null, uploadDir);
    },
    filename: function (req, file, cb) {
      cb(null, Date.now().toString() + '-' + file.originalname);
    }
  });
  upload = multer({ storage: storage });
  console.log('Storage configured: Local Disk (Fallback)');
}

// @route   POST /api/resources
// @desc    Upload a new resource
router.post('/', upload.single('file'), async (req, res) => {
  try {
    const { title, subject } = req.body;

    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    let fileUrl = '';
    if (useS3) {
      fileUrl = req.file.location; // S3 URL
    } else {
      // Create local URL assuming server runs on localhost:5000 or the relative path
      fileUrl = `/uploads/${req.file.filename}`;
    }

    const resourceData = {
      title,
      subject,
      fileUrl,
      fileType: req.file.mimetype,
      createdAt: new Date(),
    };

    if (process.env.MONGO_URI && mongoose.connection.readyState === 1) {
      const newResource = new Resource(resourceData);
      await newResource.save();
      res.status(201).json(newResource);
    } else {
      // In-memory fallback
      resourceData._id = Date.now().toString(); // mock ID
      inMemoryResources.push(resourceData);
      res.status(201).json(resourceData);
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error during upload' });
  }
});

// @route   GET /api/resources
// @desc    Get all resources (optional filter by subject)
router.get('/', async (req, res) => {
  try {
    const { subject } = req.query;
    let query = {};
    
    if (subject) {
      query.subject = { $regex: new RegExp(subject, 'i') }; // Case-insensitive search
    }

    if (process.env.MONGO_URI && mongoose.connection.readyState === 1) {
      const resources = await Resource.find(query).sort({ createdAt: -1 });
      res.json(resources);
    } else {
      // In-memory fallback
      let filtered = inMemoryResources;
      if (subject) {
        filtered = filtered.filter(r => r.subject.toLowerCase().includes(subject.toLowerCase()));
      }
      res.json(filtered.sort((a, b) => b.createdAt - a.createdAt));
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error fetching resources' });
  }
});

module.exports = router;
