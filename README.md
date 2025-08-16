# MERN Stack Quiz Application

A comprehensive, production-ready quiz application built with the MERN stack (MongoDB, Express.js, React.js, Node.js) featuring real-time webcam monitoring, advanced security, and scalable architecture.

## 🚀 Features

### Core Features
- **Multi-category Quizzes**: Java, SQL, JavaScript, Python, React, Node.js, MongoDB, and General
- **Real-time Timer**: Countdown timer with auto-submit functionality
- **Webcam Monitoring**: Live webcam capture during quiz sessions
- **Leaderboard System**: Global and category-specific rankings
- **Email Notifications**: Automated score reports and welcome emails
- **Admin Panel**: Question management, user management, and analytics
- **Responsive Design**: Mobile-first, fully responsive UI

### Security Features
- **JWT Authentication**: Secure token-based authentication
- **Input Validation**: Comprehensive server-side validation using Joi
- **Rate Limiting**: Protection against brute force attacks
- **CORS Configuration**: Secure cross-origin resource sharing
- **Password Hashing**: bcrypt with salt rounds
- **XSS Protection**: Input sanitization and helmet security headers

### Performance Optimizations
- **MongoDB Indexing**: Optimized database queries for 1M+ questions
- **Query Optimization**: Aggregation pipelines for complex operations
- **Caching Strategy**: Redis integration for session management
- **Image Optimization**: Sharp for image processing and compression
- **Lazy Loading**: React components and images
- **Code Splitting**: Dynamic imports for better performance

## 🏗️ Architecture

### Backend Structure
```
backend/
├── src/
│   ├── config/          # Database and app configuration
│   ├── controllers/     # Route handlers and business logic
│   ├── middleware/      # Authentication, validation, error handling
│   ├── models/          # MongoDB schemas with indexing
│   ├── routes/          # API route definitions
│   ├── services/        # External services (email, file upload)
│   ├── utils/           # Helper functions and utilities
│   └── app.js          # Express app configuration
├── tests/              # Test suites
├── uploads/            # File upload directory
└── server.js          # Server entry point
```

### Frontend Structure
```
frontend/
├── src/
│   ├── components/     # Reusable UI components
│   ├── pages/         # Page components
│   ├── hooks/         # Custom React hooks
│   ├── services/      # API service functions
│   ├── utils/         # Helper functions
│   ├── context/       # React context providers
│   └── App.js        # Main app component
├── public/           # Static assets
└── package.json     # Dependencies and scripts
```

## 🛠️ Technology Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database with Mongoose ODM
- **JWT** - Authentication tokens
- **Joi** - Input validation
- **Multer** - File upload handling
- **Nodemailer** - Email service
- **Winston** - Logging
- **Sharp** - Image processing
- **Redis** - Caching and session management

### Frontend
- **React.js** - UI library
- **React Router** - Client-side routing
- **React Query** - Data fetching and caching
- **React Hook Form** - Form handling
- **Tailwind CSS** - Utility-first CSS framework
- **Framer Motion** - Animations
- **React Webcam** - Webcam integration
- **Recharts** - Data visualization

## 📦 Installation & Setup

### Prerequisites
- Node.js (v18+)
- MongoDB (v5+)
- Redis (optional, for caching)

### Backend Setup
1. Navigate to backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create environment file:
   ```bash
   cp .env.example .env
   ```

4. Configure environment variables in `.env`:
   ```env
   NODE_ENV=development
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/quiz-app
   JWT_SECRET=your-super-secret-jwt-key
   JWT_EXPIRE=7d
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_USER=your-email@gmail.com
   SMTP_PASS=your-app-password
   FRONTEND_URL=http://localhost:3000
   ```

5. Start the server:
   ```bash
   npm run dev
   ```

### Frontend Setup
1. Navigate to frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create environment file:
   ```bash
   cp .env.example .env
   ```

4. Configure environment variables:
   ```env
   REACT_APP_API_URL=http://localhost:5000/api
   ```

5. Start the development server:
   ```bash
   npm start
   ```

## 🗄️ Database Schema

### User Model
- Authentication and profile information
- Quiz statistics and performance metrics
- Role-based access control

### Question Model
- Question content with multiple choice options
- Category and difficulty classification
- Usage statistics and success rates
- Full-text search indexing

### Quiz Model
- Quiz session data and user responses
- Webcam images and violation tracking
- Performance metrics and timing data

## 🔐 Security Implementation

### Authentication Flow
1. User registration with email verification
2. JWT token generation with expiration
3. Token refresh mechanism
4. Secure logout with token invalidation

### Data Protection
- Password hashing with bcrypt (12 rounds)
- Input sanitization against XSS attacks
- SQL injection prevention with parameterized queries
- Rate limiting on sensitive endpoints

### Monitoring & Violations
- Tab switching detection
- Window focus/blur tracking
- Copy-paste attempt monitoring
- Developer tools detection
- Fullscreen exit tracking

## 📊 Performance Optimizations

### Database Optimizations
- Compound indexes for complex queries
- Aggregation pipelines for analytics
- Connection pooling and timeout configuration
- Query result caching with Redis

### Frontend Optimizations
- Code splitting with React.lazy()
- Image lazy loading and optimization
- Memoization of expensive calculations
- Virtual scrolling for large lists

## 🧪 Testing

### Backend Testing
```bash
cd backend
npm test
npm run test:coverage
```

### Frontend Testing
```bash
cd frontend
npm test
npm run test:coverage
```

## 🚀 Deployment

### Backend Deployment (Render/Heroku)
1. Set up environment variables
2. Configure MongoDB Atlas connection
3. Set up Redis cloud instance
4. Deploy with automatic builds

### Frontend Deployment (Vercel)
1. Connect GitHub repository
2. Configure build settings
3. Set environment variables
4. Enable automatic deployments

### Database (MongoDB Atlas)
1. Create cluster and database
2. Configure network access
3. Set up database users
4. Create indexes for performance

## 📈 Monitoring & Analytics

### Application Metrics
- User registration and activity
- Quiz completion rates
- Performance benchmarks
- Error tracking and logging

### Business Intelligence
- Category-wise performance analysis
- User engagement metrics
- Question difficulty analysis
- Leaderboard statistics

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new features
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support and questions:
- Create an issue on GitHub
- Email: support@quizapp.com
- Documentation: [Wiki](https://github.com/your-repo/wiki)

## 🔄 Version History

- **v1.0.0** - Initial release with core features
- **v1.1.0** - Added webcam monitoring and admin panel
- **v1.2.0** - Performance optimizations and security enhancements

---

Built with ❤️ using the MERN stack
