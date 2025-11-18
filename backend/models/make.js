const mongoose = require('mongoose');
const Makes  = mongoose.Schema({
    makename:{ type: String, required: true, unique: true},
    location:{ type: String, required: true},

});
module.exports = mongoose.model('Makes',Makes );