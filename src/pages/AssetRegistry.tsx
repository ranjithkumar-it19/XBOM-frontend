import { useEffect, useState, type FormEvent } from 'react';
import { createPortal } from 'react-dom';
import { api } from '../services/api';
import { useApp } from '../contexts/AppContext';
import { Plus, X } from 'lucide-react';

export default function AssetRegistry() {
  const { selectedProjectId } = useApp();
  const [assets, setAssets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    id: '',
    name: '',
    category: 'Application',
    environment: 'Production',
    hosting_location: 'On-premises',
    business_criticality: 'High',
    exposure: 'Public',
  });

  const load = () => {
    setLoading(true);
    api.assets(selectedProjectId).then(setAssets).catch(console.error).finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, [selectedProjectId]);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await api.createAsset({ ...form, project_id: selectedProjectId });
      setModalOpen(false);
      setForm({
        id: '',
        name: '',
        category: 'Application',
        environment: 'Production',
        hosting_location: 'On-premises',
        business_criticality: 'High',
        exposure: 'Public',
      });
      load();
    } catch (err: any) {
      setError(err?.message || 'Failed to add asset');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Asset Registry</h1>
          <p className="text-sm text-gray-500 mt-0.5">Manage application, infrastructure, and endpoint assets for scanning.</p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="flex items-center gap-1.5 bg-blue-600 text-white rounded-lg px-4 py-2 text-sm font-medium hover:bg-blue-700"
        >
          <Plus className="w-4 h-4" /> Add Asset
        </button>
      </div>
      <div className="xbom-card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase">
              <th className="px-4 py-3">Asset ID</th>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Environment</th>
              <th className="px-4 py-3">Hosting</th>
              <th className="px-4 py-3">Criticality</th>
              <th className="px-4 py-3">Exposure</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {assets.map((a: any) => (
              <tr key={a.id} className="hover:bg-blue-50/30">
                <td className="px-4 py-3 font-mono text-xs text-blue-600">{a.id}</td>
                <td className="px-4 py-3 font-medium text-gray-900">{a.name}</td>
                <td className="px-4 py-3"><span className="bg-blue-100 text-blue-700 text-[11px] px-2 py-0.5 rounded">{a.category}</span></td>
                <td className="px-4 py-3 text-gray-600">{a.environment}</td>
                <td className="px-4 py-3 text-gray-600">{a.hosting_location}</td>
                <td className="px-4 py-3"><span className={`text-xs font-semibold ${a.business_criticality === 'High' || a.business_criticality === 'Critical' ? 'text-red-600' : 'text-amber-600'}`}>{a.business_criticality}</span></td>
                <td className="px-4 py-3 text-gray-600">{a.exposure}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modalOpen && createPortal(
        <div className="fixed inset-0 bg-slate-900/45 backdrop-blur-xs flex items-center justify-center z-[60] p-4">
          <div className="animate-modal-pop bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-md w-full p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b pb-3 mb-4">
              <h2 className="text-lg font-bold text-gray-900">Register Asset</h2>
              <button type="button" onClick={() => setModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            {error && <div className="mb-3 text-xs bg-red-50 text-red-700 p-2.5 rounded-lg">{error}</div>}
            <form onSubmit={handleCreate} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Asset ID</label>
                  <input required value={form.id} onChange={(e) => setForm({ ...form, id: e.target.value })} placeholder="AST-010" className="w-full border rounded-lg px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Category</label>
                  <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm">
                    <option>Application</option>
                    <option>Source-code repository</option>
                    <option>Container image</option>
                    <option>TLS endpoint</option>
                    <option>Database</option>
                    <option>API service</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Asset Name</label>
                <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Auth Token Service" className="w-full border rounded-lg px-3 py-2 text-sm" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Environment</label>
                  <select value={form.environment} onChange={(e) => setForm({ ...form, environment: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm">
                    <option>Production</option><option>Staging</option><option>Development</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Criticality</label>
                  <select value={form.business_criticality} onChange={(e) => setForm({ ...form, business_criticality: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm">
                    <option>Critical</option><option>High</option><option>Medium</option><option>Low</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Hosting</label>
                  <input value={form.hosting_location} onChange={(e) => setForm({ ...form, hosting_location: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Exposure</label>
                  <select value={form.exposure} onChange={(e) => setForm({ ...form, exposure: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm">
                    <option>Public</option><option>Internal</option><option>Private</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 border rounded-lg text-sm">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700">Save Asset</button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
