// route/uploadRoutes.js
const express = require('express');
const router = express.Router();
const upload = require('../middleware/upload');
const { uploadPdfToS3 } = require('../controller/uploadController');
const { getUploadedPdfUrl  } = require('../controller/uploadController');


router.post('/upload', upload.single('file'), uploadPdfToS3);
router.get('/uploadedurl',getUploadedPdfUrl);
// router.get('/search', searchManualByModelNo);

module.exports = router;
 