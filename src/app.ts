import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import tenantRoutes from './modules/tenants/tenant.routes';
import authRoutes from './modules/auth/auth.routes'; // Add this import

const app = express();

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    service: 'beautysuite-backend',
    version: '1.0.0'
  });
});

// API Routes
app.use('/api/tenants', tenantRoutes);
app.use('/api/auth', authRoutes);

export default app;