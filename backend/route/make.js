const express = require('express');
const router = express.Router();
const userController = require('../controller/make');

router.post('/make', userController.MakeDetailspost);
router.get('/make', userController.MakeDetailsget);
router.put('/makeupdate/:id',userController.MakeDetailsupdate);
router.delete('/makedelete/:id',userController.MakeDetailsdelete)

module.exports = router;