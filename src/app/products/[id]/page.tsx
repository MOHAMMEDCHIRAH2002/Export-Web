'use client';

import { useState, useEffect, useCallback, use } from 'react';
import { useAuth } from '@/lib/auth-context';
import { productsApi, documentsApi, extractionApi, passportsApi, exportsApi } from '@/lib/api';
import { useRouter } from 'next/navigation';
import { Shield, ArrowLeft, Upload, Play, FileText, CheckCircle, XCircle, Edit3, QrCode, Download, Link2, Eye, Loader, RefreshCw, ExternalLink, Trash2 } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';

export default function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const { user, org } = useAuth();
    const router = useRouter();
    const [product, setProduct] = useState<any>(null);
    const [tab, setTab] = useState<'documents' | 'extraction' | 'passport' | 'export'>('documents');
    const [documents, setDocuments] = useState<any[]>([]);
    const [fields, setFields] = useState<any[]>([]);
    const [jobs, setJobs] = useState<any[]>([]);
    const [passport, setPassport] = useState<any>(null);
    const [exports, setExports] = useState<any[]>([]);
    const [uploading, setUploading] = useState(false);
    const [extracting, setExtracting] = useState(false);
    const [editField, setEditField] = useState<string | null>(null);
    const [editValue, setEditValue] = useState('');

    const loadProduct = useCallback(async () => { try { const r = await productsApi.get(id); setProduct(r.data); } catch { } }, [id]);
    const loadDocs = useCallback(async () => { try { const r = await documentsApi.list(id); setDocuments(r.data); } catch { } }, [id]);
    const loadFields = useCallback(async () => { try { const r = await extractionApi.getFields(id); setFields(r.data); } catch { } }, [id]);
    const loadJobs = useCallback(async () => { try { const r = await extractionApi.getStatus(id); setJobs(r.data); } catch { } }, [id]);
    const loadPassport = useCallback(async () => { try { const r = await passportsApi.get(id); setPassport(r.data); } catch { } }, [id]);
    const loadExports = useCallback(async () => { try { const r = await exportsApi.list(id); setExports(r.data); } catch { } }, [id]);

    useEffect(() => { loadProduct(); loadDocs(); loadFields(); loadJobs(); loadPassport(); loadExports(); }, [loadProduct, loadDocs, loadFields, loadJobs, loadPassport, loadExports]);

    // Poll for job status
    useEffect(() => {
        const hasActive = jobs.some(j => j.status === 'queued' || j.status === 'running');
        if (!hasActive) return;
        const int = setInterval(() => { loadJobs(); loadFields(); loadDocs(); }, 3000);
        return () => clearInterval(int);
    }, [jobs, loadJobs, loadFields, loadDocs]);

    const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (!files) return;
        setUploading(true);
        for (const file of Array.from(files)) {
            try { await documentsApi.upload(id, file); } catch { }
        }
        setUploading(false);
        loadDocs();
        loadProduct();
    };

    const handleRunExtraction = async () => {
        setExtracting(true);
        try { await extractionApi.run(id); await loadJobs(); setTab('extraction'); } catch { } finally { setExtracting(false); }
    };

    const handleConfirm = async (fieldId: string) => {
        await extractionApi.updateField(id, fieldId, { status: 'confirmed' });
        loadFields();
    };

    const handleEditSave = async (fieldId: string) => {
        await extractionApi.updateField(id, fieldId, { valueJson: JSON.stringify(editValue) });
        setEditField(null);
        loadFields();
    };

    const handleGeneratePassport = async () => {
        await passportsApi.generate(id);
        loadPassport();
    };

    const handleRevokePassport = async () => {
        await passportsApi.revoke(id);
        setPassport(null);
        loadPassport();
    };

    const handleGenerateExport = async () => {
        await exportsApi.generate(id);
        loadJobs();
        loadExports();
    };

    const handleDownloadDoc = async (docId: string) => {
        const res = await documentsApi.getDownloadUrl(id, docId);
        window.open(res.data.url, '_blank');
    };

    const handleDownloadExport = async (exportId: string) => {
        const res = await exportsApi.getDownloadUrl(id, exportId);
        window.open(res.data.url, '_blank');
    };

    const handleDeleteDoc = async (docId: string) => {
        if (confirm('Delete this document?')) { await documentsApi.delete(id, docId); loadDocs(); }
    };

    if (!product) return <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Loader className="animate-spin" size={24} /></div>;

    const tabs: { key: 'documents' | 'extraction' | 'passport' | 'export'; label: string; icon: any; count?: number }[] = [
        { key: 'documents', label: 'Documents', icon: FileText, count: documents.length },
        { key: 'extraction', label: 'Extraction', icon: Play, count: fields.length },
        { key: 'passport', label: 'Passport', icon: QrCode },
        { key: 'export', label: 'Export', icon: Download, count: exports.length },
    ];

    return (
        <div style={{ minHeight: '100vh' }}>
            {/* Header */}
            <header style={{ background: 'var(--bg-card)', borderBottom: '1px solid var(--border-color)', padding: '12px 30px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'sticky', top: 0, zIndex: 10 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <button className="btn btn-secondary btn-sm" onClick={() => router.push('/dashboard')}><ArrowLeft size={14} /> Back</button>
                    <Shield size={20} color="#6366f1" />
                    <span style={{ fontSize: 15, fontWeight: 600 }}>{product.name}</span>
                    {product.sku && <span style={{ fontSize: 12, color: '#94a3b8' }}>({product.sku})</span>}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 12, color: '#94a3b8' }}>
                    {product.category && <span className="badge badge-uploaded">{product.category}</span>}
                    {product.originCountry && <span>{product.originCountry}</span>}
                </div>
            </header>

            <main style={{ maxWidth: 1100, margin: '0 auto', padding: '24px 30px' }}>
                {/* Tabs */}
                <div style={{ display: 'flex', gap: 4, marginBottom: 24, borderBottom: '1px solid var(--border-color)', paddingBottom: 0 }}>
                    {tabs.map(t => (
                        <button key={t.key} onClick={() => setTab(t.key)} style={{
                            display: 'flex', alignItems: 'center', gap: 6, padding: '10px 18px', fontSize: 13, fontWeight: 600,
                            background: tab === t.key ? 'var(--accent-primary)' : 'transparent',
                            color: tab === t.key ? 'white' : '#94a3b8',
                            border: 'none', borderRadius: '8px 8px 0 0', cursor: 'pointer', transition: 'all 0.2s'
                        }}>
                            <t.icon size={14} /> {t.label} {t.count !== undefined && <span style={{ background: 'rgba(255,255,255,0.2)', borderRadius: 100, padding: '1px 8px', fontSize: 11 }}>{t.count}</span>}
                        </button>
                    ))}
                </div>

                {/* DOCUMENTS TAB */}
                {tab === 'documents' && (
                    <div className="animate-fade-in">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                            <h2 style={{ fontSize: 20, fontWeight: 700 }}>Documents</h2>
                            <div style={{ display: 'flex', gap: 8 }}>
                                <label className="btn btn-primary" style={{ cursor: 'pointer' }}>
                                    <Upload size={14} /> {uploading ? 'Uploading...' : 'Upload Files'}
                                    <input type="file" multiple accept=".pdf,.xlsx,.xls,.png,.jpg,.jpeg,.tiff" onChange={handleUpload} style={{ display: 'none' }} />
                                </label>
                                {documents.length > 0 && (
                                    <button className="btn btn-success" onClick={handleRunExtraction} disabled={extracting}>
                                        <Play size={14} /> {extracting ? 'Starting...' : 'Run Extraction'}
                                    </button>
                                )}
                            </div>
                        </div>

                        {documents.length === 0 ? (
                            <div className="card" style={{ textAlign: 'center', padding: 60 }}>
                                <Upload size={40} color="#2d2d5e" style={{ marginBottom: 16 }} />
                                <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 8 }}>No documents uploaded</h3>
                                <p style={{ color: '#94a3b8', fontSize: 13 }}>Upload PDFs, Excel files, or images to start extraction</p>
                            </div>
                        ) : (
                            <table className="table">
                                <thead><tr><th>File</th><th>Size</th><th>Status</th><th>Date</th><th></th></tr></thead>
                                <tbody>
                                    {documents.map(d => (
                                        <tr key={d.id}>
                                            <td style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                                <FileText size={16} color="#6366f1" />
                                                <span style={{ fontWeight: 500 }}>{d.filename}</span>
                                            </td>
                                            <td style={{ color: '#94a3b8', fontSize: 13 }}>{(d.size / 1024).toFixed(1)} KB</td>
                                            <td><span className={`badge badge-${d.status}`}>{d.status}</span></td>
                                            <td style={{ color: '#94a3b8', fontSize: 13 }}>{new Date(d.createdAt).toLocaleDateString()}</td>
                                            <td>
                                                <div style={{ display: 'flex', gap: 4 }}>
                                                    <button className="btn btn-secondary btn-sm" onClick={() => handleDownloadDoc(d.id)}><Download size={12} /></button>
                                                    <button className="btn btn-danger btn-sm" onClick={() => handleDeleteDoc(d.id)}><Trash2 size={12} /></button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                )}

                {/* EXTRACTION TAB */}
                {tab === 'extraction' && (
                    <div className="animate-fade-in">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                            <h2 style={{ fontSize: 20, fontWeight: 700 }}>Extracted Fields</h2>
                            <button className="btn btn-secondary btn-sm" onClick={() => { loadJobs(); loadFields(); }}><RefreshCw size={12} /> Refresh</button>
                        </div>

                        {/* Jobs Status */}
                        {jobs.length > 0 && (
                            <div className="card" style={{ marginBottom: 20, padding: 16 }}>
                                <h3 style={{ fontSize: 13, fontWeight: 600, marginBottom: 10, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: 0.5 }}>Processing Jobs</h3>
                                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                                    {jobs.slice(0, 10).map(j => (
                                        <div key={j.id} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 12px', background: 'var(--bg-secondary)', borderRadius: 8, fontSize: 12 }}>
                                            {j.status === 'running' && <Loader size={12} className="animate-spin" />}
                                            {j.status === 'succeeded' && <CheckCircle size={12} color="#22c55e" />}
                                            {j.status === 'failed' && <XCircle size={12} color="#ef4444" />}
                                            {j.status === 'queued' && <Loader size={12} color="#f59e0b" />}
                                            <span>{j.jobType.replace(/_/g, ' ')}</span>
                                            <span className={`badge badge-${j.status === 'succeeded' ? 'ready' : j.status === 'failed' ? 'failed' : 'processing'}`}>{j.status}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Fields */}
                        {fields.length === 0 ? (
                            <div className="card" style={{ textAlign: 'center', padding: 60 }}>
                                <Play size={40} color="#2d2d5e" style={{ marginBottom: 16 }} />
                                <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 8 }}>No extracted fields yet</h3>
                                <p style={{ color: '#94a3b8', fontSize: 13 }}>Upload documents and run extraction to see AI-extracted fields</p>
                            </div>
                        ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                                {fields.map(f => {
                                    let displayValue = f.valueJson;
                                    try { displayValue = JSON.parse(f.valueJson); if (typeof displayValue === 'object') displayValue = JSON.stringify(displayValue, null, 2); } catch { }

                                    return (
                                        <div key={f.id} className="card" style={{ padding: '14px 18px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderLeft: `3px solid ${f.status === 'confirmed' ? '#22c55e' : f.confidence && f.confidence < 0.5 ? '#ef4444' : f.confidence && f.confidence < 0.8 ? '#f59e0b' : '#6366f1'}` }}>
                                            <div style={{ flex: 1, minWidth: 0 }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                                                    <span style={{ fontSize: 13, fontWeight: 700, textTransform: 'capitalize' }}>{f.key.replace(/_/g, ' ')}</span>
                                                    <span className={`badge badge-${f.status}`}>{f.status}</span>
                                                    {f.confidence && <span style={{ fontSize: 11, color: '#94a3b8' }}>({(f.confidence * 100).toFixed(0)}%)</span>}
                                                </div>
                                                {editField === f.id ? (
                                                    <div style={{ display: 'flex', gap: 8, marginTop: 6 }}>
                                                        <input className="input" style={{ flex: 1 }} value={editValue} onChange={e => setEditValue(e.target.value)} />
                                                        <button className="btn btn-primary btn-sm" onClick={() => handleEditSave(f.id)}>Save</button>
                                                        <button className="btn btn-secondary btn-sm" onClick={() => setEditField(null)}>Cancel</button>
                                                    </div>
                                                ) : (
                                                    <p style={{ fontSize: 14, color: '#e2e8f0', whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>{displayValue || <span style={{ color: '#64748b', fontStyle: 'italic' }}>No value</span>}</p>
                                                )}
                                                {f.sourceExcerpt && <p style={{ fontSize: 11, color: '#64748b', marginTop: 4, fontStyle: 'italic' }}>Source: {f.sourceExcerpt.slice(0, 120)}</p>}
                                            </div>
                                            <div style={{ display: 'flex', gap: 6, marginLeft: 12 }}>
                                                <button className="btn btn-secondary btn-sm" onClick={() => { setEditField(f.id); setEditValue(displayValue || ''); }}><Edit3 size={12} /></button>
                                                {f.status !== 'confirmed' && <button className="btn btn-success btn-sm" onClick={() => handleConfirm(f.id)}><CheckCircle size={12} /> Confirm</button>}
                                            </div>
                                        </div>
                                    );
                                })}
                                <div style={{ display: 'flex', gap: 10, marginTop: 10 }}>
                                    <button className="btn btn-success" onClick={() => fields.filter(f => f.status === 'draft').forEach(f => handleConfirm(f.id))}>
                                        <CheckCircle size={14} /> Confirm All
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* PASSPORT TAB */}
                {tab === 'passport' && (
                    <div className="animate-fade-in">
                        <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 20 }}>Product Passport</h2>

                        {passport ? (
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
                                <div className="card" style={{ padding: 24 }}>
                                    <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 16 }}>Passport Link</h3>
                                    <div style={{ background: 'var(--bg-secondary)', borderRadius: 8, padding: '12px 14px', fontSize: 13, wordBreak: 'break-all', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
                                        <Link2 size={14} color="#6366f1" />
                                        <span>{passport.publicUrl}</span>
                                    </div>
                                    <div style={{ display: 'flex', gap: 8 }}>
                                        <button className="btn btn-primary btn-sm" onClick={() => window.open(passport.publicUrl.replace('localhost:5000', 'localhost:3000').replace('/api/passport/', '/p/'), '_blank')}>
                                            <ExternalLink size={12} /> Open Page
                                        </button>
                                        <button className="btn btn-secondary btn-sm" onClick={() => navigator.clipboard.writeText(passport.publicUrl.replace('localhost:5000', 'localhost:3000').replace('/api/passport/', '/p/'))}>
                                            Copy Link
                                        </button>
                                        <button className="btn btn-danger btn-sm" onClick={handleRevokePassport}>Revoke</button>
                                    </div>
                                    <p style={{ fontSize: 11, color: '#94a3b8', marginTop: 10 }}>Generated: {new Date(passport.generatedAt).toLocaleString()}</p>
                                </div>

                                <div className="card" style={{ padding: 24, textAlign: 'center' }}>
                                    <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 16 }}>QR Code</h3>
                                    <div style={{ background: 'white', display: 'inline-block', padding: 16, borderRadius: 12 }}>
                                        <QRCodeSVG value={passport.publicUrl.replace('localhost:5000', 'localhost:3000').replace('/api/passport/', '/p/')} size={180} />
                                    </div>
                                    <p style={{ fontSize: 11, color: '#94a3b8', marginTop: 12 }}>Scan to view passport</p>
                                </div>
                            </div>
                        ) : (
                            <div className="card" style={{ textAlign: 'center', padding: 60 }}>
                                <QrCode size={48} color="#2d2d5e" style={{ marginBottom: 16 }} />
                                <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 8 }}>No passport generated</h3>
                                <p style={{ color: '#94a3b8', fontSize: 13, marginBottom: 20 }}>Generate a public passport link and QR code for this product</p>
                                <button className="btn btn-primary" onClick={handleGeneratePassport}>
                                    <QrCode size={14} /> Generate Passport
                                </button>
                            </div>
                        )}
                    </div>
                )}

                {/* EXPORT TAB */}
                {tab === 'export' && (
                    <div className="animate-fade-in">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                            <h2 style={{ fontSize: 20, fontWeight: 700 }}>PDF Pack Export</h2>
                            <button className="btn btn-primary" onClick={handleGenerateExport}>
                                <Download size={14} /> Generate PDF Pack
                            </button>
                        </div>

                        {exports.length === 0 ? (
                            <div className="card" style={{ textAlign: 'center', padding: 60 }}>
                                <Download size={48} color="#2d2d5e" style={{ marginBottom: 16 }} />
                                <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 8 }}>No exports yet</h3>
                                <p style={{ color: '#94a3b8', fontSize: 13 }}>Generate a PDF pack containing product summary, confirmed fields, and document list</p>
                            </div>
                        ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                                {exports.map(ex => (
                                    <div key={ex.id} className="card" style={{ padding: '14px 18px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                            <FileText size={20} color="#6366f1" />
                                            <div>
                                                <p style={{ fontSize: 14, fontWeight: 600 }}>PDF Pack</p>
                                                <p style={{ fontSize: 12, color: '#94a3b8' }}>{new Date(ex.createdAt).toLocaleString()}</p>
                                            </div>
                                        </div>
                                        <button className="btn btn-primary btn-sm" onClick={() => handleDownloadExport(ex.id)}>
                                            <Download size={12} /> Download
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </main>
        </div>
    );
}
