const express = require('express')
const dotenv = require("dotenv");
dotenv.config();
const himanshudB = require('./config/dbConfig')

const contactFormRoute = require("./routes/contactFormRoute")
const blogRoute = require('./routes/blogRoute')
const projectRoute = require('./routes/projectRoute')
const teamMemberRoute = require('./routes/TeamRoute')
const clientRoute = require('./routes/clientRoute')
const loginRoute = require('./routes/loginRoute')
const dashboardRoute = require('./routes/dashboardRoute')
const siteConfigRoute = require('./routes/siteConfigRoute')
const analyticsRoute = require('./routes/analyticsRoute')
const erpRoute = require('./routes/erpRoute')
const erpExtendedRoute = require('./routes/erpExtendedRoute')
const hrRoute = require('./routes/hrRoute')
const aiStudioRoute = require('./routes/aiStudioRoute')
const toolsRoute = require('./routes/toolsRoute')
const liveCallRoute = require('./routes/liveCallRoute')
const seoAutomationRoute = require('./routes/seoAutomationRoute')

const mongoose = require('mongoose')
const app = express();
const transporter = require('./config/nodemailerConfig')
const cors = require('cors')

app.use(express.json({ limit: '8mb' }))
app.use(cors());

app.use('/api', dashboardRoute)
app.use('/api', contactFormRoute)
app.use("/api", blogRoute)
app.use("/api", teamMemberRoute)
app.use('/api', projectRoute)
app.use('/api', clientRoute)
app.use('/api', loginRoute)
app.use('/api', siteConfigRoute)
app.use('/api', analyticsRoute)
app.use('/api', erpRoute)
app.use('/api', erpExtendedRoute)
app.use('/api', hrRoute)
app.use('/api', aiStudioRoute)
app.use('/api', toolsRoute)
app.use('/api', liveCallRoute)
app.use('/api', seoAutomationRoute)
seoAutomationRoute.startWeeklySeoScheduler()






app.get('/', (req, res) => {
    res.send('Home page runing...')
})
app.listen(process.env.PORT, () => {
    console.log(`server is runing ${process.env.PORT}`)
})
