const mongoose = require("mongoose");

// Main work order schema
const workOrderSchema = new mongoose.Schema({
  // Core fields
  workorderid: String,
  workordertype: String,
  department: String,
  equipmentid: String,
  equipmentlocation: String,
  assignedto: String,
  fullname: String,
  email: String,
  phone: String,
  priority: String,
  status: { type: String, default: "Pending" },
  duedate: String,
  images: String,

  // History of status/command updates
  history: [
    {
      status: String,
      commands: String,
      createdBy: {
        email: String,
        userId: String,
        fullname: String
      },
      timestamp: {
        type: Date,
        default: Date.now
      }
    }
  ],
    assignedby: String, 
  // Optional: future logging support
  // updateLogs: [updateLogSchema]
}, { timestamps: true });

module.exports = mongoose.model("WorkOrder", workOrderSchema);
