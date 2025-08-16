const mongoose = require('mongoose');

const quizSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: ['Java', 'SQL', 'JavaScript', 'Python', 'React', 'Node.js', 'MongoDB', 'General'],
    index: true
  },
  questions: [{
    questionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Question',
      required: true
    },
    userAnswer: {
      type: Number,
      min: 0,
      max: 3
    },
    correctAnswer: {
      type: Number,
      required: true
    },
    isCorrect: {
      type: Boolean,
      default: false
    },
    points: {
      type: Number,
      default: 1
    },
    timeSpent: {
      type: Number, // in seconds
      default: 0
    }
  }],
  score: {
    type: Number,
    default: 0,
    index: true
  },
  totalQuestions: {
    type: Number,
    required: true
  },
  correctAnswers: {
    type: Number,
    default: 0
  },
  percentage: {
    type: Number,
    default: 0
  },
  timeTaken: {
    type: Number, // in seconds
    required: true,
    index: true
  },
  timeLimit: {
    type: Number, // in seconds
    default: 1800 // 30 minutes default
  },
  status: {
    type: String,
    enum: ['in-progress', 'completed', 'abandoned', 'timeout'],
    default: 'in-progress',
    index: true
  },
  startedAt: {
    type: Date,
    default: Date.now,
    index: true
  },
  completedAt: {
    type: Date,
    index: true
  },
  webcamImages: [{
    filename: String,
    timestamp: {
      type: Date,
      default: Date.now
    },
    path: String
  }],
  ipAddress: {
    type: String,
    required: true
  },
  userAgent: {
    type: String,
    required: true
  },
  browserFingerprint: {
    type: String
  },
  violations: [{
    type: {
      type: String,
      enum: ['tab-switch', 'window-blur', 'copy-paste', 'right-click', 'developer-tools', 'fullscreen-exit']
    },
    timestamp: {
      type: Date,
      default: Date.now
    },
    details: String
  }],
  isValid: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Compound indexes for performance
quizSchema.index({ user: 1, createdAt: -1 });
quizSchema.index({ category: 1, status: 1, createdAt: -1 });
quizSchema.index({ score: -1, timeTaken: 1 }); // For leaderboard
quizSchema.index({ status: 1, completedAt: -1 });
quizSchema.index({ percentage: -1, timeTaken: 1 }); // Alternative leaderboard sorting

// Virtual for quiz duration
quizSchema.virtual('duration').get(function() {
  if (this.completedAt && this.startedAt) {
    return Math.floor((this.completedAt - this.startedAt) / 1000);
  }
  return null;
});

// Virtual for average time per question
quizSchema.virtual('avgTimePerQuestion').get(function() {
  if (this.timeTaken && this.totalQuestions) {
    return Math.floor(this.timeTaken / this.totalQuestions);
  }
  return null;
});

// Pre-save middleware to calculate scores and percentages
quizSchema.pre('save', function(next) {
  if (this.isModified('questions') || this.isNew) {
    let correctCount = 0;
    let totalPoints = 0;
    
    this.questions.forEach(q => {
      if (q.userAnswer !== undefined && q.userAnswer === q.correctAnswer) {
        q.isCorrect = true;
        correctCount++;
        totalPoints += q.points || 1;
      } else {
        q.isCorrect = false;
      }
    });
    
    this.correctAnswers = correctCount;
    this.score = totalPoints;
    this.percentage = this.totalQuestions > 0 ? (correctCount / this.totalQuestions) * 100 : 0;
  }
  
  // Set completion time if status is completed
  if (this.isModified('status') && this.status === 'completed' && !this.completedAt) {
    this.completedAt = new Date();
  }
  
  next();
});

// Static method to get leaderboard for a category
quizSchema.statics.getLeaderboard = function(category = null, limit = 10, timeframe = null) {
  const matchStage = {
    status: 'completed',
    isValid: true
  };
  
  if (category) {
    matchStage.category = category;
  }
  
  if (timeframe) {
    const now = new Date();
    let startDate;
    
    switch(timeframe) {
      case 'today':
        startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        break;
      case 'week':
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case 'month':
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        break;
      default:
        startDate = null;
    }
    
    if (startDate) {
      matchStage.completedAt = { $gte: startDate };
    }
  }
  
  return this.aggregate([
    { $match: matchStage },
    {
      $lookup: {
        from: 'users',
        localField: 'user',
        foreignField: '_id',
        as: 'userInfo',
        pipeline: [
          { $project: { name: 1, email: 1, avatar: 1 } }
        ]
      }
    },
    { $unwind: '$userInfo' },
    {
      $group: {
        _id: '$user',
        bestScore: { $max: '$score' },
        bestPercentage: { $max: '$percentage' },
        bestTime: { $min: '$timeTaken' },
        totalQuizzes: { $sum: 1 },
        avgScore: { $avg: '$score' },
        avgPercentage: { $avg: '$percentage' },
        userInfo: { $first: '$userInfo' },
        category: { $first: '$category' }
      }
    },
    {
      $project: {
        _id: 0,
        userId: '$_id',
        name: '$userInfo.name',
        email: '$userInfo.email',
        avatar: '$userInfo.avatar',
        bestScore: 1,
        bestPercentage: { $round: ['$bestPercentage', 2] },
        bestTime: 1,
        totalQuizzes: 1,
        avgScore: { $round: ['$avgScore', 2] },
        avgPercentage: { $round: ['$avgPercentage', 2] },
        category: 1
      }
    },
    { $sort: { bestPercentage: -1, bestTime: 1, bestScore: -1 } },
    { $limit: limit },
    {
      $addFields: {
        rank: { $add: [{ $indexOfArray: [{ $range: [1, { $add: [limit, 1] }] }, { $add: [{ $indexOfArray: ['$$ROOT', '$$ROOT'] }, 1] }] }, 1] }
      }
    }
  ]);
};

// Static method to get user's quiz history
quizSchema.statics.getUserQuizHistory = function(userId, page = 1, limit = 10) {
  const skip = (page - 1) * limit;
  
  return this.aggregate([
    { $match: { user: mongoose.Types.ObjectId(userId) } },
    { $sort: { createdAt: -1 } },
    { $skip: skip },
    { $limit: limit },
    {
      $project: {
        category: 1,
        score: 1,
        totalQuestions: 1,
        correctAnswers: 1,
        percentage: 1,
        timeTaken: 1,
        status: 1,
        startedAt: 1,
        completedAt: 1,
        violations: { $size: '$violations' }
      }
    }
  ]);
};

// Method to add webcam image
quizSchema.methods.addWebcamImage = function(filename, path) {
  this.webcamImages.push({
    filename,
    path,
    timestamp: new Date()
  });
  return this.save();
};

// Method to add violation
quizSchema.methods.addViolation = function(type, details = '') {
  this.violations.push({
    type,
    details,
    timestamp: new Date()
  });
  
  // Mark quiz as invalid if too many violations
  if (this.violations.length >= 5) {
    this.isValid = false;
  }
  
  return this.save();
};

// Static method to get analytics data
quizSchema.statics.getAnalytics = function(category = null, timeframe = 'month') {
  const now = new Date();
  let startDate;
  
  switch(timeframe) {
    case 'today':
      startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      break;
    case 'week':
      startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      break;
    case 'month':
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
      break;
    case 'year':
      startDate = new Date(now.getFullYear(), 0, 1);
      break;
    default:
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
  }
  
  const matchStage = {
    createdAt: { $gte: startDate }
  };
  
  if (category) {
    matchStage.category = category;
  }
  
  return this.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: null,
        totalQuizzes: { $sum: 1 },
        completedQuizzes: {
          $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] }
        },
        avgScore: { $avg: '$score' },
        avgPercentage: { $avg: '$percentage' },
        avgTimeTaken: { $avg: '$timeTaken' },
        totalViolations: { $sum: { $size: '$violations' } }
      }
    },
    {
      $project: {
        _id: 0,
        totalQuizzes: 1,
        completedQuizzes: 1,
        completionRate: {
          $multiply: [
            { $divide: ['$completedQuizzes', '$totalQuizzes'] },
            100
          ]
        },
        avgScore: { $round: ['$avgScore', 2] },
        avgPercentage: { $round: ['$avgPercentage', 2] },
        avgTimeTaken: { $round: ['$avgTimeTaken', 0] },
        totalViolations: 1
      }
    }
  ]);
};

module.exports = mongoose.model('Quiz', quizSchema);
