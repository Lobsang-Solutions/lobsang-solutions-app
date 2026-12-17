import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import HomePage from './pages/HomePage';
import AutomationPage from './pages/AutomationPage';
import EnterprisePage from './pages/EnterprisePage';
import StaffingPage from './pages/StaffingPage';
import AuditPage from './pages/AuditPage';
import DiscoveryCallPage from './pages/DiscoveryCallPage';
import StaffingDiscoveryCallPage from './pages/StaffingDiscoveryCallPage';
import CareersPage from './pages/CareersPage';
import CalculatorPage from './pages/CalculatorPage';
import { useLang } from './i18n';
import ConfirmationPage from './pages/ConfirmationPage';
import PrivacyPolicyPage from './pages/PrivacyPolicyPage';
import TermsOfServicePage from './pages/TermsOfServicePage';
import NotFoundPage from './pages/NotFoundPage';
import FbLeadConfigPage from './pages/FbLeadConfigPage';
import PilotSignupPage from './pages/PilotSignupPage';
import Seo from './components/Seo';
import { SEO } from './site';

/**
 * All routes in one place, with no router wrapper of its own, so the
 * app shell (App.tsx) can wrap it in BrowserRouter and a render test
 * can wrap it in StaticRouter.
 */
function PilotRoute(){ const {lang}=useLang(); return <Layout><Seo seo={SEO.pilotSignup} /><PilotSignupPage lang={lang} /></Layout>; }
function CalcRoute({demo=false}:{demo?:boolean}){ const {lang,setLang}=useLang(); return <Layout><Seo seo={demo ? {...SEO.calculator, title:'Revenue Leak Calculator Demo | Lobsang Solutions LLC', canonical:'https://lobsangsolutions.com/calc', noindex:true} : SEO.calculator} /><CalculatorPage lang={lang} demo={demo} onLangChange={setLang} /></Layout>; }
export default function SiteRoutes() {
  return (
    <Routes>
      {/* Main pages: header, About + Contact sections, footer, chat. */}
      <Route
        path="/"
        element={
          <Layout>
            <HomePage />
          </Layout>
        }
      />
      <Route
        path="/automation"
        element={
          <Layout>
            <AutomationPage />
          </Layout>
        }
      />
      <Route
        path="/enterprise"
        element={
          <Layout>
            <EnterprisePage />
          </Layout>
        }
      />
      <Route
        path="/staffing"
        element={
          <Layout>
            <StaffingPage />
          </Layout>
        }
      />
      {/* Audit: exact port of audit.html, its own header/footer. */}
      <Route path="/careers" element={<Layout><CareersPage /></Layout>} />
      <Route path="/missed-call-calculator" element={<CalcRoute />} />
      <Route path="/calc" element={<CalcRoute demo />} />
      <Route path="/careers/:jobId" element={<Layout><CareersPage /></Layout>} />
      <Route path="/audit" element={<AuditPage />} />
      {/* Simple pages: their own minimal header/footer. */}
      <Route path="/discovery-call" element={<DiscoveryCallPage />} />
      <Route
        path="/staffing-discovery-call"
        element={<StaffingDiscoveryCallPage />}
      />
      <Route path="/confirmation-493436" element={<ConfirmationPage />} />
      <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
      <Route path="/terms-of-service" element={<TermsOfServicePage />} />
      {/* Admin prototype: noindex, not in public nav or sitemap. */}
      <Route path="/admin/fb-lead-config" element={<FbLeadConfigPage />} />
      {/* Pilot signup preview: draft only, submits nowhere; Sign up in automation header. */}
      <Route path="/pilot-signup" element={<PilotRoute />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
