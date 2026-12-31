const mongoose = require("mongoose");

const erpEmployeeSchema = new mongoose.Schema(
  {
    empCode: { type: String, trim: true, default: "" },
    name: { type: String, required: true, trim: true },
    role: { type: String, default: "Developer", trim: true },
    department: {
      type: String,
      enum: ["Engineering", "Design", "QA", "Sales", "HR", "Operations", "Management"],
      default: "Engineering",
    },
    email: { type: String, trim: true, lowercase: true, default: "" },
    phone: { type: String, trim: true, default: "" },
    salaryMonthly: { type: Number, default: 0 },
    joinDate: { type: String, default: "" },
    upiOrBank: { type: String, trim: true, default: "" },
    status: { type: String, enum: ["Active", "Notice", "Inactive"], default: "Active" },
  },
  { timestamps: true }
);

const erpAttendanceSchema = new mongoose.Schema(
  {
    employeeId: { type: String, required: true, index: true },
    employeeName: { type: String, required: true, trim: true },
    date: { type: String, required: true, index: true }, // YYYY-MM-DD
    status: {
      type: String,
      enum: ["Present", "Absent", "Half-Day", "Leave"],
      default: "Present",
    },
    checkIn: { type: String, default: "09:30" },
    checkOut: { type: String, default: "18:30" },
    note: { type: String, default: "" },
  },
  { timestamps: true }
);
erpAttendanceSchema.index({ employeeId: 1, date: 1 }, { unique: true });

const erpClientSchema = new mongoose.Schema(
  {
    companyName: { type: String, required: true, trim: true },
    contactName: { type: String, default: "", trim: true },
    email: { type: String, default: "", trim: true, lowercase: true },
    phone: { type: String, default: "", trim: true },
    gstin: { type: String, default: "", trim: true },
    address: { type: String, default: "", trim: true },
    source: { type: String, default: "Direct" },
    status: { type: String, enum: ["Active", "Prospect", "Paused", "Closed"], default: "Active" },
    notes: { type: String, default: "" },
  },
  { timestamps: true }
);

const milestoneSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    dueDate: { type: String, default: "" },
    done: { type: Boolean, default: false },
  },
  { _id: true }
);

const erpProjectSchema = new mongoose.Schema(
  {
    code: { type: String, trim: true, default: "" },
    title: { type: String, required: true, trim: true },
    clientId: { type: String, default: "" },
    clientName: { type: String, default: "", trim: true },
    category: {
      type: String,
      enum: ["Web App", "Mobile App", "ERP / SaaS", "AI / Automation", "SEO / Growth", "Maintenance"],
      default: "Web App",
    },
    status: {
      type: String,
      enum: ["Planning", "Active", "Review", "On Hold", "Completed"],
      default: "Active",
    },
    budget: { type: Number, default: 0 },
    paidAmount: { type: Number, default: 0 },
    startDate: { type: String, default: "" },
    deadline: { type: String, default: "" },
    progress: { type: Number, default: 0, min: 0, max: 100 },
    manager: { type: String, default: "" },
    techStack: { type: [String], default: [] },
    milestones: { type: [milestoneSchema], default: [] },
    description: { type: String, default: "" },
  },
  { timestamps: true }
);

const erpTaskSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    projectId: { type: String, default: "" },
    projectTitle: { type: String, default: "" },
    assignee: { type: String, default: "" },
    priority: { type: String, enum: ["Low", "Medium", "High", "Urgent"], default: "Medium" },
    status: {
      type: String,
      enum: ["Backlog", "In Progress", "Review", "Done"],
      default: "Backlog",
    },
    dueDate: { type: String, default: "" },
    estHours: { type: Number, default: 0 },
    description: { type: String, default: "" },
  },
  { timestamps: true }
);

const invoiceItemSchema = new mongoose.Schema(
  {
    description: { type: String, required: true, trim: true },
    qty: { type: Number, default: 1 },
    rate: { type: Number, default: 0 },
  },
  { _id: false }
);

const erpInvoiceSchema = new mongoose.Schema(
  {
    invoiceNumber: { type: String, required: true, unique: true, trim: true },
    clientId: { type: String, default: "" },
    clientName: { type: String, required: true, trim: true },
    clientEmail: { type: String, default: "", trim: true },
    clientGstin: { type: String, default: "", trim: true },
    clientAddress: { type: String, default: "", trim: true },
    projectId: { type: String, default: "" },
    projectTitle: { type: String, default: "" },
    items: { type: [invoiceItemSchema], default: [] },
    subtotal: { type: Number, default: 0 },
    gstPercent: { type: Number, default: 18 },
    gstAmount: { type: Number, default: 0 },
    grandTotal: { type: Number, default: 0 },
    paidAmount: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ["Draft", "Sent", "Partial", "Paid", "Overdue"],
      default: "Sent",
    },
    issueDate: { type: String, default: "" },
    dueDate: { type: String, default: "" },
    notes: { type: String, default: "" },
  },
  { timestamps: true }
);

const erpExpenseSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ["Salary", "Cloud & Hosting", "Software", "Marketing", "Office & Rent", "Travel", "Other"],
      default: "Other",
    },
    amount: { type: Number, required: true, default: 0 },
    date: { type: String, default: "" },
    vendor: { type: String, default: "" },
    paymentMode: { type: String, enum: ["UPI", "Bank Transfer", "Card", "Cash"], default: "Bank Transfer" },
    note: { type: String, default: "" },
  },
  { timestamps: true }
);

const erpAssetSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    type: {
      type: String,
      enum: ["Laptop / Device", "Domain", "Hosting", "SSL Certificate", "SaaS License", "Other"],
      default: "Domain",
    },
    assignedTo: { type: String, default: "" },
    vendor: { type: String, default: "" },
    cost: { type: Number, default: 0 },
    purchaseDate: { type: String, default: "" },
    expiryDate: { type: String, default: "" },
    status: { type: String, enum: ["Active", "Expiring Soon", "Expired", "Retired"], default: "Active" },
    note: { type: String, default: "" },
  },
  { timestamps: true }
);

const attachmentSchema = new mongoose.Schema(
  {
    url: { type: String, required: true, trim: true },
    name: { type: String, default: "attachment", trim: true },
    mimeType: { type: String, default: "", trim: true },
  },
  { _id: false }
);

const ticketReplySchema = new mongoose.Schema(
  {
    sender: { type: String, required: true, trim: true },
    role: { type: String, enum: ["client", "admin"], default: "client" },
    message: { type: String, required: true, trim: true },
    attachments: { type: [attachmentSchema], default: [] },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const erpTicketSchema = new mongoose.Schema(
  {
    ticketNumber: { type: String, trim: true, default: "", index: true },
    clientName: { type: String, required: true, trim: true },
    clientEmail: { type: String, default: "", trim: true, lowercase: true, index: true },
    projectTitle: { type: String, default: "" },
    subject: { type: String, required: true, trim: true },
    priority: { type: String, enum: ["Low", "Medium", "High", "Critical"], default: "Medium" },
    status: {
      type: String,
      enum: ["Open", "In Progress", "Resolved", "Closed"],
      default: "Open",
    },
    assignee: { type: String, default: "" },
    description: { type: String, default: "" },
    attachments: { type: [attachmentSchema], default: [] },
    replies: { type: [ticketReplySchema], default: [] },
    slaDueAt: { type: Date, default: null },
    firstResponseAt: { type: Date, default: null },
    csatRating: { type: Number, min: 1, max: 5, default: null },
    csatComment: { type: String, default: "", trim: true },
  },
  { timestamps: true }
);

module.exports = {
  ErpEmployee: mongoose.model("ErpEmployee", erpEmployeeSchema),
  ErpAttendance: mongoose.model("ErpAttendance", erpAttendanceSchema),
  ErpClient: mongoose.model("ErpClient", erpClientSchema),
  ErpProject: mongoose.model("ErpProject", erpProjectSchema),
  ErpTask: mongoose.model("ErpTask", erpTaskSchema),
  ErpInvoice: mongoose.model("ErpInvoice", erpInvoiceSchema),
  ErpExpense: mongoose.model("ErpExpense", erpExpenseSchema),
  ErpAsset: mongoose.model("ErpAsset", erpAssetSchema),
  ErpTicket: mongoose.model("ErpTicket", erpTicketSchema),
};
