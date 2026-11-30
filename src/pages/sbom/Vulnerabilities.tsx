import { useEffect, useState } from 'react';
import { api } from '../../services/api';
import { useApp } from '../../contexts/AppContext';

export default function Vulnerabilities() {
  const { selectedProjectId } = useApp();
  const [vulns, setVulns] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    api.sbomVulnerabilities(selectedProjectId).then(setVulns).catch(console.error).finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, [selectedProjectId]);

  const handleStatusChange = async (findingId: string, status: string) => {
    await api.updateVulnerability(findingId, { status });
    setVulns((prev) => prev.map((v) => (v.finding_id === findingId ? { ...v, status } : v)));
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
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Vulnerability Management</h1>
        <p className="text-sm text-gray-500 mt-0.5">Track and remediate security vulnerabilities across software components.</p>
      </div>
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase">
              <th className="px-4 py-3">Finding ID</th>
              <th className="px-4 py-3">Component</th>
              <th className="px-4 py-3">Advisory</th>
              <th className="px-4 py-3">Source</th>
              <th className="px-4 py-3">CVSS</th>
              <th className="px-4 py-3">KEV</th>
              <th className="px-4 py-3">Risk Score</th>
              <th className="px-4 py-3">Priority</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Fixed In</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {vulns.map((v: any) => (
              <tr key={v.finding_id} className="hover:bg-blue-50/30">
                <td className="px-4 py-3 font-mono text-xs text-blue-600">{v.finding_id}</td>
                <td className="px-4 py-3 font-medium text-gray-900">{v.component_name} @ {v.component_version}</td>
                <td className="px-4 py-3 font-mono text-xs text-red-600">{v.advisory_id}</td>
                <td className="px-4 py-3 text-xs text-gray-600">{v.source}</td>
                <td className="px-4 py-3 font-bold text-gray-800">{v.cvss_base}</td>
                <td className="px-4 py-3">{v.known_exploited === 'Yes' ? <span className="bg-red-100 text-red-700 text-[10px] font-bold px-1.5 py-0.5 rounded">KEV</span> : <span className="text-gray-400 text-xs">No</span>}</td>
                <td className="px-4 py-3"><span className={`font-bold ${v.risk_score >= 70 ? 'text-red-600' : v.risk_score >= 40 ? 'text-amber-600' : 'text-green-600'}`}>{v.risk_score}</span></td>
                <td className="px-4 py-3"><span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${v.priority === 'High' ? 'bg-red-100 text-red-700' : v.priority === 'Medium' ? 'bg-amber-100 text-amber-700' : 'bg-green-100 text-green-700'}`}>{v.priority}</span></td>
                <td className="px-4 py-3">
                  <select
                    value={v.status}
                    onChange={(e) => handleStatusChange(v.finding_id, e.target.value)}
                    className="border border-gray-200 rounded px-2 py-1 text-xs bg-white"
                  >
                    <option value="Open">Open</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Mitigated">Mitigated</option>
                    <option value="Accepted">Accepted</option>
                  </select>
                </td>
                <td className="px-4 py-3 text-xs text-gray-600">{v.fixed_version}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
