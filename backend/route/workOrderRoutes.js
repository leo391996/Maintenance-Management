// const express = require('express');
// const router = express.Router();
// const { scheduleWorkOrder, getWorkOrders, createWorkOrder, updateWorkOrder, getWorkOrderHistoryByEquipmentId} = require('../controller/workOrderController');
// const multer = require('multer');

// // Multer storage in memory (buffer)
// const storage = multer.memoryStorage();
// const upload = multer({ storage: storage });

// // Route to create a new work order with file upload
// router.post('/newworkorder', upload.single('file'), createWorkOrder);
// // Route to schedule work order
// router.post('/schedule', async (req, res) => {
//   try {
//     await scheduleWorkOrder(req, res);
//     res.status(200).send({ message: 'Work order scheduling process started successfully.' });
//   } catch (error) {
//     res.status(500).send({ message: 'Error scheduling work order', error });
//   }
// });

// router.get('/workorders', getWorkOrders);
// router.put('/workorders/:id', updateWorkOrder);
// router.get('/history/:equipmentid', getWorkOrderHistoryByEquipmentId);

// module.exports = router;




const express = require('express');
const router = express.Router();
const {
  scheduleWorkOrder,
  getWorkOrders,
  createWorkOrder,
  updateWorkOrder,
  getWorkOrderHistoryByEquipmentId,
  getLatestWorkOrderId
} = require('../controller/workOrderController');
const multer = require('multer');

// Multer storage in memory (buffer)
const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

// Route to create a new work order with file upload
router.post('/newworkorder', upload.single('file'), createWorkOrder);

// Route to update work order with file upload
router.put('/workorders/:id', upload.single('file'), updateWorkOrder); // ✅ FIXED HERE

// Route to schedule work order
router.post('/schedule', async (req, res) => {
  try {
    await scheduleWorkOrder(req, res);
    res.status(200).send({ message: 'Work order scheduling process started successfully.' });
  } catch (error) {
    res.status(500).send({ message: 'Error scheduling work order', error });
  }
});

router.get('/workorders', getWorkOrders);
router.get('/history/:equipmentid', getWorkOrderHistoryByEquipmentId);
router.get('/workorder/:department', getLatestWorkOrderId);
module.exports = router;
