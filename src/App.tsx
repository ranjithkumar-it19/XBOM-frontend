import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider, useApp } from './contexts/AppContext';
import AppLayout from './components/layout/AppLayout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Projects from './pages/Projects';
import AssetRegistry from './pages/AssetRegistry';
import GenerateBom from './pages/GenerateBom';
import Vulnerabilities from './pages/sbom/Vulnerabilities';
import Licenses from './pages/sbom/Licenses';
import CryptoAssets from './pages/cbom/CryptoAssets';
import Certificates from './pages/cbom/Certificates';
import PqcReadiness from './pages/cbom/PqcReadiness';
import Relationships from './pages/xbom/Relationships';
import RelationshipGraph from './pages/xbom/RelationshipGraph';
import Vendors from './pages/Vendors';
import Remediation from './pages/Remediation';
import Reports from './pages/Reports';
import ImportExport from './pages/ImportExport';
import Admin from './pages/admin/Admin';
import XbomManagement from './pages/XbomManagement';

function RequireAuth({ children }: { children: React.ReactNode }) {
  const { user, authLoading } = useApp();
  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route
            element={
              <RequireAuth>
                <AppLayout />
              </RequireAuth>
            }
          >
            <Route path="/" element={<Dashboard />} />
            <Route path="/projects" element={<Projects />} />
            <Route path="/assets" element={<AssetRegistry />} />
            <Route path="/scans/generate" element={<GenerateBom />} />
            <Route path="/sbom/components" element={<Dashboard />} />
            <Route path="/sbom/vulnerabilities" element={<Vulnerabilities />} />
            <Route path="/sbom/licenses" element={<Licenses />} />
            <Route path="/cbom/assets" element={<CryptoAssets />} />
            <Route path="/cbom/certificates" element={<Certificates />} />
            <Route path="/cbom/pqc" element={<PqcReadiness />} />
            <Route path="/xbom/relationships" element={<Relationships />} />
            <Route path="/xbom/graph" element={<RelationshipGraph />} />
            <Route path="/xbom/management" element={<XbomManagement />} />
            <Route path="/vendors" element={<Vendors />} />
            <Route path="/remediation" element={<Remediation />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/import-export" element={<ImportExport />} />
            <Route path="/admin" element={<Admin />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}
