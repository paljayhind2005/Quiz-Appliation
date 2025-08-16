const express = require('express');
const {
  startQuiz,
  submitAnswer,
  completeQuiz,
  getQuiz,
  getQuizHistory,
  abandonQuiz
} = require('../controllers/quizController');
const { protect } = require('../middleware/auth');
const { validate, quizSchemas, objectIdSchema, sanitizeInput } = require('../middleware/validation');

const router = express.Router();

// Apply input sanitization and authentication to all routes
router.use(sanitizeInput);
router.use(protect);

// @route   POST /api/quiz/start
// @desc    Start a new quiz
// @access  Private
router.post('/start',
  validate(quizSchemas.start),
  startQuiz
);

// @route   POST /api/quiz/:id/answer
// @desc    Submit answer for a question
// @access  Private
router.post('/:id/answer',
  validate(objectIdSchema, 'params.id'),
  validate(quizSchemas.submitAnswer),
  submitAnswer
);

// @route   POST /api/quiz/:id/complete
// @desc    Complete quiz and get results
// @access  Private
router.post('/:id/complete',
  validate(objectIdSchema, 'params.id'),
  validate(quizSchemas.complete),
  completeQuiz
);

// @route   GET /api/quiz/:id
// @desc    Get quiz details
// @access  Private
router.get('/:id',
  validate(objectIdSchema, 'params.id'),
  getQuiz
);

// @route   GET /api/quiz/history
// @desc    Get user's quiz history
// @access  Private
router.get('/history', getQuizHistory);

// @route   POST /api/quiz/:id/abandon
// @desc    Abandon current quiz
// @access  Private
router.post('/:id/abandon',
  validate(objectIdSchema, 'params.id'),
  abandonQuiz
);

module.exports = router;
