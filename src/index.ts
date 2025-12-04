import dotenv from 'dotenv';
import { initializeDatabase } from './config/database';
import app from './app';
import { notFoundHandler, errorHandler } from './middleware/error.middleware';

// Load environment variables
dotenv.config();

const PORT = process.env.PORT || 8080;

// 404 handler for undefined routes
app.use('*', notFoundHandler);

// Global error handler
app.use(errorHandler);

// Initialize and start server
const startServer = async () => {
  try {
    // Initialize database
    await initializeDatabase();
    
    // Start server
    app.listen(PORT, () => {
      console.log(`
🚀 Server running on http://localhost:${PORT}
📊 Health check: http://localhost:${PORT}/api/health
🏢 Tenants API: http://localhost:${PORT}/api/tenants
📁 Database: ${process.env.DB_TYPE || 'sqlite'}
      `);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

startServer();