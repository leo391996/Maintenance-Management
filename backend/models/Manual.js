const mongoose = require('mongoose');

const manualSchema = new mongoose.Schema({
  modelNo: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  manualLink: {
    type: String,
    required: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Manual', manualSchema);
