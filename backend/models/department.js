const mongoose = require('mongoose');
const Department  = mongoose.Schema({
    department:{ type: String, required: true},
});
module.exports = mongoose.model('Department',Department );