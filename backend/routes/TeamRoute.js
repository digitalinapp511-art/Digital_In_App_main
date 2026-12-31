const express = require('express');
const router = express.Router();
const teamUpload =require('../middleware/teamUpload')
const { requireAdmin } = require('../middleware/authMiddleware')
const { addTeamMember,
    getTeamMember, deleteTeamMember, getOneTeamMember

} = require('../controller/teamController')

router.post(
    "/add-member",
    requireAdmin,
    teamUpload.single("image"),
    addTeamMember
);
router.get('/team', getTeamMember)
router.get('/team/:id',getOneTeamMember)
router.delete('/delete/:id', requireAdmin, deleteTeamMember)



module.exports = router