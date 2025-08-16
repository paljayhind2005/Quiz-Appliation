const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 5000;

// Middleware
app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true
}));
app.use(express.json());

// Pre-loaded questions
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
    difficulty: "Easy"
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
    difficulty: "Easy"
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
    difficulty: "Easy"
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
    difficulty: "Easy"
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
    difficulty: "Medium"
  }
];

// Routes
app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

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
  
  res.json({
    success: true,
    data: categoryQuestions,
    count: categoryQuestions.length
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Test Quiz Server running on port ${PORT}`);
  console.log(`📚 Questions loaded: ${questions.length} questions available`);
  console.log(`💚 Health check: http://localhost:${PORT}/health`);
  console.log(`❓ Debug questions: http://localhost:${PORT}/api/questions/debug`);
  
  // Log available categories
  const categories = [...new Set(questions.map(q => q.category))];
  console.log(`📂 Available categories: ${categories.join(', ')}`);
});
