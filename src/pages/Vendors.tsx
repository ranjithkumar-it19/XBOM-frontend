import { useEffect, useState } from 'react';
import { api } from '../services/api';
import { Factory, Search } from 'lucide-react';

export default function Vendors() {
  const [vendors, setVendors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    api.vendors().then(setVendors).catch(console.error).finally(() => setLoading(false));
  }, []);

  const filtered = vendors.filter((v) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      v.vendor?.toLowerCase().includes(q) ||
      v.product?.toLowerCase().includes(q) ||
      v.pqc_roadmap_status?.toLowerCase().includes(q)
    );
  });

  const availBadge = (val: string) => {
    const cls =
      val === 'Yes'
        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
        : val === 'Partial'
        ? 'bg-amber-50 text-amber-700 border-amber-200'
        : 'bg-gray-50 text-gray-500 border-gray-200';
    return (
      <span className={`inline-block text-[11px] font-medium px-1.5 py-0.5 rounded border whitespace-nowrap ${cls}`}>
        {val || '—'}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-48">
        <div className="animate-spin rounded-full h-7 w-7 border-b-2 border-blue-600" />
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      {/* Compact Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <div className="flex items-center gap-2">
            <Factory className="w-5 h-5 text-blue-600" />
            <h1 className="text-xl font-bold text-gray-900">Vendor Readiness</h1>
            <span className="text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-200 px-2 py-0.5 rounded-full">
              {filtered.length}
            </span>
          </div>
          <p className="text-xs text-gray-500 mt-0.5">
            Track supplier SBOM availability, PQC roadmap status, and contractual commitments.
          </p>
        </div>

        <div className="relative w-60">
          <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter vendor or PQC status..."
            className="w-full pl-8 pr-3 py-1.5 bg-white border border-gray-200 rounded-lg text-xs text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
          />
        </div>
      </div>

      {/* Compact Table Card */}
      <div className="xbom-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-gray-50/90 border-b border-gray-200/80 text-left text-[11px] font-semibold text-gray-500 uppercase tracking-wider">
                <th className="px-3 py-2.5 whitespace-nowrap">Vendor</th>
                <th className="px-3 py-2.5 whitespace-nowrap">Product</th>
                <th className="px-3 py-2.5 whitespace-nowrap">Type</th>
                <th className="px-3 py-2.5 whitespace-nowrap">Support</th>
                <th className="px-3 py-2.5 text-center whitespace-nowrap">SBOM</th>
                <th className="px-3 py-2.5 text-center whitespace-nowrap">VEX</th>
                <th className="px-3 py-2.5 text-center whitespace-nowrap">CBOM</th>
                <th className="px-3 py-2.5 whitespace-nowrap">PQC Status</th>
                <th className="px-3 py-2.5 whitespace-nowrap">PQC Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map((v: any) => (
                <tr key={v.id} className="hover:bg-blue-50/35 transition-colors">
                  <td className="px-3 py-2 font-semibold text-gray-900 whitespace-nowrap">{v.vendor}</td>
                  <td className="px-3 py-2 text-gray-700 whitespace-nowrap">
                    {v.product} <span className="text-gray-400">{v.version}</span>
                  </td>
                  <td className="px-3 py-2 text-gray-600 whitespace-nowrap">{v.dependency_type}</td>
                  <td className="px-3 py-2 whitespace-nowrap">
                    <span className="bg-green-50 text-green-700 border border-green-200 text-[11px] font-medium px-1.5 py-0.5 rounded">
                      {v.support_status}
                    </span>
                  </td>
                  <td className="px-3 py-2 text-center">{availBadge(v.sbom_available)}</td>
                  <td className="px-3 py-2 text-center">{availBadge(v.vex_available)}</td>
                  <td className="px-3 py-2 text-center">{availBadge(v.cbom_available)}</td>
                  <td className="px-3 py-2">
                    <span
                      title={v.pqc_roadmap_status}
                      className="inline-block max-w-[230px] truncate align-middle bg-blue-50 text-blue-700 border border-blue-200/80 text-[11px] font-medium px-2 py-0.5 rounded"
                    >
                      {v.pqc_roadmap_status}
                    </span>
                  </td>
                  <td className="px-3 py-2 text-gray-600 font-mono text-[11px] whitespace-nowrap">
                    {v.committed_pqc_date || '—'}
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={9} className="px-4 py-8 text-center text-xs text-gray-400">
                    No matching vendors found.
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
