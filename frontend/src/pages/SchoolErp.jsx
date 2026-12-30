import { GraduationCap } from "lucide-react";
import ServicePageLayout from "../components/ServicePageLayout";

function SchoolErp() {
  return (
    <ServicePageLayout
      eyebrow="School ERP"
      title="Complete digital ERP for"
      highlight="schools & institutes."
      subtitle="Unify admissions, fee collection, attendance, exams, notices, and parent communication inside one secure web and mobile platform."
      ctaLabel="Get School ERP Demo"
      icon={GraduationCap}
      modules={[
        { title: "Student Admissions & Profiles", desc: "Digital admission forms, class allocation, document records, and alumni history." },
        { title: "Fees & Receipt Automation", desc: "Installment schedules, online fee collection, automated dues reminders, and GST/PDF receipts." },
        { title: "Attendance Tracking", desc: "Daily student & staff attendance with instant absence alerts for parents." },
        { title: "Parent & Teacher Portal", desc: "Direct circulars, homework updates, PTM scheduling, and progress visibility." },
        { title: "Exams & Report Cards", desc: "Marks entry, grading rules, bulk report card generation, and performance analytics." },
        { title: "Certificates & Admin Controls", desc: "One-click TC, bonafide, and ID card generation with role-based staff access." },
      ]}
      deliverables={[
        "Web admin + parent mobile app",
        "Online payment gateway setup",
        "SMS / WhatsApp / push alerts",
        "Bulk data import from Excel",
        "Role permissions & audit logs",
        "Staff training & support",
      ]}
    />
  );
}

export default SchoolErp;
