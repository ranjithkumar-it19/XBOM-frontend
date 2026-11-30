import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell, HelpCircle, Search, ChevronDown, LogOut, Settings,
  Check, AlertTriangle, ShieldAlert, ExternalLink, FolderKanban, User, Menu
} from 'lucide-react';
import { useApp } from '../../contexts/AppContext';

interface TopBarProps {
  onMenuClick?: () => void;
}

export default function TopBar({ onMenuClick }: TopBarProps) {
  const { user, logout, projects, selectedProjectId, setSelectedProjectId, globalSearch, setGlobalSearch } = useApp();
  const navigate = useNavigate();

  const [projOpen, setProjOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);

  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (barRef.current && !barRef.current.contains(e.target as Node)) {
        setProjOpen(false);
        setNotifOpen(false);
        setHelpOpen(false);
        setUserOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const currentProject = projects.find((p) => p.id === selectedProjectId);
  const projectName = currentProject?.name || selectedProjectId;

  const handleLogout = async () => {
    setUserOpen(false);
    await logout();
    navigate('/login', { replace: true });
  };

  const handleSearchKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      navigate('/sbom/components');
    }
  };

  return (
    <header
      ref={barRef}
      className="h-15 bg-white/85 backdrop-blur-md border-b border-slate-200/80 flex items-center justify-between px-3 sm:px-6 fixed top-0 left-0 lg:left-[232px] right-0 z-40"
    >
      {/* Left: Mobile Menu + Project selector & Global Search */}
      <div className="flex items-center gap-2 sm:gap-4 min-w-0">
        {onMenuClick && (
          <button
            type="button"
            onClick={onMenuClick}
            className="lg:hidden p-1.5 rounded-lg hover:bg-slate-100 text-slate-600 transition-colors flex-shrink-0"
            aria-label="Open navigation"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}
        <div className="relative flex items-center gap-2 text-xs">
          <span className="hidden sm:inline text-[11px] font-semibold uppercase tracking-wider text-slate-400">Project</span>
          <button
            type="button"
            title={projectName}
            onClick={() => {
              setProjOpen((o) => !o);
              setNotifOpen(false);
              setHelpOpen(false);
              setUserOpen(false);
            }}
            className="flex items-center gap-1.5 bg-slate-100/80 hover:bg-slate-200/70 border border-slate-200/80 rounded-lg px-2.5 py-1 text-xs font-semibold text-slate-800 transition-colors whitespace-nowrap"
          >
            <FolderKanban className="w-3.5 h-3.5 text-blue-600 flex-shrink-0" />
            <span className="max-w-[120px] sm:max-w-[155px] truncate">{projectName}</span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
          </button>

          {projOpen && (
            <div className="animate-fade-in absolute left-0 sm:left-12 top-9 w-64 bg-white border border-slate-200 rounded-xl shadow-xl py-1 z-50">
              <div className="px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Switch Workspace Project
              </div>
              {projects.length === 0 ? (
                <div className="px-3 py-2 text-xs text-slate-500">No projects found</div>
              ) : (
                projects.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setSelectedProjectId(p.id);
                      setProjOpen(false);
                    }}
                    className="w-full flex items-center justify-between px-3 py-1.5 text-left text-xs hover:bg-blue-50/70 transition-colors"
                  >
                    <div className="min-w-0 pr-2">
                      <div className="font-medium text-slate-900 truncate">{p.name}</div>
                      <div className="text-[10px] text-slate-400 font-mono">{p.id}</div>
                    </div>
                    {p.id === selectedProjectId && <Check className="w-3.5 h-3.5 text-blue-600 flex-shrink-0" />}
                  </button>
                ))
              )}
            </div>
          )}
        </div>

        {/* Search */}
        <div className="relative ml-10 lg:ml-16 xl:ml-24 hidden md:block">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={globalSearch}
            onChange={(e) => setGlobalSearch(e.target.value)}
            onKeyDown={handleSearchKey}
            placeholder="Search components, CVEs, algorithms, certificates..."
            className="pl-10 pr-4 py-1.5 w-[240px] lg:w-[320px] xl:w-[400px] border border-slate-200/90 rounded-xl text-sm bg-slate-50/80 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 transition-all"
          />
        </div>
      </div>

      {/* Right: Notifications, Help, User Menu */}
      <div className="flex items-center gap-2 relative">
        {/* Notifications */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setNotifOpen((o) => !o);
              setHelpOpen(false);
              setUserOpen(false);
              setProjOpen(false);
            }}
            className="relative p-2 rounded-xl hover:bg-slate-100 text-slate-500 transition-colors"
            title="Notifications"
          >
            <Bell className="w-5 h-5" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full ring-2 ring-white"></span>
          </button>

          {notifOpen && (
            <div className="animate-fade-in absolute right-0 top-12 w-[calc(100vw-2rem)] max-w-80 bg-white border border-slate-200 rounded-2xl shadow-xl p-3 z-50">
              <div className="flex items-center justify-between px-1 mb-2">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Security Alerts</span>
                <span className="text-[10px] bg-red-50 text-red-600 font-semibold px-2 py-0.5 rounded-full">3 Active</span>
              </div>
              <div className="space-y-1.5 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setNotifOpen(false);
                    navigate('/sbom/vulnerabilities');
                  }}
                  className="w-full flex items-start gap-2.5 p-2.5 rounded-xl hover:bg-red-50/70 text-left transition-colors"
                >
                  <ShieldAlert className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <div className="font-semibold text-slate-900">Critical OpenSSL Vulnerability</div>
                    <div className="text-slate-500">CVE-2023-0286 affects openssl 3.0.18</div>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setNotifOpen(false);
                    navigate('/cbom/certificates');
                  }}
                  className="w-full flex items-start gap-2.5 p-2.5 rounded-xl hover:bg-amber-50/70 text-left transition-colors"
                >
                  <AlertTriangle className="w-4 h-4 text-amber-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <div className="font-semibold text-slate-900">Expiring TLS Certificates</div>
                    <div className="text-slate-500">Certificates expiring within 30 days</div>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setNotifOpen(false);
                    navigate('/cbom/pqc');
                  }}
                  className="w-full flex items-start gap-2.5 p-2.5 rounded-xl hover:bg-blue-50/70 text-left transition-colors"
                >
                  <AlertTriangle className="w-4 h-4 text-blue-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <div className="font-semibold text-slate-900">HNDL PQC Exposure Detected</div>
                    <div className="text-slate-500">Review quantum-vulnerable key exchanges</div>
                  </div>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Help */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setHelpOpen((o) => !o);
              setNotifOpen(false);
              setUserOpen(false);
              setProjOpen(false);
            }}
            className="p-2 rounded-xl hover:bg-slate-100 text-slate-500 transition-colors"
            title="Help & Documentation"
          >
            <HelpCircle className="w-5 h-5" />
          </button>

          {helpOpen && (
            <div className="animate-fade-in absolute right-0 top-12 w-72 bg-white border border-slate-200 rounded-2xl shadow-xl p-4 z-50 text-xs space-y-2.5">
              <div className="font-semibold text-slate-900 text-sm">X-BOM Quick Help</div>
              <p className="text-slate-600 leading-relaxed">
                Use <strong>Generate BOM</strong> to scan local directories or TLS endpoints, and{' '}
                <strong>Import / Export</strong> for CycloneDX 1.6, SPDX 2.3, and Excel workbooks.
              </p>
              <a
                href="http://127.0.0.1:8000/docs"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-blue-600 font-semibold hover:underline pt-1"
              >
                Open API Swagger Docs <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          )}
        </div>

        {/* User Menu */}
        <div className="relative">
          <button
            type="button"
            title={user?.full_name || 'Profile'}
            onClick={() => {
              setUserOpen((o) => !o);
              setNotifOpen(false);
              setHelpOpen(false);
              setProjOpen(false);
            }}
            className="flex items-center justify-center ml-1 cursor-pointer rounded-full p-0.5 hover:ring-2 hover:ring-emerald-500/30 transition-all"
          >
            <div className="w-8 h-8 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full flex items-center justify-center shadow-sm">
              <User className="w-4 h-4 text-white" />
            </div>
          </button>

          {userOpen && (
            <div className="animate-fade-in absolute right-0 top-11 w-60 bg-white border border-slate-200 rounded-2xl shadow-xl py-1.5 z-50">
              <div className="px-4 py-2.5 border-b border-slate-100">
                <div className="text-sm font-semibold text-slate-900 truncate">{user?.full_name || 'Admin'}</div>
                <div className="text-xs text-slate-500 truncate">{user?.email}</div>
                <div className="text-[10px] text-emerald-600 uppercase font-semibold mt-0.5">{user?.role || 'admin'}</div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setUserOpen(false);
                  navigate('/admin');
                }}
                className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 text-left transition-colors"
              >
                <Settings className="w-4 h-4 text-slate-400" />
                Administration
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-red-600 hover:bg-red-50 text-left transition-colors"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
