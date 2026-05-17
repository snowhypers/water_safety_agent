/**
 * Water Agent API Route
 * 
 * POST /api/water-agent - Runs the complete AI water analysis workflow
 */

import { Router } from 'express';
import { runWaterAgent } from '../agents/waterGraph.js';

const router = Router();

/**
 * POST /api/water-agent
 * 
 * Request Body:
 * {
 *   "state": "Karnataka",
 *   "city": "Bengaluru",
 *   "district": "Bengaluru Urban",  // optional
 *   "village": "",                   // optional
 *   "pinCode": "560001",             // optional
 *   "specificLocation": "Koramangala" // optional
 * }
 */
router.post('/water-agent', async (req, res) => {
  try {
    const { state, city, district, village, pinCode, specificLocation } = req.body;

    // Validate required fields
    if (!state) {
      return res.status(400).json({
        success: false,
        error: 'State is required'
      });
    }

    console.log(`\n📍 Request: ${city}, ${state}`);

    // Run the LangGraph workflow
    const result = await runWaterAgent({
      state,
      city,
      district: district || '',
      village: village || '',
      pinCode: pinCode || '',
      specificLocation: specificLocation || ''
    });

    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    console.error('Water agent error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to analyze water quality',
      message: error.message
    });
  }
});

export default router;
