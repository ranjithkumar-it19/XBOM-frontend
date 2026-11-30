import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../services/api';
import { useApp } from '../../contexts/AppContext';
import { CheckCircle2, XCircle, HelpCircle, RefreshCw, Waypoints } from 'lucide-react';

export default function Relationships() {
  const { selectedProjectId, user } = useApp();
  const navigate = useNavigate();
  const [rels, setRels] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [correlating, setCorrelating] = useState(false);

  const load = () => {
    setLoading(true);
    api.xbomRelationships(selectedProjectId).then(setRels).catch(console.error).finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, [selectedProjectId]);

  const handleVerify = async (id: string) => {
    await api.verifyRelationship(id, { verified_by: user?.full_name || 'Security Analyst' });
    setRels((prev) => prev.map((r) => (r.relationship_id === id ? { ...r, status: 'Verified' } : r)));
  };

  const handleReject = async (id: string) => {
    await api.rejectRelationship(id, { verified_by: user?.full_name || 'Security Analyst' });
    setRels((prev) => prev.map((r) => (r.relationship_id === id ? { ...r, status: 'Rejected' } : r)));
  };

  const handleCorrelate = async () => {
    setCorrelating(true);
    try {
      await api.runCorrelation(selectedProjectId);
      load();
    } finally {
      setCorrelating(false);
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
          <h1 className="text-2xl font-bold text-gray-900">SBOM-to-CBOM Relationships</h1>
          <p className="text-sm text-gray-500 mt-0.5">View and verify software-to-cryptography correlations with evidence traces.</p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={handleCorrelate}
            disabled={correlating}
            className="flex items-center gap-1.5 bg-blue-600 text-white rounded-lg px-4 py-2 text-sm font-medium hover:bg-blue-700 disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${correlating ? 'animate-spin' : ''}`} />
            {correlating ? 'Correlating...' : 'Run Correlation'}
          </button>
          <button
            type="button"
            onClick={() => navigate('/xbom/graph')}
            className="flex items-center gap-1.5 border border-gray-200 bg-white rounded-lg px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            <Waypoints className="w-4 h-4" /> View Graph
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-xl border p-4 shadow-sm"><div className="text-2xl font-bold">{rels.length}</div><div className="text-xs text-gray-500">Total Relationships</div></div>
        <div className="bg-green-50 rounded-xl border border-green-200 p-4 shadow-sm"><div className="text-2xl font-bold text-green-600">{rels.filter((r) => r.status === 'Verified').length}</div><div className="text-xs text-green-500">Verified</div></div>
        <div className="bg-amber-50 rounded-xl border border-amber-200 p-4 shadow-sm"><div className="text-2xl font-bold text-amber-600">{rels.filter((r) => r.status === 'Candidate').length}</div><div className="text-xs text-amber-500">Candidate</div></div>
      </div>

      <div className="bg-white rounded-xl border shadow-sm overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase">
              <th className="px-4 py-3">Relationship ID</th>
              <th className="px-4 py-3">Source (Software)</th>
              <th className="px-4 py-3">Target (Crypto)</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Confidence</th>
              <th className="px-4 py-3">Evidence</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {rels.map((r: any) => (
              <tr key={r.relationship_id} className="hover:bg-blue-50/30">
                <td className="px-4 py-3 font-mono text-xs text-blue-600">{r.relationship_id}</td>
                <td className="px-4 py-3 font-medium">{r.source_id}</td>
                <td className="px-4 py-3 font-medium">{r.target_id}</td>
                <td className="px-4 py-3"><span className="bg-indigo-100 text-indigo-700 text-[11px] px-2 py-0.5 rounded">{r.relationship_type}</span></td>
                <td className="px-4 py-3">
                  {r.status === 'Verified' ? (
                    <span className="flex items-center gap-1 text-green-600"><CheckCircle2 className="w-4 h-4" /><span className="text-xs font-semibold">Verified</span></span>
                  ) : r.status === 'Rejected' ? (
                    <span className="flex items-center gap-1 text-red-600"><XCircle className="w-4 h-4" /><span className="text-xs font-semibold">Rejected</span></span>
                  ) : (
                    <span className="flex items-center gap-1 text-amber-600"><HelpCircle className="w-4 h-4" /><span className="text-xs font-semibold">Candidate</span></span>
                  )}
                </td>
                <td className="px-4 py-3 text-xs">{r.confidence}</td>
                <td className="px-4 py-3 text-xs text-gray-500 max-w-[240px] truncate">{r.evidence}</td>
                <td className="px-4 py-3">
                  <div className="flex gap-1.5">
                    {r.status !== 'Verified' && (
                      <button
                        type="button"
                        onClick={() => handleVerify(r.relationship_id)}
                        className="px-2 py-1 text-[11px] font-medium bg-green-50 text-green-700 border border-green-200 rounded hover:bg-green-100"
                      >
                        Verify
                      </button>
                    )}
                    {r.status !== 'Rejected' && (
                      <button
                        type="button"
                        onClick={() => handleReject(r.relationship_id)}
                        className="px-2 py-1 text-[11px] font-medium bg-red-50 text-red-700 border border-red-200 rounded hover:bg-red-100"
                      >
                        Reject
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
