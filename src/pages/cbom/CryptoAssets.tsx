import { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { useApp } from '../../contexts/AppContext';
import { KeyRound, Search } from 'lucide-react';

export default function CryptoAssets() {
  const { selectedProjectId } = useApp();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    setLoading(true);
    api.cbomAssets(selectedProjectId).then(setData).catch(console.error).finally(() => setLoading(false));
  }, [selectedProjectId]);

  const handleMigrationChange = async (cbomId: string, migration_status: string) => {
    await api.updateCryptoAsset(cbomId, { migration_status });
    setData((prev: any) => ({
      ...prev,
      items: prev.items.map((ca: any) => (ca.cbom_id === cbomId ? { ...ca, migration_status } : ca)),
    }));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-48">
        <div className="animate-spin rounded-full h-7 w-7 border-b-2 border-blue-600" />
      </div>
    );
  }

  const items = (data?.items || []).filter((ca: any) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      ca.cbom_id?.toLowerCase().includes(q) ||
      ca.asset_name?.toLowerCase().includes(q) ||
      ca.algorithm?.toLowerCase().includes(q) ||
      ca.use_case?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="animate-fade-in">
      {/* Compact Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <div className="flex items-center gap-2">
            <KeyRound className="w-5 h-5 text-blue-600" />
            <h1 className="text-xl font-bold text-gray-900">Cryptographic Inventory</h1>
            <span className="text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-200 px-2 py-0.5 rounded-full">
              {items.length}
            </span>
          </div>
          <p className="text-xs text-gray-500 mt-0.5">
            Complete inventory of cryptographic assets, algorithms, certificates, and keys.
          </p>
        </div>

        <div className="relative w-60">
          <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter asset or algorithm..."
            className="w-full pl-8 pr-3 py-1.5 bg-white border border-gray-200 rounded-lg text-xs text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
          />
        </div>
      </div>

      {/* Aligned Compact Table */}
      <div className="xbom-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-gray-50/90 border-b border-gray-200/80 text-left text-[11px] font-semibold text-gray-500 uppercase tracking-wider">
                <th className="px-3 py-2.5 whitespace-nowrap">CBOM ID</th>
                <th className="px-3 py-2.5 whitespace-nowrap">Asset</th>
                <th className="px-3 py-2.5 whitespace-nowrap">Algorithm</th>
                <th className="px-3 py-2.5 whitespace-nowrap">Type</th>
                <th className="px-3 py-2.5 whitespace-nowrap">Key Length</th>
                <th className="px-3 py-2.5 whitespace-nowrap">Use Case</th>
                <th className="px-2.5 py-2.5 text-center whitespace-nowrap">QV?</th>
                <th className="px-2.5 py-2.5 text-center whitespace-nowrap">HNDL</th>
                <th className="px-3 py-2.5 whitespace-nowrap">Priority</th>
                <th className="px-3 py-2.5 whitespace-nowrap w-28">Migration</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {items.map((ca: any) => (
                <tr key={ca.cbom_id} className="hover:bg-blue-50/35 transition-colors">
                  <td className="px-3 py-2 font-mono text-[11px] font-medium text-blue-600 whitespace-nowrap">
                    {ca.cbom_id}
                  </td>
                  <td className="px-3 py-2 font-semibold text-gray-900 whitespace-nowrap max-w-[170px] truncate" title={ca.asset_name}>
                    {ca.asset_name}
                  </td>
                  <td className="px-3 py-2 font-semibold text-gray-800 whitespace-nowrap max-w-[140px] truncate" title={ca.algorithm}>
                    {ca.algorithm}
                  </td>
                  <td className="px-3 py-2 whitespace-nowrap">
                    <span className="bg-purple-50 text-purple-700 border border-purple-200/80 text-[11px] font-medium px-1.5 py-0.5 rounded">
                      {ca.crypto_asset_type}
                    </span>
                  </td>
                  <td className="px-3 py-2 text-gray-600 font-mono text-[11px] whitespace-nowrap">
                    {ca.key_length}
                  </td>
                  <td className="px-3 py-2 text-gray-600 whitespace-nowrap max-w-[130px] truncate" title={ca.use_case}>
                    {ca.use_case}
                  </td>
                  <td className="px-2.5 py-2 text-center whitespace-nowrap">
                    {ca.quantum_vulnerable === 'Yes' ? (
                      <span className="bg-red-50 text-red-700 border border-red-200 text-[10px] font-bold px-1.5 py-0.5 rounded">
                        QV
                      </span>
                    ) : (
                      <span className="bg-green-50 text-green-700 border border-green-200 text-[10px] font-bold px-1.5 py-0.5 rounded">
                        QR
                      </span>
                    )}
                  </td>
                  <td className="px-2.5 py-2 text-center whitespace-nowrap">
                    {ca.hndl_exposure === 'Yes' ? (
                      <span className="bg-red-50 text-red-700 border border-red-200 text-[10px] font-bold px-1.5 py-0.5 rounded">
                        HNDL
                      </span>
                    ) : (
                      <span className="text-gray-400 text-[11px]">No</span>
                    )}
                  </td>
                  <td className="px-3 py-2 whitespace-nowrap">
                    <span
                      className={`inline-block text-[11px] font-semibold px-2 py-0.5 rounded-full whitespace-nowrap ${
                        ca.migration_priority === 'High'
                          ? 'bg-red-50 text-red-700 border border-red-200'
                          : ca.migration_priority === 'Medium'
                          ? 'bg-amber-50 text-amber-700 border border-amber-200'
                          : 'bg-green-50 text-green-700 border border-green-200'
                      }`}
                    >
                      {ca.migration_priority} ({ca.priority_score})
                    </span>
                  </td>
                  <td className="px-3 py-2 whitespace-nowrap w-28">
                    <select
                      value={ca.migration_status || 'Planned'}
                      onChange={(e) => handleMigrationChange(ca.cbom_id, e.target.value)}
                      className="w-26 border border-gray-200 rounded-md px-1.5 py-0.5 text-[11px] bg-white text-gray-800 focus:outline-none focus:ring-1 focus:ring-blue-500/30 focus:border-blue-500 truncate"
                    >
                      <option value="Planned">Planned</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Completed">Completed</option>
                    </select>
                  </td>
                </tr>
              ))}
              {items.length === 0 && (
                <tr>
                  <td colSpan={10} className="px-4 py-8 text-center text-xs text-gray-400">
                    No matching cryptographic assets found.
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
