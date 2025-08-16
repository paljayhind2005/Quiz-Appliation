const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    maxlength: [50, 'Name cannot exceed 50 characters']
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [
      /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
      'Please enter a valid email'
    ]
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [6, 'Password must be at least 6 characters'],
    select: false // Don't include password in queries by default
  },
  role: {
    type: String,
    enum: ['user', 'admin'],
    default: 'user'
  },
  avatar: {
    type: String,
    default: null
  },
  isActive: {
    type: Boolean,
    default: true
  },
  lastLogin: {
    type: Date,
    default: null
  },
  quizzesTaken: [{
    quizId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Quiz'
    },
    score: Number,
    totalQuestions: Number,
    timeTaken: Number, // in seconds
    completedAt: {
      type: Date,
      default: Date.now
    }
  }],
  totalQuizzes: {
    type: Number,
    default: 0
  },
  averageScore: {
    type: Number,
    default: 0
  },
  bestScore: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for performance optimization
userSchema.index({ email: 1 }, { unique: true });
userSchema.index({ role: 1 });
userSchema.index({ isActive: 1 });
userSchema.index({ createdAt: -1 });
userSchema.index({ 'quizzesTaken.completedAt': -1 });
userSchema.index({ averageScore: -1, bestScore: -1 }); // For leaderboard queries

// Virtual for user's rank (calculated field)
userSchema.virtual('rank').get(function() {
  return this._rank || null;
});

// Pre-save middleware to hash password
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Method to compare password
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Method to generate JWT token
userSchema.methods.generateAuthToken = function() {
  return jwt.sign(
    { 
      id: this._id, 
      email: this.email, 
      role: this.role 
    },
    process.env.JWT_SECRET,
    { 
      expiresIn: process.env.JWT_EXPIRE || '7d' 
    }
  );
};

// Method to update quiz statistics
userSchema.methods.updateQuizStats = function(score, totalQuestions, timeTaken) {
  this.totalQuizzes += 1;
  
  // Update best score
  const percentage = (score / totalQuestions) * 100;
  if (percentage > this.bestScore) {
    this.bestScore = percentage;
  }
  
  // Calculate new average score
  const totalScore = this.quizzesTaken.reduce((sum, quiz) => {
    return sum + (quiz.score / quiz.totalQuestions) * 100;
  }, 0) + percentage;
  
  this.averageScore = totalScore / this.totalQuizzes;
  
  return this.save();
};

// Static method to get leaderboard
userSchema.statics.getLeaderboard = function(limit = 10, category = null) {
  const pipeline = [
    { $match: { isActive: true, totalQuizzes: { $gt: 0 } } },
    {
      $addFields: {
        rank: {
          $rank: {
            sortBy: { averageScore: -1, bestScore: -1, totalQuizzes: -1 }
          }
        }
      }
    },
    {
      $project: {
        name: 1,
        email: 1,
        avatar: 1,
        totalQuizzes: 1,
        averageScore: 1,
        bestScore: 1,
        rank: 1
      }
    },
    { $sort: { averageScore: -1, bestScore: -1, totalQuizzes: -1 } },
    { $limit: limit }
  ];
  
  return this.aggregate(pipeline);
};

module.exports = mongoose.model('User', userSchema);
