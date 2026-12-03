import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, FolderKanban, Server, ScanSearch,
  Box, ChevronDown, ChevronRight, Shield, KeyRound,
  Link2, Settings, Import, Bug, Scale, Factory,
  Lock, Waypoints, ListChecks, BarChart3, X
} from 'lucide-react';
import { useState } from 'react';

const navGroups = [
  {
    label: 'Overview',
    items: [
      { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
      { to: '/projects', icon: FolderKanban, label: 'Projects' },
      { to: '/assets', icon: Server, label: 'Asset Registry' },
      { to: '/scans/generate', icon: ScanSearch, label: 'Generate BOM' },
    ],
  },
  {
    label: 'SBOM (Software)',
    collapsible: true,
    items: [
      { to: '/sbom/components', icon: Box, label: 'Components' },
      { to: '/sbom/vulnerabilities', icon: Bug, label: 'Vulnerabilities' },
      { to: '/sbom/licenses', icon: Scale, label: 'Licenses' },
    ],
  },
  {
    label: 'CBOM (Cryptography)',
    collapsible: true,
    items: [
      { to: '/cbom/assets', icon: KeyRound, label: 'Crypto Assets' },
      { to: '/cbom/certificates', icon: Shield, label: 'Certificates' },
      { to: '/cbom/pqc', icon: Lock, label: 'PQC Readiness' },
    ],
  },
  {
    label: 'X-BOM (Unified)',
    collapsible: true,
    items: [
      { to: '/xbom/relationships', icon: Link2, label: 'Relationships' },
      { to: '/xbom/graph', icon: Waypoints, label: 'Relationship Graph' },
      { to: '/xbom/management', icon: Shield, label: 'Management' },
      { to: '/remediation', icon: ListChecks, label: 'Remediation' },
    ],
  },
  {
    label: 'Governance',
    items: [
      { to: '/vendors', icon: Factory, label: 'Vendors' },
      { to: '/reports', icon: BarChart3, label: 'Reports' },
      { to: '/import-export', icon: Import, label: 'Import / Export' },
      { to: '/admin', icon: Settings, label: 'Administration' },
    ],
  },
];

interface SidebarProps {
  mobileOpen?: boolean;
  onClose?: () => void;
}

export default function Sidebar({ mobileOpen = false, onClose }: SidebarProps) {
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});

  const toggle = (label: string) =>
    setCollapsed((p) => ({ ...p, [label]: !p[label] }));

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-[1px] z-40 lg:hidden"
          onClick={onClose}
        />
      )}
      <aside
        className={`fixed left-0 top-0 h-screen w-[232px] bg-gradient-to-b from-[#0F1A2E] via-[#0D1628] to-[#0A1120] text-white flex flex-col z-50 border-r border-white/[0.06] select-none transition-transform duration-200 ease-out ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Brand Header */}
        <div className="px-4 py-4 border-b border-white/[0.08] flex items-center justify-between">
          <div>
            <div className="font-bold text-sm tracking-tight leading-tight text-white">
              X-BOM PLATFORM
            </div>
            <div className="text-[10px] text-slate-400 leading-tight mt-0.5">
              Extended Bill of Materials
            </div>
          </div>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="lg:hidden p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
              aria-label="Close navigation"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

      {/* Navigation */}
      <nav className="flex-1 py-3 overflow-y-auto space-y-2">
        {navGroups.map((group) => (
          <div key={group.label} className="px-2">
            {group.label && (
              <div
                className={`flex items-center justify-between px-3 py-1.5 text-[10px] font-semibold uppercase tracking-widest text-slate-500 ${group.collapsible ? 'cursor-pointer hover:text-slate-300 transition-colors' : ''
                  }`}
                onClick={() => group.collapsible && toggle(group.label)}
              >
                <span>{group.label}</span>
                {group.collapsible &&
                  (collapsed[group.label] ? (
                    <ChevronRight className="w-3 h-3" />
                  ) : (
                    <ChevronDown className="w-3 h-3" />
                  ))}
              </div>
            )}
            {!collapsed[group.label] && (
              <div className="space-y-0.5 mt-0.5">
                {group.items.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === '/'}
                    onClick={() => onClose?.()}
                    className={({ isActive }) =>
                      `group flex items-center gap-2.5 px-3 py-2 rounded-xl transition-all duration-150 text-[13px] ${isActive
                        ? 'bg-gradient-to-r from-blue-600/25 to-blue-500/10 text-white font-medium shadow-sm ring-1 ring-blue-400/25'
                        : 'text-slate-300/90 hover:bg-white/[0.06] hover:text-white'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <item.icon
                          className={`w-4 h-4 flex-shrink-0 transition-colors ${isActive ? 'text-green-400' : 'text-slate-400 group-hover:text-slate-200'
                            }`}
                        />
                        <span className="truncate">{item.label}</span>
                      </>
                    )}
                  </NavLink>
                ))}
              </div>
            )}
          </div>
        ))}
      </nav>


    </aside>
    </>
  );
}
