// server/s3-upload-service.js
const AWS = require('aws-sdk');
const { v4: uuidv4 } = require('uuid');

// Configure AWS with your credentials from environment variables
// It's crucial not to hardcode these values!
AWS.config.update({
  accessKeyId: process.env.AWS_ACCESS_KEY_ID,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  region: process.env.AWS_REGION
});

const s3 = new AWS.S3();

/**
 * Uploads a base64 encoded image to an S3 bucket.
 * @param {string} base64Data The base64 string including the data URI prefix (e.g., 'data:image/jpeg;base64,...').
 * @returns {Promise<string>} The public URL of the uploaded image.
 */
async function uploadBase64Image(base64Data) {
  // Check if base64Data exists and has the correct format
  if (!base64Data || !base64Data.startsWith('data:')) {
    throw new Error('Invalid base64 data provided.');
  }

  // Extract the image type (e.g., 'jpeg') and the base64 data itself
  const matches = base64Data.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
  if (!matches || matches.length !== 3) {
    throw new Error('Invalid base64 data format.');
  }
  const imageType = matches[1];
  const buffer = Buffer.from(matches[2], 'base64');
  
  // Generate a unique file name to prevent conflicts
  const fileName = `${uuidv4()}.${imageType.split('/')[1]}`;

  const params = {
    Bucket: process.env.S3_BUCKET_NAME,
    Key: fileName,
    Body: buffer,
    ContentType: imageType,
    ACL: 'public-read' // This makes the image publicly accessible via URL
  };

  try {
    const data = await s3.upload(params).promise();
    // The data object contains the public URL of the uploaded image
    return data.Location;
  } catch (error) {
    console.error('S3 upload error:', error);
    throw new Error('Failed to upload image to S3.');
  }
}

module.exports = { uploadBase64Image };


// server/routes/records.js (updated portion)
const { uploadBase64Image } = require('../s3-upload-service');
// ... your other imports

router.post('/create', async (req, res) => {
  try {
    const { 
      // ... other form fields
      picture: base64Picture 
    } = req.body;

    // Call the new S3 upload function before saving to the database
    let pictureUrl = null;
    if (base64Picture) {
      pictureUrl = await uploadBase64Image(base64Picture);
    }
    
    // Now create the record, saving the URL instead of the base64 string
    const newRecord = await FormRecord.create({
      // ... other fields
      picture: pictureUrl,
      // ...
    });

    res.status(201).json(newRecord);

  } catch (error) {
    console.error('Create record error:', error);
    // You can now return a more specific error message to the client
    res.status(500).json({ error: 'Failed to create record. ' + error.message });
  }
});
