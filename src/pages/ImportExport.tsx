import { useRef, useState, useCallback } from 'react';
import { api } from '../services/api';
import { useApp } from '../contexts/AppContext';
import {
  Download, Upload, FileJson, FileSpreadsheet, CheckCircle2,
  AlertCircle, ArrowUpFromLine, ArrowDownToLine, FileText,
  Clock, Shield, Layers, CloudDownload, Loader2, XCircle,
} from 'lucide-react';

/* ------------------------------------------------------------------ */
/*  Professional Import / Export page                                   */
/* ------------------------------------------------------------------ */
export default function ImportExport() {
  const { selectedProjectId } = useApp();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [exporting, setExporting] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<any>(null);
  const [importStatus, setImportStatus] = useState<string>('');
  const [importError, setImportError] = useState<string>('');
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  /* ---------- import handlers ---------- */
  const handleFilePicked = async (file: File) => {
    setSelectedFile(file);
    setImportStatus('');
    setImportError('');
    setPreview(null);
    setUploading(true);
    try {
      const res = await api.previewImport(file);
      setPreview(res);
    } catch (e: any) {
      setImportError(e?.message || 'Preview failed');
    } finally {
      setUploading(false);
    }
  };

  const handleCommitImport = async () => {
    if (!selectedFile) return;
    setUploading(true);
    setImportError('');
    try {
      const res = await api.commitImport(selectedFile, selectedProjectId);
      setImportStatus(`Imported ${res.imported_count ?? 0} record(s) into ${selectedProjectId}.`);
      setPreview(null);
      setSelectedFile(null);
    } catch (e: any) {
      setImportError(e?.message || 'Import commit failed');
    } finally {
      setUploading(false);
    }
  };

  const clearFile = useCallback(() => {
    setSelectedFile(null);
    setPreview(null);
    setImportError('');
    setImportStatus('');
  }, []);

  /* ---------- drag helpers ---------- */
  const onDragOver = useCallback((e: React.DragEvent) => { e.preventDefault(); setDragActive(true); }, []);
  const onDragLeave = useCallback(() => setDragActive(false), []);
  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    const f = e.dataTransfer.files?.[0];
    if (f) handleFilePicked(f);
  }, []);

  /* ---------- export handlers ---------- */
  const exportCDX = async () => {
    setExporting('cdx');
    try {
      const data = await api.exportCycloneDX(selectedProjectId);
      downloadJson(data, `xbom-${selectedProjectId}-cyclonedx.json`);
    } finally { setExporting(null); }
  };

  const exportSPDX = async () => {
    setExporting('spdx');
    try {
      const data = await api.exportSPDX(selectedProjectId);
      downloadJson(data, `xbom-${selectedProjectId}-spdx.json`);
    } finally { setExporting(null); }
  };

  const downloadJson = (data: any, filename: string) => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  /* ---------- file size formatter ---------- */
  const fmtSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / 1048576).toFixed(1)} MB`;
  };

  /* ================================================================ */
  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="mb-5">
        <h1 className="text-xl font-bold text-gray-900">Import / Export</h1>
        <p className="text-xs text-gray-500 mt-0.5">
          Import Excel workbooks, CycloneDX, and SPDX files. Export standardized BOMs for <span className="font-medium text-gray-700">{selectedProjectId}</span>.
        </p>
      </div>

      {/* Quick stat strip */}
      <div className="flex flex-wrap items-center gap-3 mb-5">
        {[
          { label: 'Supported Formats', value: '3', icon: FileText, color: 'blue' },
          { label: 'Export Types', value: '3', icon: CloudDownload, color: 'green' },
          { label: 'Max File Size', value: '50 MB', icon: Shield, color: 'amber' },
        ].map((s) => (
          <div key={s.label} className="flex items-center gap-2 bg-white border border-gray-100 rounded-lg px-3 py-2 shadow-sm">
            <div className={`w-7 h-7 rounded-md bg-${s.color}-50 flex items-center justify-center`}>
              <s.icon className={`w-3.5 h-3.5 text-${s.color}-600`} />
            </div>
            <div>
              <div className="text-sm font-bold text-gray-900 leading-tight">{s.value}</div>
              <div className="text-[10px] text-gray-400 leading-tight">{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Main 2-column grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

        {/* ========== IMPORT CARD ========== */}
        <div className="xbom-card xbom-card-hover overflow-hidden">
          {/* Card header */}
          <div className="px-5 py-3 border-b border-gray-100 bg-gradient-to-r from-blue-50/60 to-transparent flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-blue-100 flex items-center justify-center">
                <ArrowUpFromLine className="w-3.5 h-3.5 text-blue-600" />
              </div>
              <span className="text-sm font-semibold text-gray-800">Import BOM</span>
            </div>
            {selectedFile && (
              <button onClick={clearFile} className="text-gray-400 hover:text-red-500 transition-colors" title="Clear">
                <XCircle className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="p-5">
            <input
              ref={fileInputRef}
              type="file"
              accept=".xlsx,.xls,.json"
              className="hidden"
              onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFilePicked(f); }}
            />

            {/* Drop zone */}
            <div
              onClick={() => fileInputRef.current?.click()}
              onDragOver={onDragOver}
              onDragLeave={onDragLeave}
              onDrop={onDrop}
              className={`
                relative border-2 border-dashed rounded-xl p-6 text-center cursor-pointer
                transition-all duration-200 group
                ${dragActive
                  ? 'border-blue-500 bg-blue-50/80 scale-[1.01]'
                  : selectedFile
                    ? 'border-green-300 bg-green-50/40'
                    : 'border-gray-200 hover:border-blue-400 hover:bg-blue-50/30'}
              `}
            >
              {!selectedFile ? (
                <>
                  <div className="w-12 h-12 mx-auto mb-3 rounded-xl bg-gray-100 group-hover:bg-blue-100 flex items-center justify-center transition-colors">
                    <Upload className="w-5 h-5 text-gray-400 group-hover:text-blue-500 transition-colors" />
                  </div>
                  <p className="text-sm font-medium text-gray-700">
                    Click or drag & drop a file here
                  </p>
                  <p className="text-[11px] text-gray-400 mt-1">
                    Excel (.xlsx), CycloneDX (.json), or SPDX (.json)
                  </p>
                  <div className="flex items-center justify-center gap-3 mt-3">
                    {['XLSX', 'CycloneDX', 'SPDX'].map((f) => (
                      <span key={f} className="px-2 py-0.5 text-[10px] font-medium bg-gray-100 text-gray-500 rounded-full">
                        {f}
                      </span>
                    ))}
                  </div>
                </>
              ) : (
                <div className="flex items-center gap-3 text-left">
                  <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center shrink-0">
                    <FileSpreadsheet className="w-5 h-5 text-green-600" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-gray-800 truncate">{selectedFile.name}</p>
                    <p className="text-[11px] text-gray-400">{fmtSize(selectedFile.size)}</p>
                  </div>
                  {uploading && <Loader2 className="w-4 h-4 text-blue-500 animate-spin ml-auto shrink-0" />}
                </div>
              )}
            </div>

            {/* Status messages */}
            {importError && (
              <div className="mt-3 flex items-center gap-2 text-xs bg-red-50 text-red-700 p-2.5 rounded-lg border border-red-100">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" /> {importError}
              </div>
            )}
            {importStatus && (
              <div className="mt-3 flex items-center gap-2 text-xs bg-green-50 text-green-700 p-2.5 rounded-lg border border-green-100">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" /> {importStatus}
              </div>
            )}

            {/* Preview panel */}
            {preview && (
              <div className="mt-3 bg-gray-50 border border-gray-100 rounded-lg p-3 text-xs space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 text-gray-500" />
                    <span className="font-semibold text-gray-800">Detected: {preview.detected_type}</span>
                  </div>
                  <span className="inline-flex items-center gap-1 text-green-700 font-medium bg-green-50 px-2 py-0.5 rounded-full">
                    <CheckCircle2 className="w-3 h-3" /> {preview.valid_rows} valid rows
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleCommitImport}
                  disabled={uploading}
                  className="w-full mt-1 bg-blue-600 text-white py-2 rounded-lg text-xs font-semibold hover:bg-blue-700 disabled:opacity-50 transition-colors flex items-center justify-center gap-2"
                >
                  {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                  Commit Import to {selectedProjectId}
                </button>
              </div>
            )}
          </div>

          {/* Supported formats footer */}
          <div className="px-5 py-2.5 bg-gray-50/80 border-t border-gray-100 text-[10px] text-gray-400 flex items-center gap-1.5">
            <Clock className="w-3 h-3" />
            Supports SBOM & CBOM workbook templates · Last import: N/A
          </div>
        </div>

        {/* ========== EXPORT CARD ========== */}
        <div className="xbom-card xbom-card-hover overflow-hidden">
          {/* Card header */}
          <div className="px-5 py-3 border-b border-gray-100 bg-gradient-to-r from-green-50/60 to-transparent flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-green-100 flex items-center justify-center">
              <ArrowDownToLine className="w-3.5 h-3.5 text-green-600" />
            </div>
            <span className="text-sm font-semibold text-gray-800">Export BOM</span>
            <span className="ml-auto text-[10px] text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full font-medium">
              {selectedProjectId}
            </span>
          </div>

          <div className="p-5 space-y-3">
            {/* Export option cards */}
            {[
              {
                key: 'cdx',
                label: 'CycloneDX 1.6 JSON',
                desc: 'Full X-BOM with crypto properties, vulnerability data, and dependency graphs.',
                icon: FileJson,
                color: 'blue',
                badge: 'Recommended',
                onClick: exportCDX,
              },
              {
                key: 'spdx',
                label: 'SPDX 2.3 JSON',
                desc: 'Software component inventory with licensing information and package metadata.',
                icon: FileJson,
                color: 'emerald',
                badge: 'Standard',
                onClick: exportSPDX,
              },
              {
                key: 'excel',
                label: 'Enterprise Excel Workbook',
                desc: '41-column SBOM + 50-column CBOM + Cross-Reference Mapping sheets.',
                icon: FileSpreadsheet,
                color: 'amber',
                badge: 'Enterprise',
                isLink: true,
              },
            ].map((opt) => {
              const isLoading = exporting === opt.key;
              const inner = (
                <div className={`
                  flex items-start gap-3 p-3.5 rounded-xl border border-gray-100 cursor-pointer
                  transition-all duration-200 group
                  hover:border-${opt.color}-200 hover:bg-${opt.color}-50/30 hover:shadow-sm
                  ${isLoading ? 'opacity-60 pointer-events-none' : ''}
                `}>
                  <div className={`w-9 h-9 rounded-lg bg-${opt.color}-50 flex items-center justify-center shrink-0 group-hover:bg-${opt.color}-100 transition-colors`}>
                    {isLoading
                      ? <Loader2 className={`w-4 h-4 text-${opt.color}-600 animate-spin`} />
                      : <opt.icon className={`w-4 h-4 text-${opt.color}-600`} />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-gray-800">{opt.label}</span>
                      <span className={`text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-${opt.color}-100 text-${opt.color}-700`}>
                        {opt.badge}
                      </span>
                    </div>
                    <p className="text-[11px] text-gray-500 mt-0.5 leading-relaxed">{opt.desc}</p>
                  </div>
                  <Download className="w-4 h-4 text-gray-300 group-hover:text-gray-500 transition-colors mt-1 shrink-0" />
                </div>
              );

              if (opt.isLink) {
                return (
                  <a key={opt.key} href={`/api/v1/exports/excel?project_id=${selectedProjectId}`} className="block no-underline">
                    {inner}
                  </a>
                );
              }
              return (
                <button key={opt.key} type="button" onClick={opt.onClick} disabled={!!exporting} className="w-full text-left">
                  {inner}
                </button>
              );
            })}
          </div>

          {/* Footer */}
          <div className="px-5 py-2.5 bg-gray-50/80 border-t border-gray-100 text-[10px] text-gray-400 flex items-center gap-1.5">
            <Shield className="w-3 h-3" />
            All exports are generated from live project data · Signed with platform certificate
          </div>
        </div>
      </div>
    </div>
  );
}
