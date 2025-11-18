const mongoose = require('mongoose');
const Designation  = mongoose.Schema({
designation:{ type: String, required: true},
});
module.exports = mongoose.model('Designation',Designation );