const Joi = require('joi');
const logger = require('../utils/logger');

// Generic validation middleware
const validate = (schema, property = 'body') => {
  return (req, res, next) => {
    const { error } = schema.validate(req[property], {
      abortEarly: false,
      allowUnknown: false,
      stripUnknown: true
    });

    if (error) {
      const errorMessage = error.details.map(detail => detail.message).join(', ');
      logger.warn('Validation error:', { error: errorMessage, url: req.url, method: req.method });
      
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors: error.details.map(detail => ({
          field: detail.path.join('.'),
          message: detail.message
        }))
      });
    }

    next();
  };
};

// User validation schemas
const userSchemas = {
  register: Joi.object({
    name: Joi.string().trim().min(2).max(50).required(),
    email: Joi.string().email().lowercase().required(),
    password: Joi.string().min(6).max(128).required(),
    role: Joi.string().valid('user', 'admin').default('user')
  }),

  login: Joi.object({
    email: Joi.string().email().lowercase().required(),
    password: Joi.string().required()
  }),

  updateProfile: Joi.object({
    name: Joi.string().trim().min(2).max(50),
    email: Joi.string().email().lowercase()
  }),

  changePassword: Joi.object({
    currentPassword: Joi.string().required(),
    newPassword: Joi.string().min(6).max(128).required(),
    confirmPassword: Joi.string().valid(Joi.ref('newPassword')).required()
  })
};

// Question validation schemas
const questionSchemas = {
  create: Joi.object({
    question: Joi.string().trim().min(10).max(1000).required(),
    options: Joi.array().items(
      Joi.object({
        text: Joi.string().trim().min(1).max(200).required()
      })
    ).length(4).required(),
    correctAnswer: Joi.number().integer().min(0).max(3).required(),
    category: Joi.string().valid('Java', 'SQL', 'JavaScript', 'Python', 'React', 'Node.js', 'MongoDB', 'General').required(),
    difficulty: Joi.string().valid('Easy', 'Medium', 'Hard').default('Medium'),
    explanation: Joi.string().trim().max(500).allow(''),
    tags: Joi.array().items(Joi.string().trim().lowercase().max(20)).max(5)
  }),

  update: Joi.object({
    question: Joi.string().trim().min(10).max(1000),
    options: Joi.array().items(
      Joi.object({
        text: Joi.string().trim().min(1).max(200).required()
      })
    ).length(4),
    correctAnswer: Joi.number().integer().min(0).max(3),
    category: Joi.string().valid('Java', 'SQL', 'JavaScript', 'Python', 'React', 'Node.js', 'MongoDB', 'General'),
    difficulty: Joi.string().valid('Easy', 'Medium', 'Hard'),
    explanation: Joi.string().trim().max(500).allow(''),
    tags: Joi.array().items(Joi.string().trim().lowercase().max(20)).max(5),
    isActive: Joi.boolean()
  }),

  search: Joi.object({
    q: Joi.string().trim().min(2).max(100),
    category: Joi.string().valid('Java', 'SQL', 'JavaScript', 'Python', 'React', 'Node.js', 'MongoDB', 'General'),
    difficulty: Joi.string().valid('Easy', 'Medium', 'Hard'),
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(20)
  })
};

// Quiz validation schemas
const quizSchemas = {
  start: Joi.object({
    category: Joi.string().valid('Java', 'SQL', 'JavaScript', 'Python', 'React', 'Node.js', 'MongoDB', 'General').required(),
    questionCount: Joi.number().integer().min(5).max(50).default(10),
    timeLimit: Joi.number().integer().min(300).max(7200).default(1800), // 5 minutes to 2 hours
    difficulty: Joi.string().valid('Easy', 'Medium', 'Hard')
  }),

  submitAnswer: Joi.object({
    questionIndex: Joi.number().integer().min(0).required(),
    answer: Joi.number().integer().min(0).max(3).required(),
    timeSpent: Joi.number().integer().min(0).max(300).default(0)
  }),

  complete: Joi.object({
    answers: Joi.array().items(
      Joi.object({
        questionIndex: Joi.number().integer().min(0).required(),
        answer: Joi.number().integer().min(0).max(3).required(),
        timeSpent: Joi.number().integer().min(0).max(300).default(0)
      })
    ).required(),
    totalTimeTaken: Joi.number().integer().min(0).required(),
    violations: Joi.array().items(
      Joi.object({
        type: Joi.string().valid('tab-switch', 'window-blur', 'copy-paste', 'right-click', 'developer-tools', 'fullscreen-exit').required(),
        timestamp: Joi.date().default(Date.now),
        details: Joi.string().max(200).allow('')
      })
    ).default([])
  })
};

// Upload validation schemas
const uploadSchemas = {
  webcam: Joi.object({
    quizId: Joi.string().pattern(/^[0-9a-fA-F]{24}$/).required(),
    timestamp: Joi.date().default(Date.now)
  })
};

// Pagination validation
const paginationSchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
  sort: Joi.string().valid('createdAt', '-createdAt', 'name', '-name', 'score', '-score').default('-createdAt')
});

// MongoDB ObjectId validation
const objectIdSchema = Joi.string().pattern(/^[0-9a-fA-F]{24}$/);

// Custom validation for file uploads
const validateFileUpload = (allowedTypes = [], maxSize = 5 * 1024 * 1024) => {
  return (req, res, next) => {
    if (!req.file && !req.files) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded'
      });
    }

    const files = req.files || [req.file];
    
    for (const file of files) {
      // Check file type
      if (allowedTypes.length > 0 && !allowedTypes.includes(file.mimetype)) {
        return res.status(400).json({
          success: false,
          message: `Invalid file type. Allowed types: ${allowedTypes.join(', ')}`
        });
      }

      // Check file size
      if (file.size > maxSize) {
        return res.status(400).json({
          success: false,
          message: `File too large. Maximum size: ${maxSize / (1024 * 1024)}MB`
        });
      }
    }

    next();
  };
};

// Sanitize input to prevent XSS
const sanitizeInput = (req, res, next) => {
  const sanitize = (obj) => {
    for (const key in obj) {
      if (typeof obj[key] === 'string') {
        obj[key] = obj[key].replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
      } else if (typeof obj[key] === 'object' && obj[key] !== null) {
        sanitize(obj[key]);
      }
    }
  };

  if (req.body) sanitize(req.body);
  if (req.query) sanitize(req.query);
  if (req.params) sanitize(req.params);

  next();
};

module.exports = {
  validate,
  userSchemas,
  questionSchemas,
  quizSchemas,
  uploadSchemas,
  paginationSchema,
  objectIdSchema,
  validateFileUpload,
  sanitizeInput
};
