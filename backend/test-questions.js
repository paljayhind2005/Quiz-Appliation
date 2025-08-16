// Test script to check if questions are being initialized
const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 5001; // Different port to avoid conflicts

// In-memory storage
const questions = [];
let questionIdCounter = 1;

// Middleware
app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true
}));
app.use(express.json());

// Initialize sample questions
const initializeSampleQuestions = () => {
  if (questions.length === 0) {
    const sampleQuestions = [
      {
        id: questionIdCounter++,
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
        id: questionIdCounter++,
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
        id: questionIdCounter++,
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
      }
    ];
    questions.push(...sampleQuestions);
    console.log(`✅ Initialized ${sampleQuestions.length} sample questions`);
  }
};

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

app.post('/api/init/questions', (req, res) => {
  initializeSampleQuestions();
  res.json({
    success: true,
    message: 'Sample questions initialized',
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
  // Initialize sample questions on startup
  initializeSampleQuestions();
  
  console.log(`🚀 Test server running on port ${PORT}`);
  console.log(`💚 Health check: http://localhost:${PORT}/health`);
  console.log(`❓ Questions debug: http://localhost:${PORT}/api/questions/debug`);
  console.log(`🔧 Init questions: http://localhost:${PORT}/api/init/questions`);
});
