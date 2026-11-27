import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';

import authRoutes from './routes/authRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import { errorHandler, notFound } from './middleware/errorMiddleware.js';

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
  })
);
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

app.get('/api/health', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'Learning Platform API is running',
    module: 'Member 1 - Auth, Users & Admin Dashboard',
    timestamp: new Date().toISOString(),
  });
});

// Member 1 Routes: Auth, Users & Admin Dashboard
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);

// Team integration points (to be mounted by Members 2, 3, and 4):
// Member 2 (Instructor Course Studio): app.use('/api/instructor/courses', instructorCourseRoutes);
// Member 3 (Student Catalog & Player): app.use('/api/courses', catalogRoutes);
// Member 3 (Enrollments & Progress):   app.use('/api/enrollments', enrollmentRoutes);
// Member 4 (Assessments & Quizzes):    app.use('/api/quizzes', quizRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
