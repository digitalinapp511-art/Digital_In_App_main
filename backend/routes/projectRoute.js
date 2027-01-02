const express = require('express')
const router = express.Router()
const { addProject, getProject,deleteProject,updateProject } = require('../controller/projectController')
const { requireAdmin } = require('../middleware/authMiddleware')

router.post('/add-project', requireAdmin, addProject)
router.get('/projects', requireAdmin, getProject)
router.delete('/project/delete/:id', requireAdmin, deleteProject)
router.put('/project/update/:id', requireAdmin, updateProject)


module.exports = router;