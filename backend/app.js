const express = require('express');
const mongoose = require('mongoose');
const app = express();
const bodyParser = require('body-parser');
const cors = require('cors');
require('dotenv').config();
const path = require('path');
const user = require('./route/Registration');
const equipment = require('./route/equipment');
const spareparts = require('./route/spareparts');
const make = require('./route/make');
const department = require('./route/department');
const supplier = require('./route/supplier');
const group = require('./route/group');
const workorder = require('./route/workOrderRoutes');
const upload = require('./route/uploadRoutes');
const designation = require('./route/designation');
const { scheduleWorkOrder } = require('./controller/workOrderController');
const modelworkorder = require('./route/modelworkorder');
const modeleqipment = require('./route/modeleqipment');
const { monitorEquipmentChanges } = require('./controller/modelworkorder');

const cron = require('node-cron');
const moment = require('moment');
const Equipment = require('./models/equipment');
const Employee = require('./models/Registration'); 
const sendMail = require('./utils/expiration'); 

// CORS setup
app.use(cors({
  origin: "http://localhost:4200",
  methods: "GET, POST, PUT, DELETE, OPTIONS",
  allowedHeaders: "Content-Type, Authorization",
}));

// ✅ Body parser middleware (only once, and with correct limits)
app.use(bodyParser.json({ limit: '50mb' }));
app.use(bodyParser.urlencoded({ extended: true, limit: '50mb' }));

app.use('', express.static(path.join(__dirname, 'maintenance')));


// Routes
app.use('/api/user', user);
app.use('/api/user', equipment);
app.use('/api/user', spareparts);
app.use('/api/user', make); 
app.use('/api/user', department);
app.use('/api/user', supplier);
app.use('/api/user', group);
app.use('/api/user', workorder);
app.use('/api/user', upload);
app.use('/api/user', designation);
app.use('/api/user', modelworkorder);
app.use('/api/user', modeleqipment);



cron.schedule('0 9 * * *', async () => {
  const targetDate = moment().add(3, 'days').startOf('day').toDate();
  const nextDate = moment(targetDate).endOf('day').toDate();

  try {
    const equipments = await Equipment.find({
      expriationTo: { $gte: targetDate, $lte: nextDate },
      expriation: 'yes'
    });

    const managerDesignations = ['admin', 'manager', 'hod'];

    for (const equipment of equipments) {
      const managers = await Employee.find({
        department: equipment.department,
        designation: { $in: managerDesignations }
      });

      for (const manager of managers) {
        await sendMail({
          to: manager.email,
          subject: `Equipment Expiration Notice: ${equipment.equipmentname}`,
          text: `Dear ${manager.fullname},\n\nThe equipment "${equipment.equipmentname}" (ID: ${equipment.equipmentid}) in department "${equipment.department}" will expire on ${equipment.expriationTo}. Please take necessary action.\n\nRegards,\nMaintenance System`
        });
      }
    }
  } catch (error) {
    console.error('Error checking expirations:', error);
  }
});

module.exports = app;
