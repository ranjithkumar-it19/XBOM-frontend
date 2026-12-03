import { useEffect, useState } from 'react';
import { api } from '../services/api';
import { useApp } from '../contexts/AppContext';

export default function XbomManagement() {
  const { selectedProjectId } = useApp();
  const [quality, setQuality] = useState<any[]>([]);
  const [supplyChain, setSupplyChain] = useState<any[]>([]);
  const [agility, setAgility] = useState<any[]>([]);
  const [dataFlows, setDataFlows] = useState<any[]>([]);
  const [evidence, setEvidence] = useState<any[]>([]);
  const [integrations, setIntegrations] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.sbomQuality(selectedProjectId),
      api.supplyChainRisk(selectedProjectId),
      api.cryptoAgility(selectedProjectId),
      api.dataFlows(selectedProjectId),
      api.evidence(selectedProjectId),
      api.integrationCapabilities(),
    ]).then(([q, s, c, d, e, i]) => {
      setQuality(q);
      setSupplyChain(s);
      setAgility(c);
      setDataFlows(d);
      setEvidence(e);
      setIntegrations(i);
    }).catch(console.error).finally(() => setLoading(false));
  }, [selectedProjectId]);

  if (loading) {
    return <div className="flex items-center justify-center h-48"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" /></div>;
  }

  const sections = [
    { title: 'BOM Quality Assessments', count: quality.length, item: quality[0] },
    { title: 'Supply-Chain Risk Assessments', count: supplyChain.length, item: supplyChain[0] },
    { title: 'Crypto Agility Assessments', count: agility.length, item: agility[0] },
    { title: 'Cryptographic Data Flows', count: dataFlows.length, item: dataFlows[0] },
    { title: 'Evidence Records', count: evidence.length, item: evidence[0] },
  ];

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Enterprise X-BOM Management</h1>
        <p className="text-sm text-gray-500 mt-0.5">Evidence, quality, supply-chain, agility and data-flow assessments.</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {sections.map((section) => (
          <div key={section.title} className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
            <div className="text-xs font-semibold uppercase tracking-wider text-gray-500">{section.title}</div>
            <div className="text-3xl font-bold text-gray-900 mt-2">{section.count}</div>
            {section.item ? (
              <pre className="mt-3 p-3 bg-gray-50 rounded-lg text-[11px] text-gray-600 overflow-auto max-h-36">
                {JSON.stringify(section.item, null, 2)}
              </pre>
            ) : (
              <div className="mt-3 text-xs text-gray-400">No records available for this project.</div>
            )}
          </div>
        ))}
      </div>
      {integrations && (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 mt-4">
          <div className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-3">Integration Capability Matrix</div>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-3">
            {Object.entries(integrations).map(([group, items]: [string, any]) => (
              <div key={group} className="p-3 rounded-lg bg-gray-50 border border-gray-100">
                <div className="text-xs font-semibold text-gray-700 mb-2">{group}</div>
                {Object.entries(items).map(([name, detail]: [string, any]) => (
                  <div key={name} className="flex justify-between gap-2 text-[11px] py-1">
                    <span className="text-gray-600">{name}</span>
                    <span className={detail.status === 'Available' || detail.status === 'Configured' ? 'text-green-600' : 'text-amber-600'}>
                      {detail.status}
                    </span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
