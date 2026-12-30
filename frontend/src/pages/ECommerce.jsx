import { ShoppingCart } from "lucide-react";
import ServicePageLayout from "../components/ServicePageLayout";

function ECommerce() {
  return (
    <ServicePageLayout
      eyebrow="E-Commerce"
      title="Conversion-focused online"
      highlight="storefronts & apps."
      subtitle="Launch fast web stores and mobile shopping apps complete with catalog management, checkout, payments, inventory sync, and order tracking."
      ctaLabel="Launch Your Store"
      icon={ShoppingCart}
      modules={[
        { title: "Product Catalog & Variants", desc: "Rich categories, SKUs, size/color variants, filters, and instant search." },
        { title: "Cart & Seamless Checkout", desc: "Frictionless checkout flows designed to maximize mobile conversions and reduce drop-off." },
        { title: "Payment Gateways", desc: "UPI, cards, net banking, and COD integrations via Razorpay, PayU, or Stripe." },
        { title: "Order & Shipping Workflows", desc: "Invoice generation, shipment tracking, returns, refunds, and status notifications." },
        { title: "Coupons & Loyalty", desc: "Promo codes, flash sales, wallet credits, and repeat-customer reward points." },
        { title: "Seller & Admin Console", desc: "Real-time sales analytics, low-stock alerts, customer CRM, and bulk catalog uploads." },
      ]}
      deliverables={[
        "SEO-optimized product pages",
        "Mobile app companion option",
        "Server-verified payment flow",
        "Automated GST invoice PDFs",
        "Inventory & order alerts",
        "Analytics & pixel integration",
      ]}
    />
  );
}

export default ECommerce;
