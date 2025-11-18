const express = require('express');
const router = express.Router();
const userController = require('../controller/department');

router.post('/department', userController.DeaprtmentDetailspost);
router.get('/department', userController.DeaprtmentDetailsget);
router.put('/departmentupdate/:id',userController.DeaprtmentDetailsupdate);
router.delete('/departmentdelete/:id',userController.DeaprtmentDetailsdelete)

module.exports = router;