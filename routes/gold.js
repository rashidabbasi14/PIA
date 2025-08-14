const express = require('express');
const axios = require('axios');
const { auth } = require('../middleware/auth');
require('dotenv').config();

const router = express.Router();

// @route   GET /api/gold/price
// @desc    Get current gold price
// @access  Private
router.get('/price', auth, async (req, res) => {
  try {
    const response = await axios.get(process.env.GOLD_BASE_URL, {
      headers: {
        'x-access-token': process.env.GOLD_API_KEY,
        'Content-Type': 'application/json'
      }
    });

    if (response.data) {
      res.json({
        success: true,
        data: {
          price: response.data.price,
          currency: response.data.currency
        }
      });
    } else {
      res.status(404).json({ success: false, message: 'Price not found' });
    }
  } catch (error) {
    console.error('Gold API error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Error fetching gold price'
    });
  }
});

module.exports = router;