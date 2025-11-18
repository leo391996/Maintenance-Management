const mongoose = require('mongoose');

const employeeSchema = new mongoose.Schema(
  {
    employeeid: {
      type: String,
      unique: true,
      required: [true, 'Employee ID is mandatory'],
    },
    fullname: {
      type: String,
      required: [true, 'Full Name is mandatory'],
    },
    email: {
      type: String,
      unique: true,
      required: [true, 'Email is mandatory'],
      match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email address'],
    },
    phone: {
      type: String,
      required: [true, 'Phone Number is mandatory'],
    },
    password: {
      type: String,
      required: [true, 'Password is mandatory'],
      minlength: [6, 'Password must be at least 6 characters long'],
    },
    designation: {
      type: String,
      required: [true, 'Designation is mandatory'],
    },
    department: {
      type: String,
      required: [true, 'Department is mandatory'],
    },
    agree: {
      type: Boolean,
      required: [true, 'You must agree to the terms and conditions'],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', employeeSchema);
