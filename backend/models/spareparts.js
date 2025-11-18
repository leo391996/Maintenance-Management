const mongoose = require('mongoose');

const SparepartSchema = new mongoose.Schema({
  sparepartcode: { type: String, required: true },
  // sparepartid: { type: String, required: true, unique: true },
  sparepartsname: { type: String, required: true },
  department: { type: String, required: true },
  notes: { type: String,required: true  },
  make: { type: String ,required: true },
  suplier:{ type: String,  required: true  },
  model: { type: String ,required: true },
  serialnumber: { type: String ,required: true },
  groupname:{ type: String,  required: false  },
  equipmentid:{ type: String,  required: false  },
  equipmentname:{ type: String,  required: false  },
});

module.exports = mongoose.model('Sparepart', SparepartSchema);