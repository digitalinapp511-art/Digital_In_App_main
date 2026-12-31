const mongoose = require("mongoose");

const hrVacancySchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    department: { type: String, default: "Development", trim: true },
    openings: { type: Number, default: 1 },
    salaryRange: { type: String, default: "", trim: true },
    location: { type: String, default: "Dehradun / Hybrid", trim: true },
    employmentType: { type: String, enum: ["Full-Time", "Part-Time", "Intern", "Contract"], default: "Full-Time" },
    description: { type: String, default: "" },
    status: { type: String, enum: ["Open", "Hold", "Closed"], default: "Open" },
  },
  { timestamps: true }
);

const hrCandidateSchema = new mongoose.Schema(
  {
    vacancyId: { type: String, default: "" },
    vacancyTitle: { type: String, default: "", trim: true },
    name: { type: String, required: true, trim: true },
    email: { type: String, trim: true, lowercase: true, default: "" },
    phone: { type: String, trim: true, default: "" },
    experience: { type: String, default: "", trim: true },
    expectedSalary: { type: Number, default: 0 },
    offeredSalary: { type: Number, default: 0 },
    resumeUrl: { type: String, default: "", trim: true },
    interviewDate: { type: String, default: "" },
    stage: {
      type: String,
      enum: ["Applied", "Screening", "Technical Interview", "HR Interview", "Salary Discussion", "Offer Sent", "Selected", "Joined", "Hold", "Rejected"],
      default: "Applied",
    },
    notes: { type: String, default: "" },
  },
  { timestamps: true }
);

const hrDocumentSchema = new mongoose.Schema(
  {
    employeeId: { type: String, default: "", index: true },
    employeeName: { type: String, required: true, trim: true },
    docType: {
      type: String,
      enum: ["Resume", "Aadhaar / PAN", "Education Certificate", "Offer Letter", "Appointment Letter", "NDA", "Experience Letter", "Warning Letter", "Salary Slip", "Other"],
      default: "Other",
    },
    title: { type: String, required: true, trim: true },
    fileUrl: { type: String, default: "", trim: true },
    restricted: { type: Boolean, default: true },
    notes: { type: String, default: "" },
  },
  { timestamps: true }
);

const hrTrainingSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    category: { type: String, enum: ["Technical", "Soft Skills", "AI Tools", "Department", "Compliance"], default: "Technical" },
    trainer: { type: String, default: "", trim: true },
    department: { type: String, default: "All", trim: true },
    startDate: { type: String, default: "" },
    attendees: { type: String, default: "" },
    status: { type: String, enum: ["Planned", "Ongoing", "Completed"], default: "Planned" },
    notes: { type: String, default: "" },
  },
  { timestamps: true }
);

const hrDisciplinarySchema = new mongoose.Schema(
  {
    employeeId: { type: String, default: "" },
    employeeName: { type: String, required: true, trim: true },
    type: { type: String, enum: ["Attendance Violation", "Policy Violation", "Warning Notice", "Show Cause Notice"], default: "Warning Notice" },
    date: { type: String, default: "" },
    reason: { type: String, required: true, trim: true },
    evidence: { type: String, default: "" },
    employeeResponse: { type: String, default: "" },
    status: { type: String, enum: ["Open", "Under Review", "Resolved", "Closed"], default: "Open" },
  },
  { timestamps: true }
);

const hrGrievanceSchema = new mongoose.Schema(
  {
    employeeName: { type: String, required: true, trim: true },
    department: { type: String, default: "", trim: true },
    category: { type: String, enum: ["Workplace", "Payroll", "Harassment", "Technical / IT", "Other"], default: "Workplace" },
    description: { type: String, required: true, trim: true },
    resolution: { type: String, default: "" },
    status: { type: String, enum: ["Open", "Investigating", "Resolved"], default: "Open" },
  },
  { timestamps: true }
);

const hrExitSchema = new mongoose.Schema(
  {
    employeeId: { type: String, default: "" },
    employeeName: { type: String, required: true, trim: true },
    employeeEmail: { type: String, trim: true, lowercase: true, default: "" },
    department: { type: String, default: "", trim: true },
    resignationDate: { type: String, default: "" },
    lastWorkingDate: { type: String, default: "" },
    reason: { type: String, default: "" },
    noticePeriodDays: { type: Number, default: 30 },
    ktDone: { type: Boolean, default: false },
    assetReturned: { type: Boolean, default: false },
    accessRevoked: { type: Boolean, default: false },
    settlementAmount: { type: Number, default: 0 },
    exitFeedback: { type: String, default: "" },
    status: { type: String, enum: ["Initiated", "Notice Period", "Approved", "Completed", "Withdrawn"], default: "Initiated" },
  },
  { timestamps: true }
);

const hrHolidaySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    date: { type: String, required: true },
    type: { type: String, enum: ["National", "Festival", "Company", "Optional"], default: "Festival" },
  },
  { timestamps: true }
);

const hrAnnouncementSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true },
    audience: { type: String, default: "All Employees", trim: true },
    kind: { type: String, enum: ["Notice", "Event", "Policy", "Promotion", "Survey"], default: "Notice" },
    date: { type: String, default: "" },
  },
  { timestamps: true }
);

module.exports = {
  HrVacancy: mongoose.model("HrVacancy", hrVacancySchema),
  HrCandidate: mongoose.model("HrCandidate", hrCandidateSchema),
  HrDocument: mongoose.model("HrDocument", hrDocumentSchema),
  HrTraining: mongoose.model("HrTraining", hrTrainingSchema),
  HrDisciplinary: mongoose.model("HrDisciplinary", hrDisciplinarySchema),
  HrGrievance: mongoose.model("HrGrievance", hrGrievanceSchema),
  HrExit: mongoose.model("HrExit", hrExitSchema),
  HrHoliday: mongoose.model("HrHoliday", hrHolidaySchema),
  HrAnnouncement: mongoose.model("HrAnnouncement", hrAnnouncementSchema),
};
