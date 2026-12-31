const nodemailer = require('nodemailer')
const express = require('express')
const dotenv = require("dotenv");
dotenv.config();

const COMPANY_EMAIL =
    process.env.COMPANY_EMAIL ||
    process.env.ADMIN_OWNER_EMAIL ||
    "digitalinapp511@gmail.com";

const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAILID || COMPANY_EMAIL,
        pass: process.env.EMAILPASS,
    },
});

transporter.COMPANY_EMAIL = COMPANY_EMAIL;
transporter.getFrom = (label = "Digital In App") =>
    `"${label}" <${COMPANY_EMAIL}>`;


transporter.verify((error, success) => {

    if (error) {
        console.log("❌ Gmail Authentication Failed");
        console.log(error.message);
    } else {
        console.log("✅ Gmail Authentication Successful");
        console.log("📧 SMTP server is ready to send emails");
    }

});

module.exports = transporter;

