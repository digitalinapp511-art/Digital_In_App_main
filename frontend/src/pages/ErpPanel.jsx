import { LayoutDashboard } from "lucide-react";
import ServicePageLayout from "../components/ServicePageLayout";

function ErpPanel() {
  return (
    <ServicePageLayout
      eyebrow="ERP Panels"
      title="Custom ERP & operations"
      highlight="dashboards."
      subtitle="Replace fragile spreadsheets with secure, role-based web platforms tailored to your billing, inventory, HR, and branch workflows."
      ctaLabel="Plan Your ERP"
      icon={LayoutDashboard}
      modules={[
        { title: "Role-Based Access Control", desc: "Granular permissions for super admins, owners, managers, accountants, and field staff." },
        { title: "Billing, GST & Invoicing", desc: "Automated CGST/SGST tax invoices, PDF exports, partial payments, and refund approvals." },
        { title: "Inventory & Procurement", desc: "Real-time stock tracking, supplier orders, low-stock alerts, and wastage reports." },
        { title: "HR, Attendance & Payouts", desc: "Shift tracking, leave rules, salary disbursements, and expense integration." },
        { title: "Multi-Branch Isolation", desc: "Manage multiple outlets or departments from one unified cloud console." },
        { title: "Audit Logs & Analytics", desc: "Action-level security trails, P&L dashboards, and exportable operational reports." },
      ]}
      deliverables={[
        "Custom workflow mapping",
        "Tenant & role security model",
        "Real-time KPI dashboards",
        "PDF & Excel/CSV exports",
        "Cloud hosting & backups",
        "Team onboarding & docs",
      ]}
      relatedProduct={{
        title: "DineX Restaurant POS SaaS",
        desc: "A production multi-tenant ERP & POS covering 20 collections, live KOT, inventory, staff payouts, and SaaS billing.",
        link: "/dinex-pos",
        cta: "Explore DineX POS",
      }}
    />
  );
}

export default ErpPanel;
