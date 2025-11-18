const moment = require('moment');
const mongoose = require('mongoose');
const Equipment = require('../models/equipment');
const User = require('../models/Registration');
const WorkOrder = require('../models/WorkOrder');
const nodemailer = require("nodemailer");

const sendWhatsAppMessage = require('../utils/whatsapp');
// const createWorkOrder = async (req, res) => {
//   try {
//     const {
//       workorderid,
//       workordertype,
//       department,
//       equipmentid,
//       equipmentlocation,
//       assignedto,
//       fullname,
//       email,
//       phone,
//       priority,
//       status,
//       duedate,
//       commands,
//       groupname,
//       sparepartcode,
//       sparepartname,
//     } = req.body;

//     // Construct Work Order Data
//     let workOrderData = {
//       workorderid,
//       workordertype,
//       department,
//       equipmentid,
//       equipmentlocation,
//       assignedto,
//       fullname,
//       email,
//       phone,
//       priority,
//       status,
//       duedate,
//       groupname,
//       sparepartcode,
//       sparepartname,
//       commands: Array.isArray(commands) ? commands : [commands], // Ensure it's an array
//     };

//     // If a file is uploaded, convert the image to base64 and store it
//     if (req.file) {
//       // Convert image buffer to base64 encoded string
//       const base64Image = req.file.buffer.toString('base64');

//       // Store the base64 encoded image
//       workOrderData.images = `data:${req.file.mimetype};base64,${base64Image}`;
//     }

//     // Save the work order to the database
//     const newWorkOrder = new WorkOrder(workOrderData);
//     const savedWorkOrder = await newWorkOrder.save();

//     res.status(201).json(savedWorkOrder);
//   } catch (error) {
//     console.error("Error creating work order:", error);
//     res.status(500).json({ error: "Internal Server Error" });
//   }
// };


const createWorkOrder = async (req, res) => {
  console.log(req.body);
  try {
    const {
      workorderid,
      workordertype,
      department,
      equipmentid,
      equipmentlocation,
      assignedto,
      fullname,
      email,
      phone,
      priority,
      status,
      duedate,
      commands,
      groupname,
      sparepartcode,
      sparepartname,
      createdBy, // should be a JSON string from frontend
      assignedby,
    } = req.body;

    // Parse createdBy
    let createdByObj = {};
    try {
      createdByObj = typeof createdBy === 'string' ? JSON.parse(createdBy) : createdBy;
    } catch (err) {
      createdByObj = {};
    }

    // Construct workOrderData
    let workOrderData = {
      workorderid,
      workordertype,
      department,
      equipmentid,
      equipmentlocation,
      assignedto,
      fullname,
      email,
      phone,
      priority,
      status,
      duedate,
      groupname,
      sparepartcode,
      sparepartname,
      assignedby,
      commands: Array.isArray(commands) ? commands : [commands],
    };

    // Convert uploaded image to base64
    if (req.file) {
      const base64Image = req.file.buffer.toString('base64');
      workOrderData.images = `data:${req.file.mimetype};base64,${base64Image}`;
    }

    // ✅ Add initial history entry
    workOrderData.history = [{
      status: status || 'Pending',
      commands: Array.isArray(commands) ? commands.join(', ') : commands || '',
      createdBy: {
        userId: createdByObj?.userId || 'system',
        fullname: createdByObj?.fullname || 'System',
        email: createdByObj?.email || 'system@system.com',
      },
      timestamp: new Date()
    }];

    // Save the work order to the database
    const newWorkOrder = new WorkOrder(workOrderData);
    const savedWorkOrder = await newWorkOrder.save();

    res.status(201).json(savedWorkOrder);
  } catch (error) {
    console.error("Error creating work order:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
};



// Generate a sequential workorderid like WO-01, WO-02, ...
// const getNextWorkOrderId = async () => {
//   const lastWorkOrder = await WorkOrder.findOne({}, {}, { sort: { workorderid: -1 } });

//   if (!lastWorkOrder || !/WO-(\d+)/.test(lastWorkOrder.workorderid)) {
//     return 'WO-01'; // Start with WO-01 if no work orders exist
//   }

//   const lastIdNumber = parseInt(lastWorkOrder.workorderid.split('-')[1], 10);
//   const nextIdNumber = (lastIdNumber + 1).toString().padStart(2, '0'); // Pad with leading zero
//   return `WO-${nextIdNumber}`;
// };


const getNextWorkOrderId = async (departmentShortName) => {
  const lastWorkOrder = await WorkOrder.findOne(
    { workorderid: { $regex: `^WO-${departmentShortName}-\\d+$` } },
    {},
    { sort: { workorderid: -1 } }
  );

  if (!lastWorkOrder) {
    return `WO-${departmentShortName}-01`;
  }

  const lastIdNumber = parseInt(lastWorkOrder.workorderid.split('-')[2], 10);
  const nextIdNumber = (lastIdNumber + 1).toString().padStart(2, '0');

  return `WO-${departmentShortName}-${nextIdNumber}`;
};

const scheduleWorkOrder = async () => {
  try {
    const equipments = await Equipment.find();
    if (equipments.length === 0) return;

    for (const equipment of equipments) {
      // Get due date based on last completed or installation date
      const lastCompletedWorkOrder = await WorkOrder.findOne({
        equipmentid: equipment.equipmentid, // FIXED
        status: 'Completed',
      }).sort({ createdAt: -1 });

      let dueDate;
      if (lastCompletedWorkOrder) {
        dueDate = moment(lastCompletedWorkOrder.duedate, "DD/MM/YYYY")
          .add(parseInt(equipment.maintenancedate), 'days')
          .format("DD/MM/YYYY");
      } else {
        const installationDate = moment(equipment.installationdate, "DD/MM/YYYY");
        dueDate = installationDate
          .add(parseInt(equipment.maintenancedate), 'days')
          .format("DD/MM/YYYY");
      }

      // Skip if pending work order already exists
      const existingWorkOrder = await WorkOrder.findOne({
        equipmentid: equipment.equipmentid, // FIXED
        status: 'Pending',
      });
      if (existingWorkOrder) continue;

      // Find technicians in same department
      const employees = await User.aggregate([
        { $match: { department: equipment.department, designation: "technician" } },
        {
          $lookup: {
            from: 'workorders',
            localField: 'tasks',
            foreignField: '_id',
            as: 'assignedTasks',
          },
        },
        { $addFields: { taskCount: { $size: '$assignedTasks' } } },
        { $sort: { taskCount: 1 } },
      ]);

      const availableEmployees = employees.filter(emp =>
        emp.assignedTasks.every(task => task.status !== 'Pending')
      );
      if (availableEmployees.length === 0) continue;

      const assignedEmployee = availableEmployees[0];

      // Generate short department code and ID
      const departmentShortName = equipment.department.slice(0, 2).toUpperCase(); // FIXED
      const workOrderId = await getNextWorkOrderId(departmentShortName);

      // Get spare part info if available
      const sparePart = equipment.spareparts && equipment.spareparts.length > 0 ? equipment.spareparts[0] : {};

      // Create new work order
      const newWorkOrder = new WorkOrder({
        workorderid: workOrderId,
        workordertype: 'SM',
        department: equipment.department,
        equipmentid: equipment.equipmentid, // FIXED
        equipmentname: equipment.equipmentname,
        equipmentlocation: equipment.location,
        priority: equipment.maintenancepriority,
        status: 'Pending',
        duedate: dueDate,
        createdat: new Date().toLocaleDateString('en-GB'),
        assignedto: assignedEmployee.employeeid,
        fullname: assignedEmployee.fullname,
        email: assignedEmployee.email,
        phone: assignedEmployee.phone,
        groupname: equipment.groupname,
        sparepartcode: sparePart.sparepartcode || '',
        sparepartname: sparePart.sparepartname || '',
        commands: [],
        image: equipment.image ? Buffer.from(equipment.image, 'base64') : undefined,
      });
       console.log('newWorkOrder',newWorkOrder)
      await newWorkOrder.save();

      // Assign task to employee
      await User.findByIdAndUpdate(assignedEmployee._id, {
        $push: { tasks: newWorkOrder._id },
      });
    }
  } catch (error) {
    console.error('❌ Error scheduling work order:', error);
  }
};








// const scheduleWorkOrder = async () => {
//   try {
//     // Fetch equipment that needs a work order based on installation date and maintenance schedule
//     const equipments = await Equipment.find();

//     if (equipments.length === 0) {
//       console.log(`⚠️ No equipment found.`);
//       return;
//     }

//     console.log("✅ Found Equipments:", equipments);

//     for (const equipment of equipments) {
//       console.log(`🚀 Processing equipment: ${equipment.equipmentname}`);

//       // Check if there's already a completed work order for this equipment
//       const lastCompletedWorkOrder = await WorkOrder.findOne({
//         equipmentid: equipment._id,
//         status: 'Completed',
//       }).sort({ createdAt: -1 });  // Sort by most recent

//       let dueDate;

//       if (lastCompletedWorkOrder) {
//         // If there's a completed work order, calculate the next due date from its due date
//         console.log(`📅 Found previous completed work order, due date: ${lastCompletedWorkOrder.duedate}`);
//         dueDate = moment(lastCompletedWorkOrder.duedate, "DD/MM/YYYY")
//           .add(parseInt(equipment.maintenancedate), 'days')
//           .format("DD/MM/YYYY");
//       } else {
//         // If no completed work order exists, use installation date
//         const installationDate = moment(equipment.installationdate, "DD/MM/YYYY");
//         dueDate = installationDate.add(parseInt(equipment.maintenancedate), 'days').format("DD/MM/YYYY");
//       }

//       console.log(`📅 Next Work order due date: ${dueDate}`);

//       // Check if there's already a pending work order for this equipment
//       const existingWorkOrder = await WorkOrder.findOne({
//         equipmentid: equipment._id,
//         status: 'Pending',
//       });

//       if (existingWorkOrder) {
//         console.log(`⚠️ Work order already exists for equipment: ${equipment.equipmentname}`);
//         continue;  // Skip creating a new work order for this equipment if one already exists
//       }

//       // Find available employees (technicians) in the same department
//       const employees = await User.aggregate([
//         { $match: { department: equipment.department, designation: "technician" } },
//         {
//           $lookup: {
//             from: 'workorders',
//             localField: 'tasks',
//             foreignField: '_id',
//             as: 'assignedTasks',
//           },
//         },
//         { $addFields: { taskCount: { $size: '$assignedTasks' } } },
//         { $sort: { taskCount: 1 } }, // Sort employees by task count (least tasks first)
//       ]);

//       // Filter employees with no pending work orders
//       const availableEmployees = employees.filter(employee => {
//         return employee.assignedTasks.every(task => task.status !== 'Pending');
//       });

//       if (availableEmployees.length === 0) {
//         console.log(`⚠️ No employees available in the ${equipment.department} department without pending tasks`);
//         continue;  // Skip if no employees are available
//       }

//       const assignedEmployee = availableEmployees[0]; // Assign the employee with no pending tasks

//       // Create the work order
//       const newWorkOrder = new WorkOrder({
//         workorderid: `WO-${Date.now()}`,
//         workordertype: 'Scheduled Maintenance',
//         department: equipment.department,
//         // equipmentid: new mongoose.Types.ObjectId(equipment._id),
//         equipmentid: equipment.equipmentid,
//         equipmentname: equipment.equipmentname,
//         equipmentlocation: equipment.location,
//         priority: equipment.maintenancepriority,
//         status: 'Pending',
//         duedate: dueDate,
//         createdat: new Date().toLocaleDateString('en-GB'),
//         // assignedto: new mongoose.Types.ObjectId(assignedEmployee._id),
//         assignedto: assignedEmployee.employeeid,
//         fullname: assignedEmployee.fullname,
//         email: assignedEmployee.email,
//         phone: assignedEmployee.phone,
//         commands: [],
//         // image: image ? Buffer.from(image, 'base64') : undefined, // Convert Base64 to Buffer
//         image: equipment.image ? Buffer.from(equipment.image, 'base64') : undefined,

//       });

//       console.log("📝 Saving Work Order:", newWorkOrder);
//       await newWorkOrder.save();

//       // Update the employee's task list
//       await User.findByIdAndUpdate(assignedEmployee._id, {
//         $push: { tasks: newWorkOrder._id },
//       });

//       console.log(`✅ Work order ${newWorkOrder.workorderid} assigned to ${assignedEmployee.fullname}`);
//     }
//   } catch (error) {
//     console.error('❌ Error scheduling work order:', error);
//   }
// };
 const getWorkOrders = async (req, res) => {
  console.log(req.body)
  try {
    const spareparts = await WorkOrder.find();
    res.status(200).json(spareparts);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
// Update Work Order (New Function)
const updateWorkOrder = async (req, res) => {
  console.log('📥 Incoming update request:', req.body);

  try {
    const { id } = req.params;
    const updates = req.body;

    // Step 1: Get current work order
    const currentWorkOrder = await WorkOrder.findById(id);
    if (!currentWorkOrder) {
      console.log('❌ Work Order not found');
      return res.status(404).json({ message: "Work Order not found" });
    }

    const wasStatus = currentWorkOrder.status;
    console.log(`🔄 Previous Status: ${wasStatus}`);

    // Step 2: Update work order
    const updatedWorkOrder = await WorkOrder.findByIdAndUpdate(id, updates, { new: true });

    if (!updatedWorkOrder) {
      console.log('❌ Failed to update work order');
      return res.status(500).json({ message: "Update failed" });
    }

    console.log(`✅ Updated Status: ${updatedWorkOrder.status}`);

    // Step 3: Check for status change to "In Progress"
    if (wasStatus !== 'In Progress' && updatedWorkOrder.status === 'In Progress') {
      console.log('📣 Status changed to In Progress. Triggering notification...');
      // const notifyManagerOnStatusChange = require('../utils/notifyManagerOnStatusChange');
      await notifyManagerOnStatusChange(updatedWorkOrder);
    } else {
      console.log('ℹ️ No notification triggered. Status didn\'t change to In Progress.');
    }

    res.status(200).json({
      message: "Work Order updated successfully",
      updatedWorkOrder
    });

  } catch (error) {
    console.error("❌ Error updating work order:", error.message);
    res.status(500).json({ error: error.message });
  }
};

// const updateWorkOrder = async (req, res) => {
//   console.log(req.body);
//   try {
//     const workOrderId = req.params.id;
//     const workOrder = await WorkOrder.findById(workOrderId);
//     if (!workOrder) return res.status(404).json({ message: "Work Order not found" });

//     // Save previous status to compare
//     const wasStatus = workOrder.status;

//     // Get new updates from request
//     const { status, commands } = req.body;
//     const createdBy = JSON.parse(req.body.createdBy || '{}');

//     let hasChanges = false;
//     const historyEntry = {};

//     // ✅ Check and update status
//     if (status && status !== workOrder.status) {
//       workOrder.status = status;
//       historyEntry.status = status;
//       hasChanges = true;
//     }

//     // ✅ Check and update commands
//     if (commands) {
//       historyEntry.commands = commands;
//       hasChanges = true;
//     }

//     // ✅ Handle file/image if present
//     if (req.file) {
//       const base64Image = req.file.buffer.toString("base64");
//       workOrder.images = `data:${req.file.mimetype};base64,${base64Image}`;
//       hasChanges = true;
//     }

//     // ✅ Add history only if something changed
//     if (hasChanges) {
//       historyEntry.createdBy = {
//         userId: createdBy.userId || "system",
//         fullname: createdBy.fullname || "System",
//         email: createdBy.email || "system@system.com"
//       };
//       historyEntry.timestamp = new Date();

//       workOrder.history.push(historyEntry);
//     }

//     // ✅ Save updated work order
//     const updated = await workOrder.save();


// // Check if the new status entry is 'In Progress' and not repeated
// const lastHistoryEntry = updated.history?.[updated.history.length - 1];
// const statusChangedToInProgress =
//   lastHistoryEntry?.status === 'In Progress' &&
//   updated.history.filter(h => h.status === 'In Progress').length === 1;

// if (statusChangedToInProgress) {
//   await notifyManagerOnStatusChange(updated);
// }



//     return res.status(200).json({
//       message: "Work Order updated",
//       workOrder: updated
//     });

//   } catch (error) {
//     console.error("❌ Update error:", error);
//     res.status(500).json({ error: "Internal Server Error" });
//   }
// };




// const updateWorkOrder = async (req, res) => {
//   console.log(req.body)
//   try {
//     const workOrderId = req.params.id;
//     const workOrder = await WorkOrder.findById(workOrderId);
//     if (!workOrder) return res.status(404).json({ message: "Work Order not found" });

//     // Get form fields
//     const { status, commands } = req.body;
//     const createdBy = JSON.parse(req.body.createdBy || '{}');

//     let hasChanges = false;

//     const historyEntry = {};

//     // Update status if changed
//     if (status && status !== workOrder.status) {
//       workOrder.status = status;
//       historyEntry.status = status;
//       hasChanges = true;
//     }
  
//     // Update command (optional)
//     if (commands) {
//       historyEntry.commands = commands;
//       hasChanges = true;
//     }

//     // Image handling
//     if (req.file) {
//       const base64Image = req.file.buffer.toString("base64");
//       workOrder.images = `data:${req.file.mimetype};base64,${base64Image}`;
//       hasChanges = true;
//     }

//     // Add to history if anything changed
//     if (hasChanges) {
//       historyEntry.createdBy = {
//         userId: createdBy.userId || "system",
//         fullname: createdBy.fullname || "System",
//         email: createdBy.email || "system@system.com"
//       };
//       historyEntry.timestamp = new Date();

//       workOrder.history.push(historyEntry);
//     }

  

//     const updated = await workOrder.save();

//     return res.status(200).json({
//       message: "Work Order updated",
//       workOrder: updated
//     });

//   } catch (error) {
//     console.error("Update error:", error);
//     res.status(500).json({ error: "Internal Server Error" });
//   }
// };










// const updateWorkOrder = async (req, res) => {
//   console.log(req.body);
//   try {
//     const { id } = req.params;
//     const updates = req.body;

//     // 1. Fetch current work order
//     const currentWorkOrder = await WorkOrder.findById(id);
//     if (!currentWorkOrder) {
//       return res.status(404).json({ message: "Work Order not found" });
//     }

//     const wasStatus = currentWorkOrder.status;
//     const willBeStatus = updates.status;

//     // 2. Update the work order
//     const updatedWorkOrder = await WorkOrder.findByIdAndUpdate(id, updates, { new: true });

//     // 3. Send notification only if status changed to 'In Progress'
//     if (wasStatus !== 'In Progress' && willBeStatus === 'In Progress') {
//       await notifyManagerOnStatusChange(updatedWorkOrder);
//     }

//     res.status(200).json({ message: "Work Order updated successfully", updatedWorkOrder });
//   } catch (error) {
//     res.status(500).json({ error: error.message });
//   }
// };



// Delete Work Order (New Function)
const deleteWorkOrder = async (req, res) => {
  try {
    const { id } = req.params;

    const deletedWorkOrder = await WorkOrder.findByIdAndDelete(id);

    if (!deletedWorkOrder) {
      return res.status(404).json({ message: "Work Order not found" });
    }

    // Remove the work order from the assigned employee's task list
    await User.updateMany(
      { tasks: deletedWorkOrder._id },
      { $pull: { tasks: deletedWorkOrder._id } }
    );

    res.status(200).json({ message: "Work Order deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
const notifyManagerOnStatusChange = async (workOrder) => {
  try {
    if (workOrder.status !== 'In Progress') return;

    const department = workOrder.department;

    // 🔍 Find all managers in the department
    const managers = await User.find({ department, designation: 'manager' });

    if (!managers || managers.length === 0) {
      console.log('❗ No manager found in this department');
      return;
    }

    // 📨 Collect recipient emails and phones
    const recipientEmails = managers.map(manager => manager.email);
    const recipientPhones = managers.map(manager => manager.phone);
    console.log(recipientPhones)

    // 👉 Add assignedby email if Emergency Repair
    if (workOrder.workordertype === 'Emergency Repair' && workOrder.assignedby) {
      recipientEmails.push(workOrder.assignedby);
    }

    // ✅ Send Email Notification
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: 'csoftleave@gmail.com',
        pass: 'xwmy slhx tftk beyc',
      },
    });

    const mailOptions = {
      from: '"Maintenance System" <csoftleave@gmail.com>',
      to: recipientEmails,
      subject: `Work Order ${workOrder.workorderid} Updated`,
      text: `Status of Work Order "${workOrder.workorderid}" is now "In Progress".\n\nLocation: ${workOrder.equipmentlocation}\nDue Date: ${workOrder.duedate}`,
    };

    await transporter.sendMail(mailOptions);
    console.log(`📧 Email sent to: ${recipientEmails.join(', ')}`);

    // ✅ Send WhatsApp Notifications
    for (const phone of recipientPhones) {
      if (!phone) continue; // skip if phone number is missing

      await sendWhatsAppMessage(
        phone,
        `Work Order ${workOrder.workorderid} is now In Progress.\nLocation: ${workOrder.equipmentlocation}\nDue Date: ${workOrder.duedate}`
      );
    }

  } catch (error) {
    console.error("❌ Error sending notification:", error);
  }
};

// const notifyManagerOnStatusChange = async (workOrder) => {
//   console.log(workOrder)
//   try {
//     if (workOrder.status !== 'In Progress') return;

//     const department = workOrder.department;

//     // Find all managers in the department
//     const managers = await User.find({
//       department,
//       designation: 'manager'
//     });

//     if (!managers || managers.length === 0) {
//       console.log('❗ No manager found in this department');
//       return;
//     }

//     let recipientEmails = managers.map(manager => manager.email);

//     // 👉 Add assignedby email ONLY if it's an Emergency Repair
//     if (workOrder.workordertype === 'Emergency Repair' && workOrder.assignedby) {
//       recipientEmails.push(workOrder.assignedby);
//     }

//     const transporter = nodemailer.createTransport({
//       service: 'gmail',
//       auth: {
//         user: 'csoftleave@gmail.com',
//         pass: 'xwmy slhx tftk beyc'
//       }
//     });

//     const mailOptions = {
//       from: '"Maintenance System" <csoftleave@gmail.com>',
//       to: recipientEmails, // supports array or comma-separated string
//       subject: `Work Order ${workOrder.workorderid} Updated`,
//       text: `Status of Work Order "${workOrder.workorderid}" is now "In Progress".\n\nLocation: ${workOrder.equipmentlocation}\nDue Date: ${workOrder.duedate}`
//     };

//     await transporter.sendMail(mailOptions);
//     console.log(`📧 Email sent to: ${recipientEmails.join(', ')}`);
//   } catch (error) {
//     console.error("❌ Error sending notification:", error);
//   }
// };
const getWorkOrderHistoryByEquipmentId = async (req, res) => {
  const { equipmentid } = req.params;
  try {
    const history = await WorkOrder.find({ equipmentid }).sort({ updatedAt: -1 });
    res.status(200).json(history);
  } catch (err) {
    console.error("Error fetching work order history:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

// const notifyManagerOnStatusChange = async (workOrder) => {
//   try {
//     if (workOrder.status !== 'In Progress') return;

//     const department = workOrder.department;

//     const manager = await User.findOne({
//       department,
//       designation: 'manager'
//     });

//     if (!manager) {
//       console.log('❗ No manager found in this department');
//       return;
//     }

//     const transporter = nodemailer.createTransport({
//       service: 'gmail',
//       auth: {
//         user: 'csoftleave@gmail.com',
//         pass: 'xwmy slhx tftk beyc'
//       }
//     });

//     const mailOptions = {
//       from: '"Maintenance System" <csoftleave@gmail.com>',
//       to: manager.email,
//       subject: `Work Order ${workOrder.workorderid} Updated`,
//       text: `Status of Work Order "${workOrder.workorderid}" is now "In Progress".\n\nLocation: ${workOrder.equipmentlocation}\nDue Date: ${workOrder.duedate}`
//     };

//     await transporter.sendMail(mailOptions);
//     console.log(`📧 Email sent to manager: ${manager.email}`);
//   } catch (error) {
//     console.error("❌ Error sending notification:", error);
//   }
// };

const getLatestWorkOrderId = async (req, res) => {
  try {
    const dept = req.params.department;
    const deptShort = dept.slice(0, 2).toUpperCase();

    // Find all workorder IDs and extract serial numbers
    const allWorkOrders = await WorkOrder.find(
      { workorderid: { $regex: /^WO-\w{2}-\d+$/ } },
      { workorderid: 1 }
    );

    let maxSerial = 0;

    allWorkOrders.forEach((order) => {
      const match = order.workorderid.match(/^WO-\w{2}-(\d+)$/);
      if (match && match[1]) {
        const serial = parseInt(match[1], 10);
        if (serial > maxSerial) {
          maxSerial = serial;
        }
      }
    });

    const newSerial = maxSerial + 1;
    const newWorkOrderId = `WO-${deptShort}-${newSerial.toString().padStart(2, '0')}`;

    res.json({ workorderid: newWorkOrderId });
  } catch (error) {
    console.error('Error generating workorder ID:', error);
    res.status(500).json({ error: 'Server error' });
  }
};



module.exports = { scheduleWorkOrder, getWorkOrders, updateWorkOrder, deleteWorkOrder,createWorkOrder,notifyManagerOnStatusChange, getWorkOrderHistoryByEquipmentId,getLatestWorkOrderId};