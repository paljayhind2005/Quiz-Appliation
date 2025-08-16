# Deployment Guide

This guide covers deployment options for the MERN Stack Quiz Application.

## 🚀 Quick Deployment Options

### Option 1: Docker Compose (Recommended for Development)

1. **Prerequisites**
   - Docker and Docker Compose installed
   - At least 4GB RAM available

2. **Setup**
   ```bash
   # Clone the repository
   git clone <your-repo-url>
   cd quiz-app

   # Copy environment files
   cp backend/.env.example backend/.env
   cp frontend/.env.example frontend/.env

   # Update environment variables in backend/.env
   # Update REACT_APP_API_URL in frontend/.env

   # Start all services
   docker-compose up -d
   ```

3. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000
   - MongoDB: localhost:27017
   - Redis: localhost:6379

### Option 2: Cloud Deployment (Production)

#### Backend Deployment (Render/Heroku)

**Render Deployment:**
1. Create a new Web Service on Render
2. Connect your GitHub repository
3. Configure build and start commands:
   ```bash
   Build Command: cd backend && npm install
   Start Command: cd backend && npm start
   ```
4. Set environment variables:
   ```
   NODE_ENV=production
   MONGODB_URI=<your-mongodb-atlas-uri>
   JWT_SECRET=<your-jwt-secret>
   SMTP_HOST=<your-smtp-host>
   SMTP_USER=<your-smtp-user>
   SMTP_PASS=<your-smtp-password>
   FRONTEND_URL=<your-frontend-url>
   ```

**Heroku Deployment:**
1. Install Heroku CLI
2. Create Heroku app:
   ```bash
   heroku create quiz-app-backend
   ```
3. Set environment variables:
   ```bash
   heroku config:set NODE_ENV=production
   heroku config:set MONGODB_URI=<your-mongodb-atlas-uri>
   heroku config:set JWT_SECRET=<your-jwt-secret>
   # ... other variables
   ```
4. Deploy:
   ```bash
   git subtree push --prefix backend heroku main
   ```

#### Frontend Deployment (Vercel)

1. **Install Vercel CLI**
   ```bash
   npm i -g vercel
   ```

2. **Deploy from frontend directory**
   ```bash
   cd frontend
   vercel
   ```

3. **Configure environment variables in Vercel dashboard:**
   ```
   REACT_APP_API_URL=<your-backend-url>
   ```

4. **Vercel configuration (vercel.json):**
   ```json
   {
     "builds": [
       {
         "src": "package.json",
         "use": "@vercel/static-build",
         "config": {
           "distDir": "build"
         }
       }
     ],
     "routes": [
       {
         "src": "/static/(.*)",
         "headers": {
           "cache-control": "s-maxage=31536000,immutable"
         }
       },
       {
         "src": "/(.*)",
         "dest": "/index.html"
       }
     ]
   }
   ```

#### Database Setup (MongoDB Atlas)

1. **Create MongoDB Atlas Account**
   - Go to https://www.mongodb.com/atlas
   - Create a new cluster

2. **Configure Database**
   ```bash
   # Create database: quiz-app
   # Create collections: users, questions, quizzes
   ```

3. **Set up indexes** (Run in MongoDB shell):
   ```javascript
   // Users collection indexes
   db.users.createIndex({ email: 1 }, { unique: true })
   db.users.createIndex({ role: 1 })
   db.users.createIndex({ averageScore: -1, bestScore: -1 })

   // Questions collection indexes
   db.questions.createIndex({ category: 1, difficulty: 1, isActive: 1 })
   db.questions.createIndex({ category: 1, isActive: 1, createdAt: -1 })
   db.questions.createIndex({ question: "text", "options.text": "text" })

   // Quizzes collection indexes
   db.quizzes.createIndex({ user: 1, createdAt: -1 })
   db.quizzes.createIndex({ category: 1, status: 1, createdAt: -1 })
   db.quizzes.createIndex({ score: -1, timeTaken: 1 })
   ```

4. **Network Access**
   - Add your application's IP addresses
   - For development: Add 0.0.0.0/0 (not recommended for production)

## 🔧 Environment Variables

### Backend Environment Variables
```env
# Server
NODE_ENV=production
PORT=5000

# Database
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/quiz-app

# JWT
JWT_SECRET=your-super-secret-jwt-key-make-it-long-and-random
JWT_EXPIRE=7d

# Email
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
FROM_NAME=Quiz App
FROM_EMAIL=noreply@quizapp.com

# Frontend
FRONTEND_URL=https://your-frontend-domain.vercel.app

# File Upload
MAX_FILE_SIZE=5242880
UPLOAD_PATH=./uploads

# Redis (optional)
REDIS_URL=redis://localhost:6379

# Security
BCRYPT_ROUNDS=12
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

### Frontend Environment Variables
```env
REACT_APP_API_URL=https://your-backend-domain.render.com/api
```

## 🔒 Security Checklist

### Pre-deployment Security
- [ ] Change all default passwords
- [ ] Use strong JWT secrets (32+ characters)
- [ ] Enable HTTPS in production
- [ ] Configure CORS properly
- [ ] Set up rate limiting
- [ ] Enable MongoDB authentication
- [ ] Use environment variables for secrets
- [ ] Enable security headers
- [ ] Set up proper error handling

### Post-deployment Security
- [ ] Monitor application logs
- [ ] Set up alerts for suspicious activity
- [ ] Regular security updates
- [ ] Database backups
- [ ] SSL certificate renewal
- [ ] Performance monitoring

## 📊 Monitoring & Maintenance

### Application Monitoring
1. **Logging**
   - Use Winston for structured logging
   - Monitor error rates and response times
   - Set up log aggregation (ELK stack or similar)

2. **Performance Monitoring**
   - Monitor database query performance
   - Track API response times
   - Monitor memory and CPU usage

3. **Uptime Monitoring**
   - Set up health check endpoints
   - Use services like Pingdom or UptimeRobot
   - Configure alerts for downtime

### Database Maintenance
1. **Backups**
   - Set up automated daily backups
   - Test backup restoration process
   - Store backups in multiple locations

2. **Performance**
   - Monitor slow queries
   - Optimize indexes based on usage patterns
   - Regular database maintenance

## 🚨 Troubleshooting

### Common Issues

1. **CORS Errors**
   ```javascript
   // Ensure CORS is configured properly in backend
   const corsOptions = {
     origin: process.env.FRONTEND_URL,
     credentials: true
   };
   app.use(cors(corsOptions));
   ```

2. **Database Connection Issues**
   ```javascript
   // Check MongoDB URI format
   mongodb+srv://username:password@cluster.mongodb.net/database-name
   ```

3. **Environment Variables Not Loading**
   ```bash
   # Ensure .env file is in correct location
   # Check environment variable names (case sensitive)
   # Restart application after changes
   ```

4. **Build Failures**
   ```bash
   # Clear node_modules and reinstall
   rm -rf node_modules package-lock.json
   npm install
   ```

### Performance Issues
1. **Slow Database Queries**
   - Check if proper indexes are created
   - Use MongoDB Compass to analyze queries
   - Consider query optimization

2. **High Memory Usage**
   - Monitor for memory leaks
   - Optimize image processing
   - Use pagination for large datasets

## 📈 Scaling Considerations

### Horizontal Scaling
- Use load balancers for multiple backend instances
- Implement session storage with Redis
- Use CDN for static assets
- Consider microservices architecture

### Database Scaling
- Use MongoDB sharding for large datasets
- Implement read replicas
- Consider caching frequently accessed data
- Optimize queries and indexes

### Monitoring at Scale
- Implement distributed tracing
- Use APM tools (New Relic, DataDog)
- Set up comprehensive alerting
- Monitor business metrics

---

For additional support, please refer to the main README.md or create an issue in the repository.
