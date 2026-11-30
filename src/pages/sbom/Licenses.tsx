import { useEffect, useState } from 'react';
import { api } from '../../services/api';

export default function Licenses() {
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.sbomLicenses().then(setReviews).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div></div>;

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">License Management</h1>
        <p className="text-sm text-gray-500 mt-0.5">Review, approve, or restrict software component licenses.</p>
      </div>
      <div className="bg-white rounded-xl border shadow-sm p-6">
        {reviews.length === 0 ? (
          <div className="text-center text-gray-400 py-8">No license reviews pending. All components are within policy.</div>
        ) : (
          <table className="w-full text-sm">
            <thead><tr className="bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase">
              <th className="px-4 py-3">Review ID</th><th className="px-4 py-3">Component</th><th className="px-4 py-3">Declared License</th><th className="px-4 py-3">Policy Decision</th><th className="px-4 py-3">Owner</th><th className="px-4 py-3">Status</th>
            </tr></thead>
            <tbody className="divide-y divide-gray-100">{reviews.map((r: any) => (
              <tr key={r.id} className="hover:bg-blue-50/30">
                <td className="px-4 py-3 font-mono text-xs">{r.review_id}</td>
                <td className="px-4 py-3">{r.sbom_id}</td>
                <td className="px-4 py-3">{r.declared_license}</td>
                <td className="px-4 py-3">{r.policy_decision}</td>
                <td className="px-4 py-3">{r.owner}</td>
                <td className="px-4 py-3">{r.status}</td>
              </tr>
            ))}</tbody>
          </table>
        )}
      </div>
    </div>
  );
}
