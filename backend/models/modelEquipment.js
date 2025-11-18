const mongoose = require('mongoose');

const modelEquipments = mongoose.Schema({
  equipmentid: { type: String, required: true, unique: true },
  equipmentname: { type: String, required: true },
  equipmentstatus: { type: Boolean, required: true },
  department: { type: String, required: true },
  failuretype: { type: String, required: true },
  priority: { type: String, required: true },
  duedate: { type: String, required: true },
  timestamp: { type: String, required: true },

});

module.exports = mongoose.model('modelEquipments', modelEquipments);
