import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { useApp } from '../contexts/AppContext';
import {
  Box, Shield, KeyRound, Award, Link2, TrendingUp, TrendingDown,
  ChevronDown, Plus, Search, Download, MoreHorizontal, X, ArrowRight
} from 'lucide-react';
import {
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer
} from 'recharts';

const COLORS_PIE = ['#2563EB', '#0284C7', '#38BDF8', '#F59E0B', '#94A3B8'];
const COLORS_BAR: Record<string, string> = {
  Critical: '#EF4444', High: '#F97316', Medium: '#EAB308', Low: '#22C55E',
};

function StatCard({ icon: Icon, iconBg, value, label, change, badge }: any) {
  const isUp = change?.startsWith('+');
  return (
    <div className="xbom-card xbom-card-hover p-4.5 flex items-start gap-3.5">
      <div className={`w-11 h-11 rounded-xl flex items-center justify-center shadow-sm flex-shrink-0 ${iconBg}`}>
        <Icon className="w-5 h-5 text-white" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline gap-2 flex-wrap">
          <span className="text-2xl font-bold text-slate-900 tabular-nums tracking-tight">
            {value?.toLocaleString()}
          </span>
          {change && (
            <span
              className={`text-[11px] font-semibold inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full ${
                isUp ? 'bg-red-50 text-red-600' : 'bg-emerald-50 text-emerald-600'
              }`}
            >
              {isUp ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
              {change}
            </span>
          )}
          {badge && (
            <span className="text-[10px] bg-amber-50 text-amber-700 border border-amber-200/70 px-2 py-0.5 rounded-full font-semibold">
              {badge}
            </span>
          )}
        </div>
        <div className="text-xs font-medium text-slate-500 mt-1">{label}</div>
      </div>
    </div>
  );
}

function VulnBadges({ vulns }: { vulns: any }) {
  if (!vulns || vulns.total === 0) return <span className="text-slate-400 text-xs">—</span>;
  return (
    <div className="flex gap-1">
      {vulns.critical > 0 && <span className="bg-red-100 text-red-700 text-[10px] font-bold px-1.5 py-0.5 rounded-md">C:{vulns.critical}</span>}
      {vulns.high > 0 && <span className="bg-orange-100 text-orange-700 text-[10px] font-bold px-1.5 py-0.5 rounded-md">H:{vulns.high}</span>}
      {vulns.medium > 0 && <span className="bg-yellow-100 text-yellow-700 text-[10px] font-bold px-1.5 py-0.5 rounded-md">M:{vulns.medium}</span>}
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const colors: Record<string, string> = {
    Supported: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/70',
    Active: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/70',
    'EOL in 2027': 'bg-amber-50 text-amber-700 ring-1 ring-amber-200/70',
    Deprecated: 'bg-red-50 text-red-700 ring-1 ring-red-200/70',
  };
  return (
    <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${colors[status] || 'bg-slate-100 text-slate-600'}`}>
      {status}
    </span>
  );
}

function TypeBadge({ type }: { type: string }) {
  const colors: Record<string, string> = {
    Library: 'bg-blue-50 text-blue-700 ring-1 ring-blue-200/70',
    Framework: 'bg-purple-50 text-purple-700 ring-1 ring-purple-200/70',
    Application: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/70',
    Runtime: 'bg-cyan-50 text-cyan-700 ring-1 ring-cyan-200/70',
    Module: 'bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200/70',
  };
  return (
    <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-md ${colors[type] || 'bg-slate-100 text-slate-600'}`}>
      {type}
    </span>
  );
}

export default function Dashboard() {
  const { selectedProjectId, globalSearch } = useApp();
  const navigate = useNavigate();

  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('components');
  const [timeframe, setTimeframe] = useState('Last 30 Days');
  const [timeOpen, setTimeOpen] = useState(false);

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('All Types');
  const [riskFilter, setRiskFilter] = useState('All Levels');
  const [licenseFilter, setLicenseFilter] = useState('All Licenses');
  const [statusFilter, setStatusFilter] = useState('All');

  const [vulns, setVulns] = useState<any[]>([]);
  const [cryptoAssets, setCryptoAssets] = useState<any[]>([]);
  const [certs, setCerts] = useState<any[]>([]);
  const [rels, setRels] = useState<any[]>([]);
  const [selectedRow, setSelectedRow] = useState<any>(null);

  useEffect(() => {
    if (globalSearch) setSearch(globalSearch);
  }, [globalSearch]);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      api.dashboard(selectedProjectId),
      api.sbomVulnerabilities(selectedProjectId),
      api.cbomAssets(selectedProjectId),
      api.cbomCertificates(selectedProjectId),
      api.xbomRelationships(selectedProjectId),
    ])
      .then(([dash, v, ca, c, r]) => {
        setData(dash);
        setVulns(v);
        setCryptoAssets(ca?.items || []);
        setCerts(c);
        setRels(r);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [selectedProjectId]);

  const filteredComponents = useMemo(() => {
    const list = data?.table_components || [];
    return list.filter((comp: any) => {
      if (search) {
        const q = search.toLowerCase();
        const hit =
          comp.name?.toLowerCase().includes(q) ||
          comp.version?.toLowerCase().includes(q) ||
          comp.purl?.toLowerCase().includes(q);
        if (!hit) return false;
      }
      if (typeFilter !== 'All Types' && comp.type !== typeFilter) return false;
      if (licenseFilter !== 'All Licenses' && comp.license !== licenseFilter) return false;
      if (statusFilter !== 'All' && !comp.status?.toLowerCase().includes(statusFilter.toLowerCase())) return false;
      if (riskFilter !== 'All Levels') {
        const score = comp.risk_score || 0;
        if (riskFilter === 'Critical' && score < 80) return false;
        if (riskFilter === 'High' && (score < 70 || score >= 80)) return false;
        if (riskFilter === 'Medium' && (score < 40 || score >= 70)) return false;
        if (riskFilter === 'Low' && score >= 40) return false;
      }
      return true;
    });
  }, [data, search, typeFilter, riskFilter, licenseFilter, statusFilter]);

  const handleExportCsv = () => {
    let rows: any[] = [];
    if (activeTab === 'components') rows = filteredComponents;
    else if (activeTab === 'vulnerabilities') rows = vulns;
    else if (activeTab === 'crypto') rows = cryptoAssets;
    else if (activeTab === 'certificates') rows = certs;
    else rows = rels;

    if (!rows.length) return;
    const headers = Object.keys(rows[0]);
    const csv = [
      headers.join(','),
      ...rows.map((r) =>
        headers.map((h) => JSON.stringify(typeof r[h] === 'object' ? JSON.stringify(r[h]) : r[h] ?? '')).join(',')
      ),
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `xbom-${selectedProjectId}-${activeTab}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-10 w-64 bg-slate-200 rounded-xl" />
        <div className="grid grid-cols-5 gap-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-24 bg-white rounded-2xl border border-slate-200/80" />
          ))}
        </div>
        <div className="grid grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-56 bg-white rounded-2xl border border-slate-200/80" />
          ))}
        </div>
      </div>
    );
  }

  if (!data) {
    return <div className="text-center text-slate-500 py-16">Failed to load dashboard data.</div>;
  }

  const s = data.summary;
  const charts = data.charts;

  const tabs = [
    { key: 'components', label: 'Components', count: data.tab_counts?.components },
    { key: 'vulnerabilities', label: 'Vulnerabilities', count: data.tab_counts?.vulnerabilities },
    { key: 'crypto', label: 'Crypto Assets', count: data.tab_counts?.crypto_assets },
    { key: 'certificates', label: 'Certificates', count: data.tab_counts?.certificates },
    { key: 'relationships', label: 'Relationships', count: data.tab_counts?.relationships },
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">X-BOM Dashboard</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Unified visibility of software and cryptographic assets, risks, and post-quantum readiness.
          </p>
        </div>
        <div className="flex items-center gap-3 relative">
          <div className="relative">
            <button
              type="button"
              onClick={() => setTimeOpen((o) => !o)}
              className="flex items-center gap-2 bg-white border border-slate-200/90 rounded-xl px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 shadow-xs transition-colors"
            >
              {timeframe} <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </button>
            {timeOpen && (
              <div className="animate-fade-in absolute right-0 top-11 w-44 bg-white border border-slate-200 rounded-xl shadow-xl py-1 z-30">
                {['Last 7 Days', 'Last 30 Days', 'Last 90 Days', 'All Time'].map((tf) => (
                  <button
                    key={tf}
                    type="button"
                    onClick={() => {
                      setTimeframe(tf);
                      setTimeOpen(false);
                    }}
                    className={`w-full text-left px-3.5 py-2 text-sm hover:bg-blue-50/70 transition-colors ${
                      timeframe === tf ? 'text-blue-600 font-semibold' : 'text-slate-700'
                    }`}
                  >
                    {tf}
                  </button>
                ))}
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={() => navigate('/scans/generate')}
            className="flex items-center gap-2 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white rounded-xl px-4 py-2 text-sm font-semibold shadow-sm shadow-green-600/20 transition-all active:scale-[0.99]"
          >
            <Plus className="w-4 h-4" /> Generate X-BOM
          </button>
        </div>
      </div>

      {/* KPI Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard icon={Box} iconBg="bg-gradient-to-br from-blue-500 to-blue-700" value={s.software_components.value} label="Software Components" change={s.software_components.change} />
        <StatCard icon={Shield} iconBg="bg-gradient-to-br from-amber-500 to-orange-600" value={s.vulnerabilities.value} label="Vulnerabilities" change={s.vulnerabilities.change} />
        <StatCard icon={KeyRound} iconBg="bg-gradient-to-br from-green-500 to-emerald-600" value={s.crypto_assets.value} label="Cryptographic Assets" change={s.crypto_assets.change} />
        <StatCard icon={Award} iconBg="bg-gradient-to-br from-indigo-500 to-indigo-700" value={s.expiring_certificates.value} label="Expiring Certificates" badge={s.expiring_certificates.badge} />
        <StatCard icon={Link2} iconBg="bg-gradient-to-br from-teal-500 to-cyan-600" value={s.verified_relationships.value} label="Verified Relationships" change={s.verified_relationships.change} />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Component by Type (Donut) */}
        <div className="xbom-card xbom-card-hover p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-slate-800">Component by Type</h3>
            <span className="text-[11px] text-slate-400">Distribution</span>
          </div>
          <div className="flex items-center">
            <ResponsiveContainer width="50%" height={168}>
              <PieChart>
                <Pie data={charts.component_by_type} dataKey="count" nameKey="name" innerRadius={46} outerRadius={70} paddingAngle={3}>
                  {charts.component_by_type.map((_: any, i: number) => (
                    <Cell key={i} fill={COLORS_PIE[i % COLORS_PIE.length]} stroke="none" />
                  ))}
                </Pie>
                <text x="50%" y="47%" textAnchor="middle" className="fill-slate-900 text-lg font-bold">
                  {s.software_components.value.toLocaleString()}
                </text>
                <text x="50%" y="59%" textAnchor="middle" className="fill-slate-400 text-[10px]">
                  Components
                </text>
              </PieChart>
            </ResponsiveContainer>
            <div className="flex-1 text-xs space-y-2">
              {charts.component_by_type.map((ct: any, i: number) => (
                <div key={ct.name} className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: COLORS_PIE[i] }}></div>
                  <span className="text-slate-600 truncate">{ct.name}</span>
                  <span className="ml-auto font-semibold text-slate-800 tabular-nums">{ct.percentage}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Risk Distribution (Bar) */}
        <div className="xbom-card xbom-card-hover p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-slate-800">Risk Distribution</h3>
            <span className="text-[11px] text-slate-400">Severity Breakdown</span>
          </div>
          <ResponsiveContainer width="100%" height={168}>
            <BarChart data={charts.risk_distribution} barSize={38}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis dataKey="level" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <Tooltip
                cursor={{ fill: 'rgba(15,26,46,0.04)' }}
                contentStyle={{ backgroundColor: '#0F1A2E', border: 'none', borderRadius: '10px', color: '#fff', fontSize: '12px' }}
              />
              <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                {charts.risk_distribution.map((entry: any, i: number) => (
                  <Cell key={i} fill={COLORS_BAR[entry.level] || '#94A3B8'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* BOM Hierarchy Card */}
        <div className="xbom-card xbom-card-hover p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-slate-800">X-BOM Hierarchy</h3>
            <Link to="/xbom/graph" className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700">
              View Graph <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="flex flex-col items-center gap-1.5 text-center my-auto">
            <div className="bg-blue-50 border border-blue-200/80 rounded-xl px-4 py-2 text-xs font-semibold text-blue-800 shadow-2xs">
              {charts.hierarchy?.application || 'Payment Gateway'}
            </div>
            <div className="h-3 w-px bg-slate-300" />
            <div className="flex gap-3 w-full">
              <div className="flex-1 bg-gradient-to-br from-blue-600 to-blue-700 text-white rounded-xl px-3 py-2.5 text-xs shadow-sm">
                <div className="font-semibold">SBOM (Software)</div>
                <div className="text-blue-100 mt-0.5 tabular-nums">{charts.hierarchy?.sbom_count?.toLocaleString()} Components</div>
              </div>
              <div className="flex-1 bg-gradient-to-br from-green-600 to-emerald-600 text-white rounded-xl px-3 py-2.5 text-xs shadow-sm">
                <div className="font-semibold">CBOM (Crypto)</div>
                <div className="text-green-100 mt-0.5 tabular-nums">{charts.hierarchy?.cbom_count} Crypto Assets</div>
              </div>
            </div>
            <div className="h-3 w-px bg-slate-300" />
            <div className="bg-[#0F1A2E] text-white rounded-xl px-4 py-2 text-xs w-full shadow-sm">
              <div className="font-semibold">X-BOM Unified Correlation</div>
              <div className="text-slate-300 mt-0.5 tabular-nums">{charts.hierarchy?.xbom_verified_count} Verified Relationships</div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs & Data Table */}
      <div className="xbom-card overflow-hidden">
        <div className="flex flex-wrap border-b border-slate-200/80 px-2 pt-1 bg-slate-50/40">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-all ${
                activeTab === tab.key
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`text-[11px] px-2 py-0.5 rounded-full tabular-nums ${
                  activeTab === tab.key ? 'bg-blue-50 text-blue-700 font-semibold' : 'bg-slate-200/70 text-slate-600'
                }`}
              >
                {tab.count?.toLocaleString()}
              </span>
            </button>
          ))}
        </div>

        {/* Filter Bar */}
        <div className="flex flex-wrap items-center gap-3 px-4 py-3 border-b border-slate-100 bg-white">
          <div className="relative flex-1 min-w-[220px] max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search component (name, version, purl...)"
              className="pl-10 pr-4 py-1.5 w-full border border-slate-200 rounded-xl text-sm bg-slate-50/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 transition-all"
            />
          </div>
          {activeTab === 'components' && (
            <>
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="border border-slate-200 rounded-xl px-3 py-1.5 text-sm bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              >
                <option>All Types</option>
                <option>Library</option>
                <option>Framework</option>
                <option>Application</option>
                <option>Runtime</option>
              </select>
              <select
                value={riskFilter}
                onChange={(e) => setRiskFilter(e.target.value)}
                className="border border-slate-200 rounded-xl px-3 py-1.5 text-sm bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              >
                <option>All Levels</option>
                <option>Critical</option>
                <option>High</option>
                <option>Medium</option>
                <option>Low</option>
              </select>
              <select
                value={licenseFilter}
                onChange={(e) => setLicenseFilter(e.target.value)}
                className="border border-slate-200 rounded-xl px-3 py-1.5 text-sm bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              >
                <option>All Licenses</option>
                <option>MIT</option>
                <option>Apache-2.0</option>
                <option>BSD-3-Clause</option>
                <option>PSF-2.0</option>
              </select>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="border border-slate-200 rounded-xl px-3 py-1.5 text-sm bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              >
                <option>All</option>
                <option>Supported</option>
                <option>EOL</option>
              </select>
            </>
          )}
          <button
            type="button"
            onClick={handleExportCsv}
            className="flex items-center gap-1.5 ml-auto bg-white border border-slate-200 rounded-xl px-3.5 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
          >
            <Download className="w-4 h-4 text-slate-500" /> Export CSV
          </button>
        </div>

        {/* Table Content */}
        <div className="overflow-x-auto">
          {activeTab === 'components' && (
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50/80 text-left text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                  <th className="px-4 py-3 w-8"><input type="checkbox" className="rounded border-slate-300" /></th>
                  <th className="px-4 py-3">Component</th>
                  <th className="px-4 py-3">Version</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">License</th>
                  <th className="px-4 py-3">Vulnerabilities</th>
                  <th className="px-4 py-3">Risk Score</th>
                  <th className="px-4 py-3">Linked Crypto</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 w-10"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredComponents.map((comp: any) => (
                  <tr key={comp.sbom_id} className="hover:bg-blue-50/40 transition-colors">
                    <td className="px-4 py-3.5"><input type="checkbox" className="rounded border-slate-300" /></td>
                    <td className="px-4 py-3.5">
                      <div className="font-semibold text-slate-900">{comp.name}</div>
                      <div className="text-[11px] text-slate-400 font-mono truncate max-w-[220px]">{comp.purl}</div>
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs text-slate-700">{comp.version}</td>
                    <td className="px-4 py-3.5"><TypeBadge type={comp.type} /></td>
                    <td className="px-4 py-3.5 text-xs text-slate-600">{comp.license}</td>
                    <td className="px-4 py-3.5"><VulnBadges vulns={comp.vulnerabilities} /></td>
                    <td className="px-4 py-3.5 tabular-nums">
                      <span className={`font-bold text-sm ${
                        comp.risk_score >= 70 ? 'text-red-600' : comp.risk_score >= 40 ? 'text-amber-600' : 'text-emerald-600'
                      }`}>
                        {comp.risk_score}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <button
                        type="button"
                        onClick={() => navigate('/xbom/relationships')}
                        className="text-blue-600 font-medium inline-flex items-center gap-1 hover:underline tabular-nums"
                      >
                        <Link2 className="w-3.5 h-3.5" /> {comp.linked_crypto_assets}
                      </button>
                    </td>
                    <td className="px-4 py-3.5"><StatusBadge status={comp.status} /></td>
                    <td className="px-4 py-3.5">
                      <button
                        type="button"
                        onClick={() => setSelectedRow(comp)}
                        className="text-slate-400 hover:text-slate-700 p-1.5 rounded-lg hover:bg-slate-100 transition-colors"
                        title="Component Details"
                      >
                        <MoreHorizontal className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {activeTab === 'vulnerabilities' && (
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50/80 text-left text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                  <th className="px-4 py-3">Finding ID</th><th className="px-4 py-3">Component</th><th className="px-4 py-3">Advisory</th><th className="px-4 py-3">CVSS</th><th className="px-4 py-3">Risk</th><th className="px-4 py-3">Priority</th><th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {vulns.map((v: any) => (
                  <tr key={v.finding_id} className="hover:bg-blue-50/40 transition-colors">
                    <td className="px-4 py-3.5 font-mono text-xs text-blue-600">{v.finding_id}</td>
                    <td className="px-4 py-3.5 font-medium">{v.component_name} @ {v.component_version}</td>
                    <td className="px-4 py-3.5 font-mono text-xs text-red-600">{v.advisory_id}</td>
                    <td className="px-4 py-3.5 font-bold tabular-nums">{v.cvss_base}</td>
                    <td className="px-4 py-3.5 font-bold tabular-nums">{v.risk_score}</td>
                    <td className="px-4 py-3.5">{v.priority}</td>
                    <td className="px-4 py-3.5">{v.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {activeTab === 'crypto' && (
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50/80 text-left text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                  <th className="px-4 py-3">CBOM ID</th><th className="px-4 py-3">Asset</th><th className="px-4 py-3">Algorithm</th><th className="px-4 py-3">Type</th><th className="px-4 py-3">QV</th><th className="px-4 py-3">HNDL</th><th className="px-4 py-3">Priority</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {cryptoAssets.map((ca: any) => (
                  <tr key={ca.cbom_id} className="hover:bg-blue-50/40 transition-colors">
                    <td className="px-4 py-3.5 font-mono text-xs text-blue-600">{ca.cbom_id}</td>
                    <td className="px-4 py-3.5 font-medium">{ca.asset_name}</td>
                    <td className="px-4 py-3.5 font-semibold">{ca.algorithm}</td>
                    <td className="px-4 py-3.5 text-xs">{ca.crypto_asset_type}</td>
                    <td className="px-4 py-3.5 text-xs">{ca.quantum_vulnerable}</td>
                    <td className="px-4 py-3.5 text-xs">{ca.hndl_exposure}</td>
                    <td className="px-4 py-3.5 text-xs font-semibold tabular-nums">{ca.migration_priority} ({ca.priority_score})</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {activeTab === 'certificates' && (
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50/80 text-left text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                  <th className="px-4 py-3">Subject</th><th className="px-4 py-3">Issuer</th><th className="px-4 py-3">Algorithm</th><th className="px-4 py-3">Days Left</th><th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {certs.map((c: any) => (
                  <tr key={c.id} className="hover:bg-blue-50/40 transition-colors">
                    <td className="px-4 py-3.5 font-medium">{c.subject}</td>
                    <td className="px-4 py-3.5 text-xs">{c.issuer}</td>
                    <td className="px-4 py-3.5 text-xs">{c.public_key_algorithm}</td>
                    <td className="px-4 py-3.5 font-bold text-amber-600 tabular-nums">{c.days_remaining}d</td>
                    <td className="px-4 py-3.5 text-xs">{c.renewal_status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {activeTab === 'relationships' && (
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50/80 text-left text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                  <th className="px-4 py-3">ID</th><th className="px-4 py-3">Source</th><th className="px-4 py-3">Target</th><th className="px-4 py-3">Type</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Evidence</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rels.map((r: any) => (
                  <tr key={r.relationship_id} className="hover:bg-blue-50/40 transition-colors">
                    <td className="px-4 py-3.5 font-mono text-xs text-blue-600">{r.relationship_id}</td>
                    <td className="px-4 py-3.5 font-medium">{r.source_id}</td>
                    <td className="px-4 py-3.5 font-medium">{r.target_id}</td>
                    <td className="px-4 py-3.5 text-xs">{r.relationship_type}</td>
                    <td className="px-4 py-3.5 text-xs font-semibold">{r.status}</td>
                    <td className="px-4 py-3.5 text-xs text-slate-500">{r.evidence}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Component Detail Modal */}
      {selectedRow && createPortal(
        <div className="fixed inset-0 bg-slate-900/45 backdrop-blur-xs flex items-center justify-center z-[60] p-4">
          <div className="animate-modal-pop bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-lg w-full p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3.5 mb-4">
              <div>
                <h3 className="text-lg font-bold text-slate-900">{selectedRow.name} @ {selectedRow.version}</h3>
                <p className="text-xs text-slate-500 font-mono mt-0.5">{selectedRow.purl}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedRow(null)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm mb-6 bg-slate-50/70 rounded-xl p-4 border border-slate-100">
              <div><span className="text-slate-400 text-[11px] uppercase font-semibold block">SBOM ID</span><span className="font-mono text-slate-800">{selectedRow.sbom_id}</span></div>
              <div><span className="text-slate-400 text-[11px] uppercase font-semibold block">Component Type</span><span className="text-slate-800">{selectedRow.type}</span></div>
              <div><span className="text-slate-400 text-[11px] uppercase font-semibold block">License</span><span className="text-slate-800">{selectedRow.license}</span></div>
              <div><span className="text-slate-400 text-[11px] uppercase font-semibold block">Risk Score</span><span className="font-bold text-slate-900 tabular-nums">{selectedRow.risk_score}</span></div>
              <div><span className="text-slate-400 text-[11px] uppercase font-semibold block">Lifecycle</span><span className="text-slate-800">{selectedRow.status}</span></div>
              <div><span className="text-slate-400 text-[11px] uppercase font-semibold block">Linked Crypto</span><span className="text-slate-800 tabular-nums">{selectedRow.linked_crypto_assets}</span></div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setSelectedRow(null);
                  navigate('/sbom/vulnerabilities');
                }}
                className="px-4 py-2 text-sm font-medium border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors"
              >
                View Vulnerabilities
              </button>
              <button
                type="button"
                onClick={() => setSelectedRow(null)}
                className="px-4 py-2 text-sm font-semibold bg-[#0F1A2E] text-white rounded-xl hover:bg-[#172542] transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
