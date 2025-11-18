
const mongoose = require('mongoose');

const SparepartSchema = new mongoose.Schema({
  sparepartcode: { type: String },
  sparepartname: { type: String }
});

const Equipments = mongoose.Schema({
  equipmentid: { type: String, required: true, unique: true },
  equipmentname: { type: String, required: true },
  department: { type: String, required: true },
  make: { type: String, required: true },
  modelno: { type: String, required: true, index: true },
  purchasedate: { type: String, required: true },
  installationdate: { type: String, required: true },
  suplier: { type: String, required: true },
  warranty: { type: String, required: true },
  warrantyFrom: { type: String },
  warrantyTo: { type: String },
  expriation: { type: String, required: false },
  expriationFrom: { type: String },
  expriationTo: { type: String },
  maintenancedate: { type: String },
  maintenancepriority: { type: String },
  location: { type: String },
  groupname: { type: String },
  manual: { type: String },
  usermanual: { type: String, required: true },
  usermanual1: { type: String },
  spareparts: [SparepartSchema],  // ✅ Array of spare parts
  status: { type: String, default: 'Working' }, // Working, Under Maintenance, Repair
  failureCount: { type: Number, default: 0 },
  totalDowntime: { type: Number, default: 0 }, // in hours
  totalUptime: { type: Number, default: 0 }, // in hours
  mttr: { type: Number, default: 0 }, // in hours
  mtbf: { type: Number, default: 0 }, // in hours
  failureEvents: [
  {
    start: Date,
    end: Date,
    durationHours: Number
  }
],
});

module.exports = mongoose.model('Equipments', Equipments);
