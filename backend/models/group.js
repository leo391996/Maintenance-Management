const mongoose = require('mongoose');
const Group  = mongoose.Schema({
    group:{ type: String, required: true},
});
module.exports = mongoose.model('Group',Group );