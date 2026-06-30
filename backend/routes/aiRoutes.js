import express from 'express'
import { protect } from '../middleware/authMiddleware.js'
import { getPredictions } from '../ai/predictions.js'

const router = express.Router()

router.get('/predictions', protect, async (req, res) => {
  try {
    const predictions = await getPredictions()
    res.json(predictions)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

export default router