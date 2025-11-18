const Employee = require('../models/Registration'); // Import the Employee model
const bcrypt = require('bcryptjs');

module.exports = {
  RegisterDetails: async (req, res) => {
    console.log('Received request:', req.body);
    try {
      const { employeeid, fullname, email, phone, password, designation, department, agree } = req.body;
  
      // Check if Employee ID or Email already exists
      const existingEmployee = await Employee.findOne({ $or: [{ employeeid }, { email }] });
  
      if (existingEmployee) {
        return res.status(400).json({ error: 'Employee ID or Email already in use' });
      }
  
      // Hash the password before saving
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);
  
      const newEmployee = new Employee({
        employeeid,
        fullname,
        email: email.toLowerCase(), // Store email in lowercase for consistency
        phone,
        password: hashedPassword,
        designation,
        department,
        agree,
        // tasks: tasks || [],
      });
  
      await newEmployee.save();
      res.status(201).json({ message: 'Successfully Registered', employee: newEmployee });
  
    } catch (error) {
      res.status(500).json({ error: 'Internal server error', details: error.message });
    }
  },
  

  // Login an employee
  // LoginDetails: async (req, res) => {
  //   console.log('Request body:', req.body); 
  //   try {
  //     const { email, password } = req.body;

  //     // Find the employee by email (case-insensitive)
  //     const employee = await Employee.findOne({ email: email.toLowerCase() });

  //     if (!employee) {
  //       return res.status(400).json({ error: 'Invalid email or password' });
  //     }

  //     // Compare the entered password with the hashed password
  //     const isPasswordValid = await bcrypt.compare(password, employee.password);

  //     if (!isPasswordValid) {
  //       return res.status(400).json({ error: 'Invalid email or password' });
  //     }

  //     res.status(200).json({ message: 'Successfully logged in', employee });

  //   } catch (error) {
  //     console.log(error.message)
  //     res.status(500).json({ error: 'Internal server error', details: error.message });
  //   }
  // },



 LoginDetails : async (req, res) => {
    console.log('Request body:', req.body);
  
    try {
      const { email, password } = req.body;
  
      // ✅ Validate request body
      if (!email || !password) {
        return res.status(400).json({ error: 'Email and password are required' });
      }
  
      // ✅ Find employee by email (case-insensitive)
      const employee = await Employee.findOne({
        email: { $regex: new RegExp(`^${email}$`, 'i') }, // Case-insensitive query
      });
  
      if (!employee) {
        console.log('No employee found for this email');
        return res.status(400).json({ error: 'Invalid email or password' });
      }
  
      // ✅ Compare the entered password with the hashed password
      const isPasswordValid = await bcrypt.compare(password, employee.password);
  
      if (!isPasswordValid) {
        console.log('Invalid password');
        return res.status(400).json({ error: 'Invalid email or password' });
      }
  
      // ✅ Send success response if login is valid
      res.status(200).json({
        message: 'Successfully logged in',
        employee: {
          id: employee._id,
          employeeid: employee.employeeid,
          fullname: employee.fullname,
          email: employee.email,
          designation: employee.designation,
          department: employee.department,
        },
      });
    } catch (error) {
      console.error('Error:', error.message);
      res.status(500).json({ error: 'Internal server error', details: error.message });
    }
  },

  // Get all employees
  LoginDetailsget: async (req, res) => {
    try {
      const employees = await Employee.find();
      res.status(200).json(employees);
    } catch (error) {
      res.status(500).json({ error: 'Internal server error', details: error.message });
    }
  },

  // Delete an employee by ID
  userDetailsdelete: async (req, res) => {
    try {
      const deletedEmployee = await Employee.findByIdAndDelete(req.params.id);

      if (!deletedEmployee) {
        return res.status(404).json({ error: 'Employee not found' });
      }

      res.status(200).json({ message: 'Employee deleted successfully' });

    } catch (error) {
      res.status(500).json({ error: 'Internal server error', details: error.message });
    }
  },

  // Update an employee's details
  userDetailsupdate: async (req, res) => {
    try {
      const { employeeid, fullname, email, phone, password, designation, department, agree } = req.body;
  
      // Find employee by employeeid
      const employee = await Employee.findOne({ employeeid });
  
      if (!employee) {
        return res.status(404).json({ error: 'Employee not found' });
      }
  
      // If a new password is provided, hash it before updating
      if (password) {
        const salt = await bcrypt.genSalt(10);
        employee.password = await bcrypt.hash(password, salt);
      }
  
      // Update other fields
      employee.fullname = fullname;
      employee.email = email.toLowerCase();
      employee.phone = phone;
      employee.designation = designation;
      employee.department = department;
      // employee.maintenance = maintenance;
      employee.agree = agree;
  
      // Validate and update tasks (only store valid ObjectIds)
      // if (tasks && Array.isArray(tasks)) {
      //   const validTasks = await Task.find({ _id: { $in: tasks } }).select('_id');
      //   employee.tasks = validTasks.map(task => task._id);
      // }
  
      await employee.save();
      res.status(200).json({ message: 'Employee details updated successfully', employee });
  
    } catch (error) {
      res.status(500).json({ error: 'Internal server error', details: error.message });
    }
  },
  
};
