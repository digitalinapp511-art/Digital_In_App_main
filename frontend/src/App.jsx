import { Routes, Route, Navigate } from "react-router-dom";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ScrollToTop from "./components/ScrollToTop";
import SeoManager from "./components/SeoManager";
import { SiteConfigProvider } from "./context/SiteConfigContext";

// Website Pages
import Home from "./pages/Home";
import About from "./pages/About";
import Services from "./pages/Services";
import Contact from "./pages/Contact";
import Blog from "./pages/Blog";
import BlogDetails from "./pages/BlogDetails";
import Solutions from "./pages/Solutions";
import Process from "./pages/Process";
import ServicesPage from "./pages/ServicesPage";
import Faq from "./pages/Faq";
import Pricing from "./pages/Pricing";
import TrustCenter from "./pages/TrustCenter";
import Gallery from "./pages/Gallery";
import Security from "./pages/Security";
import Privacy from "./pages/Privacy";
import Terms from "./pages/Terms";
import Support from "./pages/Support";
import ClientPortal from "./pages/ClientPortal";
import TeamErpPortal from "./pages/TeamErpPortal";
import AiStudio from "./pages/AiStudio";
import DivaAi from "./pages/DivaAi";
import SharedPreview from "./pages/SharedPreview";
import FreeTools from "./pages/FreeTools";
import InstallAppPrompt from "./components/InstallAppPrompt";
import Careers from "./pages/Careers";
import CostCalculator from "./pages/CostCalculator";
import LocalSeoPage from "./pages/LocalSeoPage";
import WebsiteDevelopment from "./pages/WebsiteDevelopment";
import MobileAppDevelopment from "./pages/MobileAppDevelopment";
import ErpPanel from "./pages/ErpPanel";
import SchoolErp from "./pages/SchoolErp";
import DineXPos from "./pages/DineXPos";
import DivineBhakti from "./pages/DivineBhakti";
import ECommerce from "./pages/ECommerce";
import CloudDevOps from "./pages/CloudDevOps";
import DigitalMarketing from "./pages/DigitalMarketing";
import TeamProfile from "./pages/TeamProfile";
import Team from "./pages/Team";
import Track from "./pages/ProjectTracking";
import NotFound from "./pages/NotFound";

// Admin
import AdminLogin from "./admin/AdminLogin";
import AdminDashboard from "./admin/AdminDashboard";
import ProtectedAdminRoute from "./admin/ProtectedAdminRoute";


// ===============================
// Website Layout
// ===============================
function WebsiteLayout() {
  return (
    <>
      <Navbar />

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

        <Route
          path="/website-development"
          element={<WebsiteDevelopment />}
        />

        <Route
          path="/mobile-app-development"
          element={<MobileAppDevelopment />}
        />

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

      <Footer />
    </>
  );
}


// ===============================
// Main App
// ===============================
function App() {
  return (
    <SiteConfigProvider>
      <ScrollToTop />
      <SeoManager />
      <InstallAppPrompt />

      <Routes>

        {/* Standalone AI Studio (No website header/footer) */}
        <Route
          path="/ai"
          element={<AiStudio />}
        />

        {/* Shareable DIVA AI Website Preview */}
        <Route
          path="/preview/:slug"
          element={<SharedPreview />}
        />

        {/* Standalone Team ERP Portal (No website header/footer) */}
        <Route
          path="/erp-login"
          element={<TeamErpPortal />}
        />

        {/* Admin Login */}
        <Route
          path="/admin-login"
          element={<AdminLogin />}
        />

        {/* Protected Admin */}
        <Route
          path="/admin/*"
          element={
            <ProtectedAdminRoute>
              <AdminDashboard />
            </ProtectedAdminRoute>
          }
        />

        {/* Website */}
        <Route
          path="/*"
          element={<WebsiteLayout />}
        />

      </Routes>
    </SiteConfigProvider>
  );
}

export default App;