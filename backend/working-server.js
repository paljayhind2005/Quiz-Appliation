require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();
const PORT = process.env.PORT || 5000;

// In-memory storage
const users = [];
const quizzes = [];
let userIdCounter = 1;
let quizIdCounter = 1;

// WORKING QUESTIONS ARRAY - Pre-loaded with sample data
const questions = [
  {
    id: 1,
    question: "What is the correct way to declare a variable in JavaScript?",
    options: [
      { text: "var myVar = 5;" },
      { text: "variable myVar = 5;" },
      { text: "v myVar = 5;" },
      { text: "declare myVar = 5;" }
    ],
    correctAnswer: 0,
    category: "JavaScript",
    difficulty: "Easy",
    explanation: "In JavaScript, variables can be declared using 'var', 'let', or 'const' keywords."
  },
  {
    id: 2,
    question: "Which method is used to add an element to the end of an array in JavaScript?",
    options: [
      { text: "append()" },
      { text: "push()" },
      { text: "add()" },
      { text: "insert()" }
    ],
    correctAnswer: 1,
    category: "JavaScript",
    difficulty: "Easy",
    explanation: "The push() method adds one or more elements to the end of an array."
  },
  {
    id: 3,
    question: "What does SQL stand for?",
    options: [
      { text: "Structured Query Language" },
      { text: "Simple Query Language" },
      { text: "Standard Query Language" },
      { text: "System Query Language" }
    ],
    correctAnswer: 0,
    category: "SQL",
    difficulty: "Easy",
    explanation: "SQL stands for Structured Query Language, used for managing relational databases."
  },
  {
    id: 4,
    question: "Which Python keyword is used to define a function?",
    options: [
      { text: "function" },
      { text: "def" },
      { text: "define" },
      { text: "func" }
    ],
    correctAnswer: 1,
    category: "Python",
    difficulty: "Easy",
    explanation: "In Python, the 'def' keyword is used to define a function."
  },
  {
    id: 5,
    question: "What is the virtual DOM in React?",
    options: [
      { text: "A copy of the real DOM kept in memory" },
      { text: "A new type of HTML element" },
      { text: "A React component" },
      { text: "A CSS framework" }
    ],
    correctAnswer: 0,
    category: "React",
    difficulty: "Medium",
    explanation: "The virtual DOM is a JavaScript representation of the real DOM kept in memory and synced with the real DOM."
  }
];

// Middleware
app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true
}));
app.use(express.json());

// Helper function to generate JWT
const generateToken = (user) => {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET || 'fallback-secret-key',
    { expiresIn: '7d' }
  );
};

// Middleware to verify JWT
const protect = (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized to access this route'
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback-secret-key');
    const user = users.find(u => u.id === decoded.id);
    
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'No user found with this token'
      });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized to access this route'
    });
  }
};

// Routes

// Health check
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    questionsLoaded: questions.length
  });
});

// Debug route for questions
app.get('/api/questions/debug', (req, res) => {
  res.json({
    success: true,
    data: questions,
    count: questions.length
  });
});

// Get questions by category
app.get('/api/questions/:category', (req, res) => {
  const { category } = req.params;
  const categoryQuestions = questions.filter(q => 
    q.category.toLowerCase() === category.toLowerCase()
  );
  
  // Return questions without correct answers for quiz taking
  const questionsForQuiz = categoryQuestions.map(q => ({
    id: q.id,
    question: q.question,
    options: q.options.map(opt => ({ text: opt.text })),
    category: q.category,
    difficulty: q.difficulty
  }));
  
  res.json({
    success: true,
    data: questionsForQuiz,
    count: questionsForQuiz.length
  });
});

// Register
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide name, email, and password'
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters'
      });
    }

    const existingUser = users.find(u => u.email === email);
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User already exists with this email'
      });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = {
      id: userIdCounter++,
      name,
      email,
      password: hashedPassword,
      role: 'user',
      createdAt: new Date()
    };

    users.push(user);
    const token = generateToken(user);
    const userResponse = { ...user };
    delete userResponse.password;

    console.log(`✅ User registered: ${email}`);

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: {
        user: userResponse,
        token
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      success: false,
      message: 'Error registering user'
    });
  }
});

// Login
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and password'
      });
    }

    const user = users.find(u => u.email === email);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    const token = generateToken(user);
    const userResponse = { ...user };
    delete userResponse.password;

    console.log(`✅ User logged in: ${email}`);

    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        user: userResponse,
        token
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Error logging in user'
    });
  }
});

// Get current user
app.get('/api/auth/me', protect, (req, res) => {
  const userResponse = { ...req.user };
  delete userResponse.password;

  res.status(200).json({
    success: true,
    data: userResponse
  });
});

// Start a quiz
app.post('/api/quiz/start', protect, (req, res) => {
  const { category, questionCount = 5 } = req.body;

  const categoryQuestions = questions.filter(q =>
    q.category.toLowerCase() === category.toLowerCase()
  );

  if (categoryQuestions.length === 0) {
    return res.status(400).json({
      success: false,
      message: `No questions available for ${category} category`
    });
  }

  // Select random questions
  const selectedQuestions = categoryQuestions
    .sort(() => 0.5 - Math.random())
    .slice(0, Math.min(questionCount, categoryQuestions.length));

  const quiz = {
    id: quizIdCounter++,
    userId: req.user.id,
    category,
    questions: selectedQuestions.map(q => ({
      id: q.id,
      question: q.question,
      options: q.options.map(opt => ({ text: opt.text })),
      correctAnswer: q.correctAnswer,
      userAnswer: null,
      difficulty: q.difficulty
    })),
    startedAt: new Date(),
    status: 'in-progress',
    score: 0,
    totalQuestions: selectedQuestions.length
  };

  quizzes.push(quiz);

  // Return quiz without correct answers
  const quizForUser = {
    ...quiz,
    questions: quiz.questions.map(q => ({
      id: q.id,
      question: q.question,
      options: q.options,
      difficulty: q.difficulty
    }))
  };

  res.json({
    success: true,
    data: quizForUser,
    message: 'Quiz started successfully'
  });
});

// Submit quiz answers
app.post('/api/quiz/:id/submit', protect, (req, res) => {
  const quizId = parseInt(req.params.id);
  const { answers } = req.body; // Array of { questionId, answer }

  const quiz = quizzes.find(q => q.id === quizId && q.userId === req.user.id);

  if (!quiz) {
    return res.status(404).json({
      success: false,
      message: 'Quiz not found'
    });
  }

  if (quiz.status !== 'in-progress') {
    return res.status(400).json({
      success: false,
      message: 'Quiz is already completed'
    });
  }

  // Calculate score
  let correctAnswers = 0;

  answers.forEach(answer => {
    const question = quiz.questions.find(q => q.id === answer.questionId);
    if (question) {
      question.userAnswer = answer.answer;
      if (answer.answer === question.correctAnswer) {
        correctAnswers++;
      }
    }
  });

  quiz.score = correctAnswers;
  quiz.status = 'completed';
  quiz.completedAt = new Date();
  quiz.percentage = Math.round((correctAnswers / quiz.totalQuestions) * 100);

  // Update user stats (simple version)
  const user = users.find(u => u.id === req.user.id);
  if (user) {
    if (!user.quizzesTaken) user.quizzesTaken = 0;
    if (!user.totalScore) user.totalScore = 0;
    if (!user.bestScore) user.bestScore = 0;

    user.quizzesTaken++;
    user.totalScore += quiz.score;
    user.averageScore = Math.round((user.totalScore / user.quizzesTaken) * 100) / 100;
    user.bestScore = Math.max(user.bestScore, quiz.percentage);
  }

  res.json({
    success: true,
    data: {
      quizId: quiz.id,
      score: quiz.score,
      totalQuestions: quiz.totalQuestions,
      percentage: quiz.percentage,
      correctAnswers,
      questions: quiz.questions.map(q => ({
        id: q.id,
        question: q.question,
        options: q.options,
        correctAnswer: q.correctAnswer,
        userAnswer: q.userAnswer,
        isCorrect: q.userAnswer === q.correctAnswer
      }))
    },
    message: 'Quiz completed successfully'
  });
});

// Get user's quiz history
app.get('/api/quiz/history', protect, (req, res) => {
  const userQuizzes = quizzes
    .filter(q => q.userId === req.user.id && q.status === 'completed')
    .map(q => ({
      id: q.id,
      category: q.category,
      score: q.score,
      totalQuestions: q.totalQuestions,
      percentage: q.percentage,
      status: q.status,
      startedAt: q.startedAt,
      completedAt: q.completedAt
    }))
    .sort((a, b) => new Date(b.completedAt) - new Date(a.completedAt));

  res.json({
    success: true,
    data: userQuizzes,
    count: userQuizzes.length
  });
});

// Get user stats
app.get('/api/user/stats', protect, (req, res) => {
  const user = users.find(u => u.id === req.user.id);
  const userQuizzes = quizzes.filter(q => q.userId === req.user.id && q.status === 'completed');

  const stats = {
    quizzesTaken: userQuizzes.length,
    totalScore: userQuizzes.reduce((sum, q) => sum + q.score, 0),
    averageScore: userQuizzes.length > 0 ?
      Math.round((userQuizzes.reduce((sum, q) => sum + q.percentage, 0) / userQuizzes.length) * 100) / 100 : 0,
    bestScore: userQuizzes.length > 0 ?
      Math.max(...userQuizzes.map(q => q.percentage)) : 0,
    categoriesAttempted: [...new Set(userQuizzes.map(q => q.category))].length,
    recentQuizzes: userQuizzes.slice(0, 5)
  };

  res.json({
    success: true,
    data: stats
  });
});

// Get leaderboard
app.get('/api/leaderboard', (req, res) => {
  // Calculate stats for all users who have taken quizzes
  const userStats = users.map(user => {
    const userQuizzes = quizzes.filter(q => q.userId === user.id && q.status === 'completed');

    if (userQuizzes.length === 0) {
      return null; // Skip users who haven't taken any quizzes
    }

    const totalScore = userQuizzes.reduce((sum, q) => sum + q.score, 0);
    const totalQuestions = userQuizzes.reduce((sum, q) => sum + q.totalQuestions, 0);
    const averageScore = Math.round((userQuizzes.reduce((sum, q) => sum + q.percentage, 0) / userQuizzes.length) * 100) / 100;
    const bestScore = Math.max(...userQuizzes.map(q => q.percentage));

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      quizzesTaken: userQuizzes.length,
      totalScore,
      totalQuestions,
      averageScore,
      bestScore,
      categoriesAttempted: [...new Set(userQuizzes.map(q => q.category))].length,
      lastQuizDate: userQuizzes.length > 0 ?
        Math.max(...userQuizzes.map(q => new Date(q.completedAt).getTime())) : null
    };
  }).filter(user => user !== null); // Remove users with no quizzes

  // Sort by average score (descending), then by best score, then by quizzes taken
  userStats.sort((a, b) => {
    if (b.averageScore !== a.averageScore) {
      return b.averageScore - a.averageScore;
    }
    if (b.bestScore !== a.bestScore) {
      return b.bestScore - a.bestScore;
    }
    return b.quizzesTaken - a.quizzesTaken;
  });

  // Add rank to each user
  const leaderboard = userStats.map((user, index) => ({
    ...user,
    rank: index + 1,
    lastQuizDate: user.lastQuizDate ? new Date(user.lastQuizDate).toISOString() : null
  }));

  res.json({
    success: true,
    data: leaderboard,
    count: leaderboard.length
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 WORKING Server running on port ${PORT}`);
  console.log(`📚 Questions loaded: ${questions.length} questions available`);
  console.log(`💚 Health check: http://localhost:${PORT}/health`);
  console.log(`❓ Debug questions: http://localhost:${PORT}/api/questions/debug`);
  
  // Log available categories
  const categories = [...new Set(questions.map(q => q.category))];
  console.log(`📂 Available categories: ${categories.join(', ')}`);
});
