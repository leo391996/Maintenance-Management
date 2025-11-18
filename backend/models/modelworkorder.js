const mongoose = require("mongoose");

const Modelworkorder = new mongoose.Schema({

  workorderid: String,
  workordertype: { type: String, default: "Repair Maintenance" },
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
}, { timestamps: true });

module.exports = mongoose.model("Modelworkorder", Modelworkorder);

// module.exports = mongoose.model("WorkOrder", Modelworkorder);
