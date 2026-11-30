import { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { Lock, ShieldAlert, ShieldCheck, AlertTriangle, KeyRound } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

export default function PqcReadiness() {
  const [pqc, setPqc] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.cbomPqc().then(setPqc).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-48">
        <div className="animate-spin rounded-full h-7 w-7 border-b-2 border-blue-600" />
      </div>
    );
  }
  if (!pqc) return null;

  const total = pqc.total_cryptographic_assets || 0;
  const qvCount = pqc.quantum_vulnerable_count || 0;
  const qrCount = pqc.quantum_resistant_count || 0;
  const highCount = pqc.high_priority_migrations || 0;
  const medCount = Math.max(0, total - highCount - qrCount);

  const pieData = [
    { name: 'Quantum Vulnerable', value: qvCount, color: '#EF4444' },
    { name: 'Quantum Resistant', value: qrCount, color: '#10B981' },
  ];

  const priorityRows = [
    { label: 'High Priority', count: highCount, bar: 'bg-red-500', dot: 'bg-red-500', text: 'text-red-700' },
    { label: 'Medium Priority', count: medCount, bar: 'bg-amber-500', dot: 'bg-amber-500', text: 'text-amber-700' },
    { label: 'Low / Quantum-Resistant', count: qrCount, bar: 'bg-emerald-500', dot: 'bg-emerald-500', text: 'text-emerald-700' },
  ];

  const pct = (n: number) => (total > 0 ? Math.round((n / total) * 100) : 0);

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <div className="flex items-center gap-2">
            <Lock className="w-5 h-5 text-blue-600" />
            <h1 className="text-xl font-bold text-slate-900">Post-Quantum Cryptography Readiness</h1>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Assess quantum vulnerability, HNDL exposure, and migration priority across cryptographic assets.
          </p>
        </div>
        <span className="text-[11px] font-semibold bg-slate-100 text-slate-600 border border-slate-200 px-2.5 py-1 rounded-full">
          NIST IR 8547 &bull; FIPS 203 / 204 / 205
        </span>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 mb-4">
        <div className="xbom-card xbom-card-hover p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Total Crypto Assets</span>
            <div className="w-7 h-7 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center">
              <KeyRound className="w-3.5 h-3.5 text-blue-600" />
            </div>
          </div>
          <div className="text-2xl font-bold text-slate-900">{total}</div>
          <div className="text-[11px] text-slate-400 mt-1">Across active inventory</div>
        </div>

        <div className="xbom-card xbom-card-hover p-4 border-red-200/70 bg-gradient-to-br from-white to-red-50/40">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-red-600">Quantum Vulnerable</span>
            <div className="w-7 h-7 rounded-lg bg-red-50 border border-red-100 flex items-center justify-center">
              <ShieldAlert className="w-3.5 h-3.5 text-red-600" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-red-600">{qvCount}</span>
            <span className="text-[11px] font-semibold text-red-500">{pct(qvCount)}%</span>
          </div>
          <div className="text-[11px] text-red-500/80 mt-1">Shor-susceptible algorithms</div>
        </div>

        <div className="xbom-card xbom-card-hover p-4 border-amber-200/70 bg-gradient-to-br from-white to-amber-50/40">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-amber-700">HNDL Exposure</span>
            <div className="w-7 h-7 rounded-lg bg-amber-50 border border-amber-100 flex items-center justify-center">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-amber-600">{pqc.hndl_exposure_count}</span>
            <span className="text-[11px] font-semibold text-amber-600">{pct(pqc.hndl_exposure_count)}%</span>
          </div>
          <div className="text-[11px] text-amber-600/80 mt-1">Harvest Now, Decrypt Later</div>
        </div>

        <div className="xbom-card xbom-card-hover p-4 border-emerald-200/70 bg-gradient-to-br from-white to-emerald-50/40">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700">PQC Readiness</span>
            <div className="w-7 h-7 rounded-lg bg-emerald-50 border border-emerald-100 flex items-center justify-center">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            </div>
          </div>
          <div className="text-2xl font-bold text-emerald-600">{pqc.pqc_score}%</div>
          <div className="w-full h-1.5 bg-emerald-100 rounded-full mt-2 overflow-hidden">
            <div
              className="h-full bg-emerald-500 rounded-full transition-all duration-500"
              style={{ width: `${Math.min(100, pqc.pqc_score || 0)}%` }}
            />
          </div>
        </div>
      </div>

      {/* 2 Chart / Breakdown Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
        <div className="xbom-card p-4">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-semibold text-slate-900">Quantum Vulnerability Distribution</h3>
            <span className="text-[11px] text-slate-400">{total} total</span>
          </div>
          <div className="flex items-center gap-4">
            <div className="relative w-44 h-44 flex-shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={52}
                    outerRadius={74}
                    paddingAngle={3}
                    strokeWidth={0}
                  >
                    {pieData.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      fontSize: '11px',
                      borderRadius: '10px',
                      border: '1px solid #e2e8f0',
                      boxShadow: '0 4px 12px rgba(15,26,46,0.08)',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-xl font-bold text-slate-900 leading-none">{pqc.pqc_score}%</span>
                <span className="text-[10px] font-medium text-slate-400 mt-1">PQC Ready</span>
              </div>
            </div>

            <div className="flex-1 space-y-2.5">
              {pieData.map((d) => (
                <div key={d.name} className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50/80 border border-slate-100">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: d.color }} />
                    <span className="text-xs font-medium text-slate-700">{d.name}</span>
                  </div>
                  <div className="text-xs font-bold text-slate-900">
                    {d.value} <span className="text-[10px] font-normal text-slate-400">({pct(d.value)}%)</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="xbom-card p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-slate-900">Migration Priority Breakdown</h3>
              <span className="text-[11px] text-slate-400">By risk score</span>
            </div>
            <div className="space-y-3.5">
              {priorityRows.map((row) => (
                <div key={row.label}>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <div className="flex items-center gap-2">
                      <span className={`w-2.5 h-2.5 rounded-full ${row.dot}`} />
                      <span className="font-medium text-slate-700">{row.label}</span>
                    </div>
                    <span className={`font-bold ${row.text}`}>
                      {row.count} <span className="text-[10px] font-normal text-slate-400">({pct(row.count)}%)</span>
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${row.bar}`}
                      style={{ width: `${pct(row.count)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
            <span>Target: Deprecate classical asymmetric by 2030</span>
            <span className="font-semibold text-blue-600">{highCount} urgent</span>
          </div>
        </div>
      </div>

      {/* Aligned Compact Table */}
      <div className="xbom-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-slate-50/90 border-b border-slate-200/80 text-left text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                <th className="px-3 py-2.5 whitespace-nowrap">CBOM ID</th>
                <th className="px-3 py-2.5 whitespace-nowrap">Algorithm</th>
                <th className="px-2.5 py-2.5 text-center whitespace-nowrap">QV?</th>
                <th className="px-2.5 py-2.5 text-center whitespace-nowrap">HNDL</th>
                <th className="px-3 py-2.5 whitespace-nowrap">Score</th>
                <th className="px-3 py-2.5 whitespace-nowrap">Priority</th>
                <th className="px-3 py-2.5 whitespace-nowrap">Replacement</th>
                <th className="px-3 py-2.5 whitespace-nowrap">Migration</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {pqc.assets?.map((a: any) => (
                <tr key={a.cbom_id} className="hover:bg-blue-50/35 transition-colors">
                  <td className="px-3 py-2 font-mono text-[11px] font-medium text-blue-600 whitespace-nowrap">
                    {a.cbom_id}
                  </td>
                  <td className="px-3 py-2 font-semibold text-slate-900 whitespace-nowrap">
                    {a.algorithm}
                  </td>
                  <td className="px-2.5 py-2 text-center whitespace-nowrap">
                    {a.quantum_vulnerable === 'Yes' ? (
                      <span title="Quantum Vulnerable" className="inline-flex items-center justify-center">
                        <ShieldAlert className="w-4 h-4 text-red-500" />
                      </span>
                    ) : (
                      <span title="Quantum Resistant" className="inline-flex items-center justify-center">
                        <ShieldCheck className="w-4 h-4 text-emerald-500" />
                      </span>
                    )}
                  </td>
                  <td className="px-2.5 py-2 text-center whitespace-nowrap">
                    {a.hndl_exposure === 'Yes' ? (
                      <span className="bg-red-50 text-red-700 border border-red-200 text-[10px] font-bold px-1.5 py-0.5 rounded">
                        HNDL
                      </span>
                    ) : (
                      <span className="text-slate-400 text-[11px]">No</span>
                    )}
                  </td>
                  <td className="px-3 py-2 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900 w-5">{a.priority_score}</span>
                      <div className="w-12 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            a.priority_score >= 70 ? 'bg-red-500' : a.priority_score >= 40 ? 'bg-amber-500' : 'bg-emerald-500'
                          }`}
                          style={{ width: `${Math.min(100, a.priority_score || 0)}%` }}
                        />
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-2 whitespace-nowrap">
                    <span
                      className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                        a.suggested_priority === 'High'
                          ? 'bg-red-50 text-red-700 border border-red-200'
                          : a.suggested_priority === 'Medium'
                          ? 'bg-amber-50 text-amber-700 border border-amber-200'
                          : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      }`}
                    >
                      {a.suggested_priority}
                    </span>
                  </td>
                  <td className="px-3 py-2 text-slate-600 whitespace-nowrap max-w-[210px] truncate" title={a.recommended_replacement}>
                    {a.recommended_replacement}
                  </td>
                  <td className="px-3 py-2 whitespace-nowrap">
                    <span
                      className={`text-[11px] font-medium px-2 py-0.5 rounded border ${
                        a.migration_status === 'Completed'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : a.migration_status === 'In Progress'
                          ? 'bg-amber-50 text-amber-700 border-amber-200'
                          : 'bg-blue-50 text-blue-700 border-blue-200'
                      }`}
                    >
                      {a.migration_status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
