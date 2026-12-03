import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { useApp } from '../contexts/AppContext';
import {
  Play, CheckCircle, XCircle, Loader2, Check, ArrowRight, ArrowLeft,
  Folder, GitBranch, Box, Globe, FileArchive, Shield, Layers, Cpu, Sparkles,
  FolderKanban
} from 'lucide-react';

const STEPS = [
  { id: 1, label: 'Project' },
  { id: 2, label: 'Target' },
  { id: 3, label: 'Mode' },
  { id: 4, label: 'Result' },
];

const TARGET_TYPES = [
  { value: 'Directory', label: 'Directory', icon: Folder, placeholder: 'C:\\path\\to\\project' },
  { value: 'Repository', label: 'Repository', icon: GitBranch, placeholder: 'https://github.com/org/repo' },
  { value: 'Container', label: 'Container', icon: Box, placeholder: 'ghcr.io/org/service:latest' },
  { value: 'TLS Endpoint', label: 'TLS Endpoint', icon: Globe, placeholder: 'api.example.com:443' },
  { value: 'Archive', label: 'Archive', icon: FileArchive, placeholder: 'C:\\builds\\release.tar.gz' },
];

const SCAN_MODES = [
  {
    id: 'sbom',
    title: 'SBOM',
    subtitle: 'Software & CVEs',
    desc: 'Discover packages, dependency trees, licenses, and CVE exposures.',
    icon: Layers,
  },
  {
    id: 'cbom',
    title: 'CBOM',
    subtitle: 'Crypto & PQC',
    desc: 'Inventory algorithms, X.509 certificates, keys, and HNDL risk.',
    icon: Shield,
  },
  {
    id: 'xbom',
    title: 'X-BOM',
    subtitle: 'Unified Correlation',
    desc: 'Full SBOM + CBOM discovery with automated asset correlation.',
    icon: Sparkles,
    recommended: true,
  },
];

export default function GenerateBom() {
  const { projects, selectedProjectId } = useApp();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    project_id: selectedProjectId,
    target_type: 'Container',
    target_locator: '',
    scan_mode: 'xbom',
  });
  const [result, setResult] = useState<any>(null);
  const [liveStatus, setLiveStatus] = useState<any>(null);
  const [scanning, setScanning] = useState(false);

  useEffect(() => {
    setFormData((f) => ({ ...f, project_id: selectedProjectId }));
  }, [selectedProjectId]);

  const selectedProject = projects.find((p) => p.id === formData.project_id);
  const activeTargetMeta =
    TARGET_TYPES.find((t) => t.value === formData.target_type) || TARGET_TYPES[0];

  const launchScan = async () => {
    setScanning(true);
    setLiveStatus(null);
    try {
      const res = await api.launchScan(formData);
      setResult(res);
      setStep(4);

      const scanId = res.scan_id;
      for (let i = 0; i < 20; i++) {
        await new Promise((r) => setTimeout(r, 500));
        const st = await api.scanStatus(scanId);
        setLiveStatus(st);
        if (st.status === 'completed' || st.status === 'failed') break;
      }
    } catch (e: any) {
      setResult({ error: e.message });
      setStep(4);
    } finally {
      setScanning(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-5xl animate-fade-in py-0 sm:py-1">
      {/* Page Header */}
      <div className="mx-auto mb-3 max-w-2xl text-center">
        <div className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-blue-100 bg-blue-50 text-blue-600">
            <Cpu className="h-4 w-4" />
          </div>
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-blue-600">
            BOM Discovery
          </p>
          <span aria-hidden="true" className="h-4 w-px bg-slate-300" />
          <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
            Generate BOM
          </h1>
        </div>
        <p className="mx-auto mt-1.5 max-w-xl text-xs leading-5 text-slate-500 sm:text-sm">
          Launch SBOM, CBOM, or combined X-BOM discovery scans against authorized targets.
        </p>
      </div>

      {/* Professional Wizard Card */}
      <div className="xbom-card mx-auto w-full max-w-3xl overflow-hidden">
        {/* Stepper Header */}
        <div className="border-b border-slate-200/80 bg-slate-50/80 px-4 py-2 sm:px-8">
          <div className="flex items-center justify-between">
            {STEPS.map((s, idx) => {
              const isDone = step > s.id;
              const isActive = step === s.id;
              return (
                <div key={s.id} className="flex min-w-0 flex-1 items-center last:flex-none">
                  <div className="flex items-center gap-1.5 sm:gap-2">
                    <div
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-bold transition-all sm:h-7 sm:w-7 sm:text-xs ${
                        isDone
                          ? 'bg-emerald-500 text-white shadow-sm shadow-emerald-500/20'
                          : isActive
                          ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/25 ring-4 ring-blue-500/15'
                          : 'bg-white border border-slate-200 text-slate-400'
                      }`}
                    >
                      {isDone ? <Check className="w-3.5 h-3.5" /> : s.id}
                    </div>
                    <span
                      className={`whitespace-nowrap text-[10px] font-semibold sm:text-xs ${
                        isDone
                          ? 'text-emerald-700'
                          : isActive
                          ? 'text-slate-900'
                          : 'text-slate-400'
                      }`}
                    >
                      {s.label}
                    </span>
                  </div>

                  {idx < STEPS.length - 1 && (
                    <div className="mx-1 h-0.5 min-w-2 flex-1 overflow-hidden rounded-full bg-slate-200 sm:mx-3">
                      <div
                        className={`h-full transition-all duration-300 ${
                          step > s.id ? 'w-full bg-emerald-500' : 'w-0 bg-blue-600'
                        }`}
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Card Body */}
        <div className="p-4 sm:p-5">
          {/* Step 1: Project */}
          {step === 1 && (
            <div className="space-y-3 animate-fade-in">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-2">
                  Target Workspace Project
                </label>
                <div className="relative">
                  <FolderKanban className="w-4 h-4 text-blue-600 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <select
                    value={formData.project_id}
                    onChange={(e) => setFormData({ ...formData, project_id: e.target.value })}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50/70 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                  >
                    {projects.length > 0 ? (
                      projects.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.id} — {p.name}
                        </option>
                      ))
                    ) : (
                      <>
                        <option value="PRJ-001">PRJ-001 — Payment Gateway</option>
                        <option value="PRJ-002">PRJ-002 — Cloud Native Microservices</option>
                      </>
                    )}
                  </select>
                </div>
              </div>

              {selectedProject && (
                <div className="flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50/50 p-3 text-xs text-slate-600">
                  <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg border border-blue-100 bg-white text-blue-600 shadow-sm">
                    <FolderKanban className="w-4 h-4 text-blue-600" />
                  </div>
                  <div>
                    <div className="mb-0.5 text-[10px] font-semibold uppercase tracking-wider text-blue-700">
                      Selected project
                    </div>
                    <div className="font-semibold text-slate-900">{selectedProject.name}</div>
                    <div className="mt-1 leading-relaxed text-slate-500">
                      {selectedProject.description || 'Enterprise cybersecurity BOM workspace.'}
                    </div>
                  </div>
                </div>
              )}

              <div className="pt-2 border-t border-slate-100 flex justify-end">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="inline-flex items-center gap-2 bg-[#0F1A2E] hover:bg-[#1a2947] text-white px-5 py-2.5 rounded-xl text-xs font-semibold shadow-sm transition-all"
                >
                  Continue <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* Step 2: Target */}
          {step === 2 && (
            <div className="space-y-3 animate-fade-in">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-2">
                  Target Type
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {TARGET_TYPES.map((t) => {
                    const Icon = t.icon;
                    const active = formData.target_type === t.value;
                    return (
                      <button
                        key={t.value}
                        type="button"
                        onClick={() => setFormData({ ...formData, target_type: t.value })}
                        className={`flex flex-col items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl border text-xs font-medium transition-all ${
                          active
                            ? 'border-blue-600 bg-blue-50/80 text-blue-700 shadow-sm ring-2 ring-blue-500/15'
                            : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:border-slate-300'
                        }`}
                      >
                        <Icon className={`w-4 h-4 ${active ? 'text-blue-600' : 'text-slate-400'}`} />
                        <span className="truncate">{t.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-2">
                  Target Locator
                </label>
                <input
                  value={formData.target_locator}
                  onChange={(e) => setFormData({ ...formData, target_locator: e.target.value })}
                  placeholder={`e.g., ${activeTargetMeta.placeholder}`}
                  className="w-full px-3.5 py-2.5 bg-slate-50/70 border border-slate-200 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                />
                <p className="text-[11px] text-slate-400 mt-1.5">
                  {formData.target_type === 'Repository'
                    ? 'Enter a backend-accessible local checkout or a public GitHub repository URL.'
                    : 'Provide a backend-accessible target path or an authorized TLS host:port.'}
                </p>
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Back
                </button>
                <button
                  type="button"
                  disabled={!formData.target_locator.trim()}
                  onClick={() => setStep(3)}
                  className="inline-flex items-center gap-2 bg-[#0F1A2E] hover:bg-[#1a2947] text-white px-5 py-2.5 rounded-xl text-xs font-semibold shadow-sm transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Continue <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* Step 3: Mode */}
          {step === 3 && (
            <div className="space-y-3 animate-fade-in">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-2">
                  Select Discovery Mode
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {SCAN_MODES.map((m) => {
                    const Icon = m.icon;
                    const active = formData.scan_mode === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setFormData({ ...formData, scan_mode: m.id })}
                        className={`relative text-left p-3.5 rounded-xl border transition-all ${
                          active
                            ? 'border-blue-600 bg-blue-50/70 ring-2 ring-blue-500/15 shadow-sm'
                            : 'border-slate-200 bg-white hover:bg-slate-50 hover:border-slate-300'
                        }`}
                      >
                        {m.recommended && (
                          <span className="absolute top-2.5 right-2.5 text-[9px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-700 px-1.5 py-0.5 rounded-full">
                            Best
                          </span>
                        )}
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center mb-2.5 ${active ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-500'}`}>
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="text-sm font-bold text-slate-900">{m.title}</div>
                        <div className="text-[11px] font-medium text-blue-600 mb-1">{m.subtitle}</div>
                        <div className="text-[11px] text-slate-500 leading-snug">{m.desc}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Scan Summary Strip */}
              <div className="rounded-xl bg-slate-50 border border-slate-200/80 px-3.5 py-2.5 text-xs flex flex-wrap items-center gap-x-4 gap-y-1 text-slate-600">
                <span>
                  <strong className="text-slate-800">Project:</strong> {formData.project_id}
                </span>
                <span>
                  <strong className="text-slate-800">Type:</strong> {formData.target_type}
                </span>
                <span className="truncate max-w-[260px]" title={formData.target_locator}>
                  <strong className="text-slate-800">Target:</strong>{' '}
                  <span className="font-mono text-[11px]">{formData.target_locator}</span>
                </span>
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Back
                </button>
                <button
                  type="button"
                  onClick={launchScan}
                  disabled={scanning || !formData.target_locator}
                  className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded-xl text-xs font-semibold shadow-sm shadow-emerald-600/20 transition-all disabled:opacity-50"
                >
                  {scanning ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Play className="w-3.5 h-3.5" />
                  )}
                  {scanning ? 'Launching Scan...' : 'Launch Scan'}
                </button>
              </div>
            </div>
          )}

          {/* Step 4: Result */}
          {step === 4 && result && (
            <div className="py-2 animate-fade-in">
              {result.error ? (
                <div className="text-center py-6">
                  <div className="w-12 h-12 rounded-full bg-red-50 border border-red-200 flex items-center justify-center mx-auto mb-3">
                    <XCircle className="w-6 h-6 text-red-600" />
                  </div>
                  <div className="text-sm font-semibold text-slate-900">Scan Failed</div>
                  <div className="text-xs text-red-600 mt-1">{result.error}</div>
                </div>
              ) : (
                <div>
                  <div className="text-center mb-5">
                    {liveStatus?.status === 'completed' ? (
                      <div className="w-12 h-12 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center mx-auto mb-2.5">
                        <CheckCircle className="w-6 h-6 text-emerald-600" />
                      </div>
                    ) : liveStatus?.status === 'failed' ? (
                      <div className="w-12 h-12 rounded-full bg-red-50 border border-red-200 flex items-center justify-center mx-auto mb-2.5">
                        <XCircle className="w-6 h-6 text-red-600" />
                      </div>
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-blue-50 border border-blue-200 flex items-center justify-center mx-auto mb-2.5">
                        <Loader2 className="w-6 h-6 text-blue-600 animate-spin" />
                      </div>
                    )}
                    <div className="text-base font-bold text-slate-900">
                      Scan {liveStatus?.status ? liveStatus.status.toUpperCase() : 'LAUNCHED'}
                    </div>
                    <div className="text-xs text-slate-500 mt-1">
                      Scan ID:{' '}
                      <span className="font-mono font-semibold text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
                        {result.scan_id}
                      </span>
                    </div>
                  </div>

                  {liveStatus && (
                    <div className="grid grid-cols-3 gap-3 mb-4 text-center">
                      <div className="rounded-xl border border-blue-200/80 bg-blue-50/70 p-3">
                        <div className="text-xl font-bold text-blue-700">{liveStatus.total_components}</div>
                        <div className="text-[11px] font-medium text-blue-600">Components</div>
                      </div>
                      <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/70 p-3">
                        <div className="text-xl font-bold text-emerald-700">{liveStatus.total_crypto}</div>
                        <div className="text-[11px] font-medium text-emerald-600">Crypto Assets</div>
                      </div>
                      <div className="rounded-xl border border-amber-200/80 bg-amber-50/70 p-3">
                        <div className="text-xl font-bold text-amber-700">{liveStatus.total_vulns}</div>
                        <div className="text-[11px] font-medium text-amber-600">Vulnerabilities</div>
                      </div>
                    </div>
                  )}

                  {liveStatus?.log_output && (
                    <pre className="bg-[#0F1A2E] text-slate-200 text-[11px] font-mono rounded-xl p-3.5 overflow-x-auto mb-5 whitespace-pre-wrap border border-slate-800">
                      {liveStatus.log_output}
                    </pre>
                  )}

                  <div className="pt-4 border-t border-slate-100 flex items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setStep(1);
                        setResult(null);
                        setLiveStatus(null);
                      }}
                      className="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors"
                    >
                      New Scan
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate('/')}
                      className="bg-[#0F1A2E] hover:bg-[#1a2947] text-white px-5 py-2 rounded-xl text-xs font-semibold shadow-sm transition-all"
                    >
                      View Dashboard
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
