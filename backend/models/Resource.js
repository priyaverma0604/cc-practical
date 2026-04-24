const mongoose = require('mongoose');

const resourceSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
  },
  subject: {
    type: String,
    required: true,
    trim: true,
    index: true,
  },
  fileUrl: {
    type: String,
    required: true,
  },
  fileType: {
    type: String,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  }
});

// Since we have a fallback to in-memory, we only compile the model if mongoose is used
module.exports = mongoose.model('Resource', resourceSchema);
