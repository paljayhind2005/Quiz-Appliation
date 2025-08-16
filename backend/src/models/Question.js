const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  question: {
    type: String,
    required: [true, 'Question text is required'],
    trim: true,
    maxlength: [1000, 'Question cannot exceed 1000 characters']
  },
  options: [{
    text: {
      type: String,
      required: [true, 'Option text is required'],
      trim: true,
      maxlength: [200, 'Option cannot exceed 200 characters']
    },
    isCorrect: {
      type: Boolean,
      default: false
    }
  }],
  correctAnswer: {
    type: Number,
    required: [true, 'Correct answer index is required'],
    min: [0, 'Correct answer index must be at least 0'],
    max: [3, 'Correct answer index cannot exceed 3']
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: {
      values: ['Java', 'SQL', 'JavaScript', 'Python', 'React', 'Node.js', 'MongoDB', 'General'],
      message: 'Category must be one of: Java, SQL, JavaScript, Python, React, Node.js, MongoDB, General'
    },
    index: true
  },
  difficulty: {
    type: String,
    enum: ['Easy', 'Medium', 'Hard'],
    default: 'Medium',
    index: true
  },
  points: {
    type: Number,
    default: function() {
      switch(this.difficulty) {
        case 'Easy': return 1;
        case 'Medium': return 2;
        case 'Hard': return 3;
        default: return 2;
      }
    }
  },
  explanation: {
    type: String,
    trim: true,
    maxlength: [500, 'Explanation cannot exceed 500 characters']
  },
  tags: [{
    type: String,
    trim: true,
    lowercase: true
  }],
  isActive: {
    type: Boolean,
    default: true,
    index: true
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  usageCount: {
    type: Number,
    default: 0
  },
  correctAnswerCount: {
    type: Number,
    default: 0
  },
  totalAttempts: {
    type: Number,
    default: 0
  },
  successRate: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Compound indexes for optimized queries
questionSchema.index({ category: 1, difficulty: 1, isActive: 1 });
questionSchema.index({ category: 1, isActive: 1, createdAt: -1 });
questionSchema.index({ tags: 1, isActive: 1 });
questionSchema.index({ createdBy: 1, createdAt: -1 });
questionSchema.index({ usageCount: -1 }); // For analytics
questionSchema.index({ successRate: 1 }); // For difficulty analysis

// Text index for search functionality
questionSchema.index({ 
  question: 'text', 
  'options.text': 'text', 
  explanation: 'text',
  tags: 'text'
});

// Virtual for difficulty score (for weighted random selection)
questionSchema.virtual('difficultyScore').get(function() {
  switch(this.difficulty) {
    case 'Easy': return 1;
    case 'Medium': return 2;
    case 'Hard': return 3;
    default: return 2;
  }
});

// Pre-save middleware to validate options
questionSchema.pre('save', function(next) {
  // Ensure we have exactly 4 options
  if (this.options.length !== 4) {
    return next(new Error('Question must have exactly 4 options'));
  }
  
  // Ensure correct answer index is valid
  if (this.correctAnswer >= this.options.length) {
    return next(new Error('Correct answer index is out of range'));
  }
  
  // Set the correct option
  this.options.forEach((option, index) => {
    option.isCorrect = index === this.correctAnswer;
  });
  
  // Calculate success rate
  if (this.totalAttempts > 0) {
    this.successRate = (this.correctAnswerCount / this.totalAttempts) * 100;
  }
  
  next();
});

// Static method to get random questions by category
questionSchema.statics.getRandomQuestions = async function(category, count = 10, difficulty = null) {
  const matchStage = {
    category: category,
    isActive: true
  };
  
  if (difficulty) {
    matchStage.difficulty = difficulty;
  }
  
  const pipeline = [
    { $match: matchStage },
    { $sample: { size: count } },
    {
      $project: {
        question: 1,
        options: {
          $map: {
            input: '$options',
            as: 'option',
            in: {
              text: '$$option.text'
              // Don't include isCorrect in the response
            }
          }
        },
        category: 1,
        difficulty: 1,
        points: 1,
        explanation: 1
      }
    }
  ];
  
  return this.aggregate(pipeline);
};

// Static method to get questions with pagination
questionSchema.statics.getPaginatedQuestions = function(page = 1, limit = 20, filters = {}) {
  const skip = (page - 1) * limit;
  const matchStage = { isActive: true, ...filters };
  
  return this.aggregate([
    { $match: matchStage },
    { $sort: { createdAt: -1 } },
    { $skip: skip },
    { $limit: limit },
    {
      $lookup: {
        from: 'users',
        localField: 'createdBy',
        foreignField: '_id',
        as: 'creator',
        pipeline: [
          { $project: { name: 1, email: 1 } }
        ]
      }
    },
    {
      $unwind: {
        path: '$creator',
        preserveNullAndEmptyArrays: true
      }
    }
  ]);
};

// Method to update usage statistics
questionSchema.methods.updateUsageStats = function(isCorrect) {
  this.usageCount += 1;
  this.totalAttempts += 1;
  
  if (isCorrect) {
    this.correctAnswerCount += 1;
  }
  
  this.successRate = (this.correctAnswerCount / this.totalAttempts) * 100;
  
  return this.save();
};

// Static method for search
questionSchema.statics.searchQuestions = function(searchTerm, category = null, page = 1, limit = 20) {
  const skip = (page - 1) * limit;
  const matchStage = {
    $text: { $search: searchTerm },
    isActive: true
  };
  
  if (category) {
    matchStage.category = category;
  }
  
  return this.aggregate([
    { $match: matchStage },
    { $addFields: { score: { $meta: 'textScore' } } },
    { $sort: { score: { $meta: 'textScore' }, createdAt: -1 } },
    { $skip: skip },
    { $limit: limit }
  ]);
};

module.exports = mongoose.model('Question', questionSchema);
