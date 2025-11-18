const s3 = require('../config/s3');
const { v4: uuidv4 } = require('uuid');
const path = require('path');

let urlname; 

exports.uploadPdfToS3 = async (req, res) => {
  // console.log('Received upload request.');

  if (!req.file) {
    console.error('❌ No file attached.');
    return res.status(400).json({ error: 'No file uploaded' });
  }

  // console.log('✅ File received:', req.file.originalname);
  // console.log('MIME Type:', req.file.mimetype);
  // console.log('Buffer Size:', req.file.buffer.length);

  const sanitizedFileName = req.file.originalname.replace(/\s+/g, '_'); // optional: replace spaces
  const key = `pdfs/${sanitizedFileName}`;
  

  const params = {
    Bucket: process.env.AWS_S3_BUCKET_NAME,
    Key: key,
    Body: req.file.buffer,
    ContentType: req.file.mimetype,
    ACL: 'public-read',
  };

  // console.log('🚀 Uploading to S3 with params:', params);
  

  try {
    const result = await s3.upload(params).promise();
    // console.log('✅ Upload successful:', result.Location);
    urlname = result.Location;
    console.log('urlname',urlname )
    return res.status(200).json({ message: 'Upload successful', url: result.Location });
  } catch (err) {
    console.error('🔥 Upload to S3 failed.');
    console.error(err);
    return res.status(500).json({ error: err.message });
  }
};

exports.getUploadedPdfUrl = (req, res) => {
  if (!urlname) {
    return res.status(404).json({ error: 'No file has been uploaded yet.' });
  }
  console.log('urlname',urlname)
  return res.status(200).json({ url: urlname });
};



