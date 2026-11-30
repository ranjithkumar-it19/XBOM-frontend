import { useState } from 'react';
import { api } from '../services/api';
import { useApp } from '../contexts/AppContext';
import { Download, FileSpreadsheet, FileJson } from 'lucide-react';

export default function Reports() {
  const { selectedProjectId } = useApp();
  const [downloading, setDownloading] = useState<string | null>(null);

  const downloadJson = (filename: string, data: unknown) => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleReport = async (key: string) => {
    setDownloading(key);
    try {
      if (key === 'exec') {
        const d = await api.dashboard(selectedProjectId);
        downloadJson(`xbom-executive-summary-${selectedProjectId}.json`, d);
      } else if (key === 'sbom') {
        window.location.href = `/api/v1/exports/excel?project_id=${selectedProjectId}`;
      } else if (key === 'pqc') {
        const d = await api.cbomPqc(selectedProjectId);
        downloadJson(`cbom-pqc-assessment-${selectedProjectId}.json`, d);
      } else if (key === 'xbom') {
        const d = await api.xbomRelationships(selectedProjectId);
        downloadJson(`xbom-correlation-${selectedProjectId}.json`, d);
      } else if (key === 'vulns') {
        const d = await api.sbomVulnerabilities(selectedProjectId);
        downloadJson(`vulnerability-risk-report-${selectedProjectId}.json`, d);
      } else if (key === 'certs') {
        const d = await api.cbomCertificates(selectedProjectId);
        downloadJson(`certificate-expiry-report-${selectedProjectId}.json`, d);
      }
    } finally {
      setDownloading(null);
    }
  };

  const reports = [
    { key: 'exec', title: 'Executive Summary', desc: 'Dashboard KPIs, risk distribution & hierarchy JSON', format: 'JSON' },
    { key: 'sbom', title: 'SBOM & CBOM Enterprise Workbook', desc: 'Full 41-col SBOM + 50-col CBOM + Relationships', format: 'Excel (.xlsx)' },
    { key: 'pqc', title: 'CBOM PQC Assessment', desc: 'Quantum vulnerability, HNDL & migration priority', format: 'JSON' },
    { key: 'xbom', title: 'X-BOM Correlation Analysis', desc: 'Verified & candidate software-to-crypto links', format: 'JSON' },
    { key: 'vulns', title: 'Vulnerability Risk Report', desc: 'CVSS, KEV, reachability & risk scores', format: 'JSON' },
    { key: 'certs', title: 'Certificate Expiry Report', desc: 'X.509 certificates, remaining days & renewal status', format: 'JSON' },
  ];

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Reports</h1>
        <p className="text-sm text-gray-500 mt-0.5">Generate and download executive and technical security reports for {selectedProjectId}.</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {reports.map((r) => (
          <button
            key={r.key}
            type="button"
            onClick={() => handleReport(r.key)}
            disabled={downloading === r.key}
            className="xbom-card xbom-card-hover p-5 hover:border-blue-300 cursor-pointer text-left flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                {r.format.includes('Excel') ? (
                  <FileSpreadsheet className="w-6 h-6 text-green-600" />
                ) : (
                  <FileJson className="w-6 h-6 text-blue-600" />
                )}
                <span className="text-[11px] bg-gray-100 text-gray-600 px-2 py-0.5 rounded font-medium">{r.format}</span>
              </div>
              <div className="font-semibold text-gray-900 mb-1">{r.title}</div>
              <div className="text-xs text-gray-500">{r.desc}</div>
            </div>
            <div className="mt-4 flex items-center gap-1.5 text-xs font-medium text-blue-600">
              <Download className="w-3.5 h-3.5" />
              {downloading === r.key ? 'Generating...' : 'Download Report'}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
