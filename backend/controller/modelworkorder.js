const moment = require('moment');
const mongoose = require('mongoose');
const Equipment = require('../models/modelEquipment');
const User = require('../models/Registration');
const nodemailer = require("nodemailer");
const ModelWorkOrder = require('../models/WorkOrder.js');

// 🔧 Generate global serial-based workorder ID
const generateWorkOrderId = async (department) => {
  const deptCode = department.slice(0, 2).toUpperCase();

  // Get all workorders matching the format
  const allWorkOrders = await ModelWorkOrder.find({
    workorderid: { $regex: /^WO-\w{2}-\d+$/ }
  });

  let maxSerial = 0;
  for (const wo of allWorkOrders) {
    const match = wo.workorderid.match(/^WO-\w{2}-(\d+)$/);
    if (match) {
      const serial = parseInt(match[1]);
      if (serial > maxSerial) maxSerial = serial;
    }
  }

  const nextSerial = maxSerial + 1;
  return `WO-${deptCode}-${nextSerial}`;
};

const assignWorkOrder = async (equipment) => {
  const { department, equipmentid, failuretype, priority, duedate } = equipment;

  const technicians = await User.find({ department, designation: "technician" });
  if (technicians.length === 0) return;

  let bestTechnician = null;
  let minPending = Infinity;

  for (const tech of technicians) {
    const count = await ModelWorkOrder.countDocuments({
      assignedto: tech.employeeid,
      status: "Pending"
    });

    if (count < minPending) {
      minPending = count;
      bestTechnician = tech;
    }
  }

  if (!bestTechnician) return;

  const workorderid = await generateWorkOrderId(department);

  const newWorkOrder = new ModelWorkOrder({
    workorderid,
    workordertype: 'Repair Maintenance',
    department,
    equipmentid,
    assignedto: bestTechnician.employeeid,
    fullname: bestTechnician.fullname,
    email: bestTechnician.email,
    phone: bestTechnician.phone,
    priority,
    status: "Pending",
    duedate,
    history: [{
      status: "Pending",
      commands: failuretype,
      createdBy: {
        email: "system@auto.com",
        userId: "auto",
        fullname: "Auto System"
      },
      timestamp: new Date()
    }]
  });

  await newWorkOrder.save();
  await sendNotificationEmails(bestTechnician, department);
};

const sendNotificationEmails = async (technician, department) => {
  const manager = await User.findOne({ department, designation: "manager" });

  const recipients = [technician.email];
  if (manager) recipients.push(manager.email);

  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: 'csoftleave@gmail.com',
      pass: 'xwmy slhx tftk beyc'
    }
  });

  const mailOptions = {
    from: `"Maintenance Bot" <${process.env.SMTP_EMAIL}>`,
    to: recipients.join(','),
    subject: "🔧 New Work Order Assigned",
    html: `
      <p>Hello,</p>
      <p>A new work order has been assigned to <strong>${technician.fullname}</strong> in the <strong>${department}</strong> department.</p>
      <p>Please login to the system for more details.</p>
      <br />
      <p>Thanks,<br/>Maintenance Bot</p>
    `
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log("📧 Email sent to:", recipients.join(', '));
  } catch (err) {
    console.error("❌ Failed to send email:", err);
  }
};

const createWorkOrder = async (req, res) => {
  console.log('Incoming Work Order:', req.body);
  
  try {
    const {
      workordertype,
      department,
      equipmentid,
      assignedto,
      fullname,
      email,
      phone,
      priority,
      status,
      duedate,
      commands,
      createdBy
    } = req.body;

    let createdByObj = {};
    try {
      createdByObj = typeof createdBy === 'string' ? JSON.parse(createdBy) : createdBy;
    } catch (err) {
      console.warn('Failed to parse createdBy:', err);
    }

    const workorderid = await generateWorkOrderId(department);

    const workOrderData = {
      workorderid,
      workordertype: workordertype || 'Fault Maintenance',
      department,
      equipmentid,
      assignedto,
      fullname,
      email,
      phone,
      priority,
      status: status || 'Pending',
      duedate,
      history: [{
        status: status || 'Pending',
        commands: Array.isArray(commands) ? commands.join(', ') : commands || '',
        createdBy: {
          userId: createdByObj?.userId || 'system',
          fullname: createdByObj?.fullname || 'System',
          email: createdByObj?.email || 'system@system.com'
        },
        timestamp: new Date()
      }]
    };

    const newWorkOrder = new ModelWorkOrder(workOrderData);
    const savedWorkOrder = await newWorkOrder.save();

    res.status(201).json(savedWorkOrder);
  } catch (error) {
    console.error("Error creating work order:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

const getWorkOrders = async (req, res) => {
  try {
    const workOrders = await ModelWorkOrder.find();
    res.status(200).json(workOrders);
  } catch (error) {
    console.error("Error fetching work orders:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

const updateWorkOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const updatedOrder = await ModelWorkOrder.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true
    });

    if (!updatedOrder) {
      return res.status(404).json({ message: "Work order not found" });
    }

    res.status(200).json({ message: "Work order updated successfully", updatedOrder });
  } catch (error) {
    console.error("Error updating work order:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

const deleteWorkOrder = async (req, res) => {
  try {
    const { id } = req.params;

    const deleted = await ModelWorkOrder.findByIdAndDelete(id);

    if (!deleted) {
      return res.status(404).json({ message: "Work order not found" });
    }

    res.status(200).json({ message: "Work order deleted successfully" });
  } catch (error) {
    console.error("Error deleting work order:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

module.exports = {
  getWorkOrders,
  updateWorkOrder,
  deleteWorkOrder,
  createWorkOrder,
  assignWorkOrder
};
