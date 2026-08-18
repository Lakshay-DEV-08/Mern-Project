import express from 'express';
import { upload } from '../middleware/uploadMiddleware.js';
import { uploadToCloudinary } from '../utils/cloudinaryUpload.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

// @desc    Upload product image to Cloudinary
// @route   POST /api/upload
// @access  Private/Admin
router.post('/', protect, admin, upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No image file uploaded' });
    }

    const result = await uploadToCloudinary(req.file.buffer, 'ecommerce_products');

    res.json({
      url: result.url,
      public_id: result.public_id,
      message: 'Image uploaded successfully',
    });
  } catch (error) {
    console.error('Image upload error:', error);
    res.status(500).json({ message: error.message || 'Image upload failed' });
  }
});

export default router;
