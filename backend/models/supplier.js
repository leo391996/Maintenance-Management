const mongoose = require('mongoose');
const Supplier  = mongoose.Schema({
    supplierid:{ type: String, required: true, unique: true,},
    supplier:{ type: String, required: true},
    contactnumber:{ type: String, required: true,match: [/^\d{10}$/, "Contact number must be exactly 10 digits"] },
    address:{ type: String, required: true},
    mailid:{ type: String, required: true, match: [/^[a-zA-Z0-9._%+-]+@gmail\.com$/, "Only Gmail addresses (@gmail.com) are allowed"]},
});
module.exports = mongoose.model('Supplier',Supplier );