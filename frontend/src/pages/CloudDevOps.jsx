import { Cloud } from "lucide-react";
import ServicePageLayout from "../components/ServicePageLayout";

function CloudDevOps() {
  return (
    <ServicePageLayout
      eyebrow="Cloud & DevOps"
      title="Reliable deployment, CI/CD"
      highlight="& cloud infrastructure."
      subtitle="Keep your web apps, APIs, and SaaS platforms fast, secure, and always available with automated pipelines, monitoring, and backup workflows."
      ctaLabel="Setup Cloud"
      icon={Cloud}
      modules={[
        { title: "Production Cloud Deployment", desc: "Containerized and managed deployments across modern cloud hosts with SSL and custom domains." },
        { title: "CI/CD Pipelines", desc: "Automated build, test, preview, and zero-downtime deployment pipelines via GitHub Actions." },
        { title: "Server & Reverse Proxy Setup", desc: "Hardened Linux servers, Nginx routing, process managers, and environment secret hygiene." },
        { title: "Backups & Recovery", desc: "Scheduled database backups, snapshot policies, and tested restore procedures." },
        { title: "Monitoring & Alerting", desc: "Uptime checks, error tracking, resource metrics, and rapid incident response." },
        { title: "Performance Optimization", desc: "Caching layers, CDN acceleration, database indexing, and bundle size tuning." },
      ]}
      deliverables={[
        "Staging & production separation",
        "Automated SSL & DNS setup",
        "Secrets & access hardening",
        "Backup & recovery playbook",
        "Health checks & log access",
        "Ongoing DevOps support",
      ]}
    />
  );
}

export default CloudDevOps;
