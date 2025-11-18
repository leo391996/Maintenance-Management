const express = require('express');
const router = express.Router();
const userController = require('../controller/Registration');

router.post('/Register',userController.RegisterDetails);
router.post('/login',userController.LoginDetails);
router.get('/Register', userController.LoginDetailsget);
router.put('/userupdate/:id',userController.userDetailsupdate);
router.delete('/userdelete/:id',userController.userDetailsdelete)

module.exports = router;