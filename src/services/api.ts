const API_ORIGIN = import.meta.env.VITE_API_BASE_URL?.replace(/\/+$/, '') ?? '';
const API_BASE = `${API_ORIGIN}/api/v1`;

async function fetchJson<T>(url: string, options?: RequestInit): Promise<T> {
  const token = localStorage.getItem('xbom_token');
  const isFormData = options?.body instanceof FormData;
  const headers: Record<string, string> = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options?.headers as Record<string, string> | undefined),
  };

  const res = await fetch(`${API_BASE}${url}`, {
    ...options,
    headers,
  });

  if (!res.ok) {
    let detail = res.statusText;
    try {
      const err = await res.json();
      if (err?.detail) detail = err.detail;
    } catch {
      // ignore non-json error body
    }
    throw new Error(`API Error ${res.status}: ${detail}`);
  }
  return res.json();
}

export const api = {
  // Auth & Users
  login: (email: string, password: string) =>
    fetchJson<any>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  register: (full_name: string, email: string, password: string) =>
    fetchJson<any>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ full_name, email, password }),
    }),
  me: () => fetchJson<any>('/auth/me'),
  logout: () => fetchJson<any>('/auth/logout', { method: 'POST' }),
  users: () => fetchJson<any[]>('/auth/users'),
  createUser: (body: any) =>
    fetchJson<any>('/auth/users', { method: 'POST', body: JSON.stringify(body) }),

  // Dashboard
  dashboard: (projectId = 'PRJ-001') =>
    fetchJson<any>(`/dashboard?project_id=${projectId}`),

  // Projects & Assets
  projects: () => fetchJson<any[]>('/projects'),
  createProject: (body: any) =>
    fetchJson<any>('/projects', { method: 'POST', body: JSON.stringify(body) }),

  assets: (projectId?: string) =>
    fetchJson<any[]>(`/assets${projectId ? `?project_id=${projectId}` : ''}`),
  createAsset: (body: any) =>
    fetchJson<any>('/assets', { method: 'POST', body: JSON.stringify(body) }),

  // SBOM
  sbomComponents: (projectId = 'PRJ-001', params = '') =>
    fetchJson<any>(`/sbom/components?project_id=${projectId}${params}`),

  sbomVulnerabilities: (projectId = 'PRJ-001') =>
    fetchJson<any[]>(`/sbom/vulnerabilities?project_id=${projectId}`),
  updateVulnerability: (findingId: string, body: any) =>
    fetchJson<any>(`/sbom/vulnerabilities/${findingId}`, {
      method: 'PATCH',
      body: JSON.stringify(body),
    }),

  sbomLicenses: () => fetchJson<any[]>('/sbom/licenses'),
  sbomDependencies: (projectId = 'PRJ-001') =>
    fetchJson<any[]>(`/sbom/dependencies?project_id=${projectId}`),

  // CBOM
  cbomAssets: (projectId = 'PRJ-001', params = '') =>
    fetchJson<any>(`/cbom/assets?project_id=${projectId}${params}`),
  updateCryptoAsset: (cbomId: string, body: any) =>
    fetchJson<any>(`/cbom/assets/${cbomId}`, {
      method: 'PATCH',
      body: JSON.stringify(body),
    }),

  cbomCertificates: (projectId = 'PRJ-001') =>
    fetchJson<any[]>(`/cbom/certificates?project_id=${projectId}`),
  updateCertificate: (certId: number, body: any) =>
    fetchJson<any>(`/cbom/certificates/${certId}`, {
      method: 'PATCH',
      body: JSON.stringify(body),
    }),

  cbomKeys: (projectId = 'PRJ-001') =>
    fetchJson<any[]>(`/cbom/keys?project_id=${projectId}`),
  cbomAlgorithms: () => fetchJson<any[]>('/cbom/algorithms'),
  cbomPqc: (projectId = 'PRJ-001') =>
    fetchJson<any>(`/cbom/pqc?project_id=${projectId}`),

  // X-BOM Correlation
  xbomRelationships: (projectId = 'PRJ-001', status?: string) =>
    fetchJson<any[]>(`/xbom/relationships?project_id=${projectId}${status ? `&status=${status}` : ''}`),
  verifyRelationship: (relationshipId: string, body: any = {}) =>
    fetchJson<any>(`/xbom/relationships/${relationshipId}/verify`, {
      method: 'POST',
      body: JSON.stringify(body),
    }),
  rejectRelationship: (relationshipId: string, body: any = {}) =>
    fetchJson<any>(`/xbom/relationships/${relationshipId}/reject`, {
      method: 'POST',
      body: JSON.stringify(body),
    }),
  runCorrelation: (projectId = 'PRJ-001') =>
    fetchJson<any>(`/xbom/correlate?project_id=${projectId}`, { method: 'POST' }),
  xbomGraph: (projectId = 'PRJ-001') =>
    fetchJson<any>(`/xbom/graph?project_id=${projectId}`),

  // Vendors, Coverage, Remediation, Scans, Audit
  vendors: () => fetchJson<any[]>('/vendors'),
  coverage: () => fetchJson<any[]>('/discovery-coverage'),

  remediation: () => fetchJson<any[]>('/remediation'),
  createRemediation: (body: any) =>
    fetchJson<any>('/remediation', { method: 'POST', body: JSON.stringify(body) }),
  updateRemediation: (taskId: string, body: any) =>
    fetchJson<any>(`/remediation/${taskId}`, {
      method: 'PATCH',
      body: JSON.stringify(body),
    }),

  scanConnections: () => fetchJson<any[]>('/scan-connections'),
  scans: (projectId?: string) =>
    fetchJson<any[]>(`/scans${projectId ? `?project_id=${projectId}` : ''}`),
  launchScan: (body: any) =>
    fetchJson<any>('/scans', { method: 'POST', body: JSON.stringify(body) }),
  scanStatus: (scanId: string) => fetchJson<any>(`/scans/${scanId}/status`),

  auditLogs: () => fetchJson<any[]>('/audit-logs'),

  // Import / Export
  previewImport: (file: File) => {
    const fd = new FormData();
    fd.append('file', file);
    return fetchJson<any>('/imports/preview', { method: 'POST', body: fd });
  },
  commitImport: (file: File, projectId = 'PRJ-001') => {
    const fd = new FormData();
    fd.append('file', file);
    fd.append('project_id', projectId);
    return fetchJson<any>('/imports/commit', { method: 'POST', body: fd });
  },
  exportCycloneDX: (projectId = 'PRJ-001') =>
    fetchJson<any>(`/exports/cyclonedx?project_id=${projectId}`),
  exportSPDX: (projectId = 'PRJ-001') =>
    fetchJson<any>(`/exports/spdx?project_id=${projectId}`),
};
