const {addClient,getClient} = require('../controller/clientController')
const { requireAdmin } = require('../middleware/authMiddleware')

const express = require('express')
const router = express.Router()

router.post('/add-client', requireAdmin, addClient)
router.get('/clients', requireAdmin, getClient)
module.exports = router