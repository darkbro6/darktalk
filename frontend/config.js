// Frontend configuration for connecting to Render backend
const config = {
  // Development environment
  development: {
    backendUrl: 'http://localhost:3001',
    socketUrl: 'http://localhost:3001'
  },
  // Production environment (Render)
  production: {
    backendUrl: process.env.BACKEND_URL || 'https://your-render-backend.onrender.com',
    socketUrl: process.env.BACKEND_URL || 'https://your-render-backend.onrender.com'
  }
};

const environment = process.env.NODE_ENV || 'development';
const currentConfig = config[environment];

export default currentConfig; 