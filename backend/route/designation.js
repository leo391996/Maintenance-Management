const express = require('express');
const router = express.Router();
const userController = require('../controller/designation');

router.post('/designation', userController.DesignationDetailspost);
router.get('/designation', userController.DesignationDetailsget);
router.put('/designationupdate/:id',userController.DesignationDetailsupdate);
router.delete('/designationdelete/:id',userController.DesignationDetailsdelete)

module.exports = router;