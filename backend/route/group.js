const express = require('express');
const router = express.Router();
const userController = require('../controller/group');

router.post('/group', userController.GroupDetailspost);
router.get('/group', userController.GroupDetailsget);
router.put('/groupupdate/:id',userController.GroupDetailsupdate);
router.delete('/groupdelete/:id',userController.GroupDetailsdelete)

module.exports = router;