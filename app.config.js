// Load environment variables from .env if present
require('dotenv').config();

module.exports = ({ config }) => ({
  ...config,
  extra: {
    ...(config.extra || {}),
    apiUrl: process.env.EXPO_PUBLIC_API_URL || 'http://10.229.171.187:5000',
  },
});


