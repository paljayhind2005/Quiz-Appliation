const Quiz = require('../models/Quiz');
const Question = require('../models/Question');
const User = require('../models/User');
const logger = require('../utils/logger');
const { sendEmail } = require('../services/emailService');

// @desc    Start a new quiz
// @route   POST /api/quiz/start
// @access  Private
const startQuiz = async (req, res) => {
  try {
    const { category, questionCount = 10, timeLimit = 1800, difficulty } = req.body;
    const userId = req.user.id;

    // Check if user has an active quiz
    const activeQuiz = await Quiz.findOne({
      user: userId,
      status: 'in-progress'
    });

    if (activeQuiz) {
      return res.status(400).json({
        success: false,
        message: 'You already have an active quiz. Please complete or abandon it first.',
        data: { activeQuizId: activeQuiz._id }
      });
    }

    // Get random questions for the quiz
    const questions = await Question.getRandomQuestions(category, questionCount, difficulty);

    if (questions.length < questionCount) {
      return res.status(400).json({
        success: false,
        message: `Not enough questions available in ${category} category. Available: ${questions.length}, Requested: ${questionCount}`
      });
    }

    // Create quiz
    const quiz = await Quiz.create({
      user: userId,
      category,
      questions: questions.map(q => ({
        questionId: q._id,
        correctAnswer: q.correctAnswer,
        points: q.points || 1
      })),
      totalQuestions: questions.length,
      timeLimit,
      ipAddress: req.ip,
      userAgent: req.get('User-Agent'),
      browserFingerprint: req.headers['x-browser-fingerprint'] || ''
    });

    // Return quiz with questions (without correct answers)
    const quizResponse = {
      _id: quiz._id,
      category: quiz.category,
      totalQuestions: quiz.totalQuestions,
      timeLimit: quiz.timeLimit,
      startedAt: quiz.startedAt,
      questions: questions.map((q, index) => ({
        index,
        question: q.question,
        options: q.options.map(opt => ({ text: opt.text })),
        difficulty: q.difficulty,
        points: q.points || 1
      }))
    };

    logger.info(`Quiz started: ${quiz._id} by user ${userId}`);

    res.status(201).json({
      success: true,
      message: 'Quiz started successfully',
      data: quizResponse
    });
  } catch (error) {
    logger.error('Start quiz error:', error);
    res.status(500).json({
      success: false,
      message: 'Error starting quiz'
    });
  }
};

// @desc    Submit answer for a question
// @route   POST /api/quiz/:id/answer
// @access  Private
const submitAnswer = async (req, res) => {
  try {
    const { questionIndex, answer, timeSpent } = req.body;
    const quizId = req.params.id;
    const userId = req.user.id;

    const quiz = await Quiz.findOne({
      _id: quizId,
      user: userId,
      status: 'in-progress'
    });

    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found or already completed'
      });
    }

    // Check if quiz has timed out
    const timeElapsed = (Date.now() - quiz.startedAt.getTime()) / 1000;
    if (timeElapsed > quiz.timeLimit) {
      quiz.status = 'timeout';
      await quiz.save();
      
      return res.status(400).json({
        success: false,
        message: 'Quiz has timed out'
      });
    }

    // Validate question index
    if (questionIndex < 0 || questionIndex >= quiz.questions.length) {
      return res.status(400).json({
        success: false,
        message: 'Invalid question index'
      });
    }

    // Update answer
    quiz.questions[questionIndex].userAnswer = answer;
    quiz.questions[questionIndex].timeSpent = timeSpent || 0;
    
    await quiz.save();

    res.status(200).json({
      success: true,
      message: 'Answer submitted successfully'
    });
  } catch (error) {
    logger.error('Submit answer error:', error);
    res.status(500).json({
      success: false,
      message: 'Error submitting answer'
    });
  }
};

// @desc    Complete quiz
// @route   POST /api/quiz/:id/complete
// @access  Private
const completeQuiz = async (req, res) => {
  try {
    const { answers, totalTimeTaken, violations = [] } = req.body;
    const quizId = req.params.id;
    const userId = req.user.id;

    const quiz = await Quiz.findOne({
      _id: quizId,
      user: userId,
      status: 'in-progress'
    }).populate('questions.questionId');

    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found or already completed'
      });
    }

    // Update answers if provided
    if (answers && answers.length > 0) {
      answers.forEach(({ questionIndex, answer, timeSpent }) => {
        if (questionIndex >= 0 && questionIndex < quiz.questions.length) {
          quiz.questions[questionIndex].userAnswer = answer;
          quiz.questions[questionIndex].timeSpent = timeSpent || 0;
        }
      });
    }

    // Add violations
    quiz.violations = violations.map(v => ({
      type: v.type,
      timestamp: new Date(v.timestamp || Date.now()),
      details: v.details || ''
    }));

    // Mark as invalid if too many violations
    if (violations.length >= 5) {
      quiz.isValid = false;
    }

    // Complete the quiz
    quiz.status = 'completed';
    quiz.timeTaken = totalTimeTaken;
    quiz.completedAt = new Date();

    await quiz.save();

    // Update user statistics
    const user = await User.findById(userId);
    await user.updateQuizStats(quiz.correctAnswers, quiz.totalQuestions, quiz.timeTaken);

    // Update question usage statistics
    for (const q of quiz.questions) {
      if (q.questionId) {
        await q.questionId.updateUsageStats(q.isCorrect);
      }
    }

    // Prepare result
    const result = {
      quizId: quiz._id,
      category: quiz.category,
      score: quiz.score,
      correctAnswers: quiz.correctAnswers,
      totalQuestions: quiz.totalQuestions,
      percentage: quiz.percentage,
      timeTaken: quiz.timeTaken,
      timeLimit: quiz.timeLimit,
      violations: quiz.violations.length,
      isValid: quiz.isValid,
      completedAt: quiz.completedAt
    };

    logger.info(`Quiz completed: ${quiz._id} by user ${userId}, Score: ${quiz.score}/${quiz.totalQuestions}`);

    // Send result email
    try {
      await sendEmail({
        to: req.user.email,
        subject: `Quiz Results - ${quiz.category}`,
        template: 'quiz-result',
        data: {
          name: req.user.name,
          category: quiz.category,
          score: quiz.score,
          totalQuestions: quiz.totalQuestions,
          percentage: quiz.percentage.toFixed(2),
          timeTaken: Math.floor(quiz.timeTaken / 60),
          completedAt: quiz.completedAt.toLocaleDateString()
        }
      });
    } catch (emailError) {
      logger.error('Failed to send quiz result email:', emailError);
    }

    res.status(200).json({
      success: true,
      message: 'Quiz completed successfully',
      data: result
    });
  } catch (error) {
    logger.error('Complete quiz error:', error);
    res.status(500).json({
      success: false,
      message: 'Error completing quiz'
    });
  }
};

// @desc    Get quiz details
// @route   GET /api/quiz/:id
// @access  Private
const getQuiz = async (req, res) => {
  try {
    const quizId = req.params.id;
    const userId = req.user.id;

    const quiz = await Quiz.findOne({
      _id: quizId,
      user: userId
    }).populate('questions.questionId', 'question options explanation difficulty');

    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found'
      });
    }

    // If quiz is in progress, don't show correct answers
    let quizData = quiz.toObject();
    if (quiz.status === 'in-progress') {
      quizData.questions = quizData.questions.map(q => ({
        ...q,
        questionId: {
          ...q.questionId,
          options: q.questionId.options.map(opt => ({ text: opt.text }))
        }
      }));
    }

    res.status(200).json({
      success: true,
      data: quizData
    });
  } catch (error) {
    logger.error('Get quiz error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching quiz'
    });
  }
};

// @desc    Get user's quiz history
// @route   GET /api/quiz/history
// @access  Private
const getQuizHistory = async (req, res) => {
  try {
    const userId = req.user.id;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;

    const quizzes = await Quiz.getUserQuizHistory(userId, page, limit);
    const totalQuizzes = await Quiz.countDocuments({ user: userId });

    res.status(200).json({
      success: true,
      data: {
        quizzes,
        pagination: {
          currentPage: page,
          totalPages: Math.ceil(totalQuizzes / limit),
          totalQuizzes,
          hasNext: page < Math.ceil(totalQuizzes / limit),
          hasPrev: page > 1
        }
      }
    });
  } catch (error) {
    logger.error('Get quiz history error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching quiz history'
    });
  }
};

// @desc    Abandon quiz
// @route   POST /api/quiz/:id/abandon
// @access  Private
const abandonQuiz = async (req, res) => {
  try {
    const quizId = req.params.id;
    const userId = req.user.id;

    const quiz = await Quiz.findOneAndUpdate(
      {
        _id: quizId,
        user: userId,
        status: 'in-progress'
      },
      {
        status: 'abandoned',
        completedAt: new Date()
      },
      { new: true }
    );

    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found or already completed'
      });
    }

    logger.info(`Quiz abandoned: ${quiz._id} by user ${userId}`);

    res.status(200).json({
      success: true,
      message: 'Quiz abandoned successfully'
    });
  } catch (error) {
    logger.error('Abandon quiz error:', error);
    res.status(500).json({
      success: false,
      message: 'Error abandoning quiz'
    });
  }
};

module.exports = {
  startQuiz,
  submitAnswer,
  completeQuiz,
  getQuiz,
  getQuizHistory,
  abandonQuiz
};
