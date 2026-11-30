import { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { useApp } from '../../contexts/AppContext';
import { ShieldCheck } from 'lucide-react';

export default function Certificates() {
  const { selectedProjectId } = useApp();
  const [certs, setCerts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api.cbomCertificates(selectedProjectId).then(setCerts).catch(console.error).finally(() => setLoading(false));
  }, [selectedProjectId]);

  const handleRenewalChange = async (certId: number, renewal_status: string) => {
    await api.updateCertificate(certId, { renewal_status });
    setCerts((prev) => prev.map((c) => (c.id === certId ? { ...c, renewal_status } : c)));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-48">
        <div className="animate-spin rounded-full h-7 w-7 border-b-2 border-blue-600" />
      </div>
    );
  }

  const expiring30 = certs.filter((c) => (c.days_remaining || 0) <= 30).length;
  const expiring90 = certs.filter((c) => (c.days_remaining || 0) <= 90 && (c.days_remaining || 0) > 30).length;

  return (
    <div className="animate-fade-in">
      {/* Compact Header + Inline Summary Cards */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-blue-600" />
            <h1 className="text-xl font-bold text-gray-900">Certificate Manager</h1>
          </div>
          <p className="text-xs text-gray-500 mt-0.5">
            Monitor X.509 certificate lifecycle, expiration, and renewal status.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="xbom-card px-3.5 py-2 flex items-center gap-2.5">
            <span className="text-lg font-bold text-gray-900 leading-none">{certs.length}</span>
            <span className="text-[11px] font-medium text-gray-500 whitespace-nowrap">Total Certs</span>
          </div>
          <div className="rounded-xl border border-red-200 bg-red-50/90 px-3.5 py-2 flex items-center gap-2.5">
            <span className="text-lg font-bold text-red-600 leading-none">{expiring30}</span>
            <span className="text-[11px] font-medium text-red-600 whitespace-nowrap">Expiring &le; 30d</span>
          </div>
          <div className="rounded-xl border border-amber-200 bg-amber-50/90 px-3.5 py-2 flex items-center gap-2.5">
            <span className="text-lg font-bold text-amber-600 leading-none">{expiring90}</span>
            <span className="text-[11px] font-medium text-amber-700 whitespace-nowrap">Expiring &le; 90d</span>
          </div>
        </div>
      </div>

      {/* Aligned Compact Table */}
      <div className="xbom-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-gray-50/90 border-b border-gray-200/80 text-left text-[11px] font-semibold text-gray-500 uppercase tracking-wider">
                <th className="px-3 py-2.5 whitespace-nowrap">Subject</th>
                <th className="px-3 py-2.5 whitespace-nowrap">Issuer</th>
                <th className="px-3 py-2.5 whitespace-nowrap">Algorithm</th>
                <th className="px-3 py-2.5 text-right whitespace-nowrap">Key Size</th>
                <th className="px-3 py-2.5 whitespace-nowrap">Expires</th>
                <th className="px-3 py-2.5 text-right whitespace-nowrap">Days Left</th>
                <th className="px-3 py-2.5 whitespace-nowrap">Endpoint</th>
                <th className="px-3 py-2.5 whitespace-nowrap w-28">Renewal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {certs.map((c: any) => {
                const days = c.days_remaining || 0;
                const daysColor =
                  days <= 30 ? 'text-red-600' : days <= 90 ? 'text-amber-600' : 'text-emerald-600';
                return (
                  <tr key={c.id} className="hover:bg-blue-50/35 transition-colors">
                    <td className="px-3 py-2 font-semibold text-gray-900 whitespace-nowrap max-w-[210px] truncate" title={c.subject}>
                      {c.subject}
                    </td>
                    <td className="px-3 py-2 text-gray-600 whitespace-nowrap max-w-[175px] truncate" title={c.issuer}>
                      {c.issuer}
                    </td>
                    <td className="px-3 py-2 text-gray-700 whitespace-nowrap">{c.public_key_algorithm}</td>
                    <td className="px-3 py-2 text-gray-700 text-right font-mono text-[11px] whitespace-nowrap">
                      {c.public_key_size}
                    </td>
                    <td className="px-3 py-2 text-gray-600 font-mono text-[11px] whitespace-nowrap">
                      {c.validity_end?.slice(0, 10)}
                    </td>
                    <td className="px-3 py-2 text-right whitespace-nowrap">
                      <span className={`font-bold ${daysColor}`}>{days}d</span>
                    </td>
                    <td className="px-3 py-2 text-blue-600 whitespace-nowrap max-w-[200px] truncate" title={c.associated_endpoint}>
                      {c.associated_endpoint}
                    </td>
                    <td className="px-3 py-2 whitespace-nowrap w-28">
                      <select
                        value={c.renewal_status || 'Pending'}
                        onChange={(e) => handleRenewalChange(c.id, e.target.value)}
                        className="w-26 border border-gray-200 rounded-md px-1.5 py-0.5 text-[11px] bg-white text-gray-800 focus:outline-none focus:ring-1 focus:ring-blue-500/30 focus:border-blue-500 truncate"
                      >
                        <option value="Pending">Pending</option>
                        <option value="Scheduled">Scheduled</option>
                        <option value="Renewal Scheduled">Renewal Scheduled</option>
                        <option value="Renewed">Renewed</option>
                      </select>
                    </td>
                  </tr>
                );
              })}
              {certs.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-4 py-8 text-center text-xs text-gray-400">
                    No certificates found for this project.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
