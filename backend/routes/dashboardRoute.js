const getDasboard = require('../controller/dashboardController')
const { requireAdmin } = require('../middleware/authMiddleware')
const express = require('express')
const router = express.Router()

router.get('/dashboard', requireAdmin, getDasboard)


module.exports = router