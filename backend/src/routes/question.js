const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const { sanitizeInput } = require('../middleware/validation');

const router = express.Router();

// Apply input sanitization to all routes
router.use(sanitizeInput);

// @route   GET /api/questions
// @desc    Get questions (with pagination)
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    // This would typically fetch questions from database
    res.status(200).json({
      success: true,
      data: [],
      message: 'Questions endpoint - to be implemented'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   POST /api/questions
// @desc    Create new question (Admin only)
// @access  Private/Admin
router.post('/', protect, authorize('admin'), async (req, res) => {
  try {
    res.status(201).json({
      success: true,
      message: 'Create question endpoint - to be implemented'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

module.exports = router;
