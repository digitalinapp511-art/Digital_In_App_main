import { lazy, Suspense } from "react";
import { Routes, Route, Navigate } from "react-router-dom";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ScrollToTop from "./components/ScrollToTop";
import SeoManager from "./components/SeoManager";
import ScrollFx from "./components/ScrollFx";
import InstallAppPrompt from "./components/InstallAppPrompt";
import LeadMagnetModal from "./components/LeadMagnetModal";
import { SiteConfigProvider } from "./context/SiteConfigContext";

// Keep Home eager for fastest LCP; lazy-load all secondary routes to shrink initial bundle
import Home from "./pages/Home";
import NotFound from "./pages/NotFound";

const About = lazy(() => import("./pages/About"));
const Services = lazy(() => import("./pages/Services"));
const Contact = lazy(() => import("./pages/Contact"));
const Blog = lazy(() => import("./pages/Blog"));
const BlogDetails = lazy(() => import("./pages/BlogDetails"));
const Solutions = lazy(() => import("./pages/Solutions"));
const Process = lazy(() => import("./pages/Process"));
const ServicesPage = lazy(() => import("./pages/ServicesPage"));
const Faq = lazy(() => import("./pages/Faq"));
const Pricing = lazy(() => import("./pages/Pricing"));
const TrustCenter = lazy(() => import("./pages/TrustCenter"));
const Gallery = lazy(() => import("./pages/Gallery"));
const Security = lazy(() => import("./pages/Security"));
const Privacy = lazy(() => import("./pages/Privacy"));
const Terms = lazy(() => import("./pages/Terms"));
const Support = lazy(() => import("./pages/Support"));
const ClientPortal = lazy(() => import("./pages/ClientPortal"));
const TeamErpPortal = lazy(() => import("./pages/TeamErpPortal"));
const AiStudio = lazy(() => import("./pages/AiStudio"));
const DivaAi = lazy(() => import("./pages/DivaAi"));
const SharedPreview = lazy(() => import("./pages/SharedPreview"));
const FreeTools = lazy(() => import("./pages/FreeTools"));
const CaseStudies = lazy(() => import("./pages/CaseStudies"));
const DineXDemo = lazy(() => import("./pages/DineXDemo"));
const ComparePage = lazy(() => import("./pages/ComparePage"));
const FlutterVsReactNative = lazy(() => import("./pages/FlutterVsReactNative"));
const BestRestaurantPos = lazy(() => import("./pages/BestRestaurantPos"));
const CompanyFacts = lazy(() => import("./pages/CompanyFacts"));
const BrochurePage = lazy(() => import("./pages/BrochurePage"));
const AdLandingPage = lazy(() => import("./pages/AdLandingPage"));
const StatusPage = lazy(() => import("./pages/StatusPage"));
const PartnersPage = lazy(() => import("./pages/PartnersPage"));
const Careers = lazy(() => import("./pages/Careers"));
const CostCalculator = lazy(() => import("./pages/CostCalculator"));
const LocalSeoPage = lazy(() => import("./pages/LocalSeoPage"));
const WebsiteDevelopment = lazy(() => import("./pages/WebsiteDevelopment"));
const MobileAppDevelopment = lazy(() => import("./pages/MobileAppDevelopment"));
const ErpPanel = lazy(() => import("./pages/ErpPanel"));
const SchoolErp = lazy(() => import("./pages/SchoolErp"));
const DineXPos = lazy(() => import("./pages/DineXPos"));
const DivineBhakti = lazy(() => import("./pages/DivineBhakti"));
const ECommerce = lazy(() => import("./pages/ECommerce"));
const CloudDevOps = lazy(() => import("./pages/CloudDevOps"));
const DigitalMarketing = lazy(() => import("./pages/DigitalMarketing"));
const TeamProfile = lazy(() => import("./pages/TeamProfile"));
const Team = lazy(() => import("./pages/Team"));
const Track = lazy(() => import("./pages/ProjectTracking"));

// Lazy-load Admin bundle so public visitors never download Admin/ERP/HRMS code!
const AdminLogin = lazy(() => import("./admin/AdminLogin"));
const AdminDashboard = lazy(() => import("./admin/AdminDashboard"));
import ProtectedAdminRoute from "./admin/ProtectedAdminRoute";

const PageFallback = () => (
  <div className="flex min-h-[60vh] items-center justify-center bg-[#FAFAFA] text-sm font-medium text-slate-500">
    Loading...
  </div>
);

function WebsiteLayout() {
  return (
    <>
      <ScrollFx />
      <Navbar />
      <Suspense fallback={<PageFallback />}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/track" element={<Track />} />
          <Route path="/services" element={<Services />} />
          <Route path="/contact" element={<Contact />} />

          <Route path="/solutions" element={<Solutions />} />
          <Route path="/process" element={<Process />} />
          <Route path="/ServicesPage" element={<ServicesPage />} />
          <Route path="/faq" element={<Faq />} />
          <Route path="/pricing" element={<Pricing />} />
          <Route path="/trust-center" element={<TrustCenter />} />
          <Route path="/security" element={<Security />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/support" element={<Support />} />
          <Route path="/portal" element={<ClientPortal />} />
          <Route path="/careers" element={<Careers />} />
          <Route path="/calculator" element={<CostCalculator />} />
          <Route path="/case-studies" element={<CaseStudies />} />
          <Route path="/dinex-demo" element={<DineXDemo />} />
          <Route path="/dinex-vs-petpooja" element={<ComparePage slug="dinex-vs-petpooja" />} />
          <Route path="/custom-erp-vs-saas" element={<ComparePage slug="custom-erp-vs-saas" />} />
          <Route path="/flutter-vs-react-native" element={<FlutterVsReactNative />} />
          <Route path="/best-restaurant-pos-india" element={<BestRestaurantPos />} />
          <Route path="/company-facts" element={<CompanyFacts />} />
          <Route path="/brochure" element={<BrochurePage />} />
          <Route path="/status" element={<StatusPage />} />
          <Route path="/partners" element={<PartnersPage />} />
          <Route path="/tools" element={<FreeTools />} />
          <Route path="/website-development-dehradun" element={<LocalSeoPage slug="website-development-dehradun" />} />
          <Route path="/flutter-app-development-india" element={<LocalSeoPage slug="flutter-app-development-india" />} />
          <Route path="/erp-software-uttarakhand" element={<LocalSeoPage slug="erp-software-uttarakhand" />} />
          <Route path="/seo-agency-dehradun" element={<LocalSeoPage slug="seo-agency-dehradun" />} />
          <Route path="/it-company-noida-ncr" element={<LocalSeoPage slug="it-company-noida-ncr" />} />
          <Route path="/website-development-haridwar" element={<LocalSeoPage slug="website-development-haridwar" />} />
          <Route path="/website-development-mussoorie" element={<LocalSeoPage slug="website-development-mussoorie" />} />
          <Route path="/website-development-rishikesh" element={<LocalSeoPage slug="website-development-rishikesh" />} />
          <Route path="/gallery" element={<Gallery />} />

          <Route path="/website-development" element={<WebsiteDevelopment />} />
          <Route path="/mobile-app-development" element={<MobileAppDevelopment />} />
          <Route path="/erp-panel" element={<ErpPanel />} />
          <Route path="/school-erp" element={<SchoolErp />} />
          <Route path="/dinex-pos" element={<DineXPos />} />
          <Route path="/restaurant-pos" element={<DineXPos />} />
          <Route path="/divine-bhakti" element={<DivineBhakti />} />
          <Route path="/diva-ai" element={<DivaAi />} />
          <Route path="/ecommerce" element={<ECommerce />} />
          <Route path="/cloud-devops" element={<CloudDevOps />} />
          <Route path="/digital-marketing" element={<DigitalMarketing />} />

          {/* Blog */}
          <Route path="/blog" element={<Blog />} />
          <Route path="/blog/:slug" element={<BlogDetails />} />

          {/* Team */}
          <Route path="/team" element={<Team />} />
          <Route path="/team/vikrant-bhawani" element={<TeamProfile />} />

          {/* Legacy / typo URL redirects for SEO */}
          <Route path="/faqs" element={<Navigate to="/faq" replace />} />
          <Route path="/faqs/*" element={<Navigate to="/faq" replace />} />
          <Route path="/get-quote" element={<Navigate to="/contact" replace />} />
          <Route path="/service/website-deveploment" element={<Navigate to="/website-development" replace />} />
          <Route path="/service/app-deveploment" element={<Navigate to="/mobile-app-development" replace />} />
          <Route path="/team/ankit-kumar" element={<Navigate to="/team" replace />} />
          <Route path="/blogs" element={<Navigate to="/blog" replace />} />
          <Route path="/blogs/*" element={<Navigate to="/blog" replace />} />
          <Route path="/disclaimer" element={<Navigate to="/terms" replace />} />

          {/* Fallback */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
      <Footer />
      <LeadMagnetModal />
    </>
  );
}

function App() {
  return (
    <SiteConfigProvider>
      <ScrollToTop />
      <SeoManager />
      <InstallAppPrompt />

      <Suspense fallback={<PageFallback />}>
        <Routes>
          <Route path="/ai" element={<AiStudio />} />
          <Route path="/preview/:slug" element={<SharedPreview />} />
          <Route path="/lp/dinex-pos" element={<AdLandingPage slug="dinex-pos" />} />
          <Route path="/lp/dinex-pos-hindi" element={<AdLandingPage slug="dinex-pos-hindi" />} />
          <Route path="/lp/website-dehradun" element={<AdLandingPage slug="website-dehradun" />} />
          <Route path="/lp/flutter-app" element={<AdLandingPage slug="flutter-app" />} />
          <Route path="/lp/noida-it" element={<AdLandingPage slug="noida-it" />} />
          <Route path="/erp-login" element={<TeamErpPortal />} />
          <Route path="/admin-login" element={<AdminLogin />} />
          <Route
            path="/admin/*"
            element={
              <ProtectedAdminRoute>
                <AdminDashboard />
              </ProtectedAdminRoute>
            }
          />
          <Route path="/*" element={<WebsiteLayout />} />
        </Routes>
      </Suspense>
    </SiteConfigProvider>
  );
}

export default App;
