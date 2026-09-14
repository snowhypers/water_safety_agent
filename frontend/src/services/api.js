/**
 * API Service
 * Axios client for communicating with the backend
 */

import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 120000, // 2 minutes - AI processing takes time
  headers: {
    'Content-Type': 'application/json'
  }
});

/**
 * Run the water filtration agent
 * @param {Object} locationData - Location input from user
 * @returns {Object} Analysis results
 */
export async function runWaterAgent(locationData) {
  try {
    const response = await api.post('/water-agent', locationData);
    return response.data;
  } catch (error) {
    if (error.response) {
      throw new Error(error.response.data.message || error.response.data.error || 'Server error');
    } else if (error.request) {
      throw new Error('Cannot connect to backend server. If using Render, the instance might be waking up; please wait ~30 seconds and try again.');
    } else {
      throw new Error(error.message);
    }
  }
}

/**
 * Check backend health
 * @returns {Object} Health status
 */
export async function checkHealth() {
  try {
    const response = await api.get('/health');
    return response.data;
  } catch (error) {
    throw new Error('Backend is not reachable');
  }
}
