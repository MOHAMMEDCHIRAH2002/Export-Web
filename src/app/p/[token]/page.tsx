'use client';

import { useState, useEffect, use } from 'react';
import { publicApi } from '@/lib/api';
import { Shield, FileText, Download, ExternalLink, CheckCircle, Globe } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';

export default function PublicPassportPage({ params }: { params: Promise<{ token: string }> }) {
    const { token } = use(params);
    const [data, setData] = useState<any>(null);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        publicApi.getPassport(token)
            .then(res => setData(res.data))
            .catch(err => setError(err.response?.data?.error || 'Passport not found'))
            .finally(() => setLoading(false));
    }, [token]);

    if (loading) return (
        <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f8fafc' }}>
            <div className="animate-pulse" style={{ fontSize: 16, color: '#64748b' }}>Loading passport...</div>
        </div>
    );

    if (error) return (
        <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f8fafc' }}>
            <div style={{ textAlign: 'center' }}>
                <Shield size={48} color="#ef4444" style={{ marginBottom: 16 }} />
                <h1 style={{ fontSize: 24, fontWeight: 700, color: '#1e293b' }}>Passport Not Found</h1>
                <p style={{ color: '#64748b', marginTop: 8 }}>{error}</p>
            </div>
        </div>
    );

    const currentUrl = typeof window !== 'undefined' ? window.location.href : '';

    return (
        <div style={{ minHeight: '100vh', background: 'linear-gradient(180deg, #f0f4ff 0%, #f8fafc 100%)' }}>
            {/* Light Mode Header */}
            <header style={{ background: 'white', borderBottom: '1px solid #e2e8f0', padding: '16px 30px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <Shield size={24} color="#6366f1" />
                    <span style={{ fontSize: 16, fontWeight: 700, color: '#1e293b' }}>ExportShield</span>
                    <span style={{ fontSize: 12, color: '#94a3b8' }}>Product Passport</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, background: '#f0fdf4', padding: '6px 14px', borderRadius: 100, border: '1px solid #bbf7d0' }}>
                    <CheckCircle size={14} color="#22c55e" />
                    <span style={{ fontSize: 12, fontWeight: 600, color: '#166534' }}>Verified</span>
                </div>
            </header>

            <main style={{ maxWidth: 800, margin: '0 auto', padding: '30px 20px' }}>
                {/* Product Info */}
                <div style={{ background: 'white', borderRadius: 16, padding: 32, marginBottom: 20, boxShadow: '0 1px 3px rgba(0,0,0,0.08)', border: '1px solid #e2e8f0' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                                <Globe size={16} color="#6366f1" />
                                <span style={{ fontSize: 13, color: '#6366f1', fontWeight: 600 }}>{data.orgName}</span>
                            </div>
                            <h1 style={{ fontSize: 32, fontWeight: 800, color: '#0f172a', marginBottom: 8 }}>{data.productName}</h1>
                            <div style={{ display: 'flex', gap: 16, fontSize: 14, color: '#64748b' }}>
                                {data.sku && <span>SKU: {data.sku}</span>}
                                {data.category && <span> {data.category}</span>}
                                {data.originCountry && <span>📍 {data.originCountry}</span>}
                            </div>
                        </div>
                        <div style={{ background: 'white', padding: 12, borderRadius: 12, border: '2px solid #e2e8f0' }}>
                            <QRCodeSVG value={currentUrl} size={100} />
                        </div>
                    </div>
                </div>

                {/* Confirmed Fields */}
                {data.fields && data.fields.length > 0 && (
                    <div style={{ background: 'white', borderRadius: 16, padding: 32, marginBottom: 20, boxShadow: '0 1px 3px rgba(0,0,0,0.08)', border: '1px solid #e2e8f0' }}>
                        <h2 style={{ fontSize: 18, fontWeight: 700, color: '#0f172a', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
                            <CheckCircle size={18} color="#22c55e" /> Product Data
                        </h2>
                        <div style={{ display: 'grid', gap: 12 }}>
                            {data.fields.map((f: any, i: number) => {
                                let val = f.valueJson;
                                try { val = JSON.parse(f.valueJson); if (typeof val === 'object') val = JSON.stringify(val, null, 2); } catch { }
                                return (
                                    <div key={i} style={{ display: 'flex', padding: '12px 16px', background: '#f8fafc', borderRadius: 10, borderLeft: '3px solid #6366f1' }}>
                                        <span style={{ flex: '0 0 200px', fontSize: 13, fontWeight: 600, color: '#475569', textTransform: 'capitalize' }}>{f.key.replace(/_/g, ' ')}</span>
                                        <span style={{ fontSize: 14, color: '#1e293b', whiteSpace: 'pre-wrap' }}>{val || '—'}</span>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}

                {/* Documents */}
                {data.documents && data.documents.length > 0 && (
                    <div style={{ background: 'white', borderRadius: 16, padding: 32, marginBottom: 20, boxShadow: '0 1px 3px rgba(0,0,0,0.08)', border: '1px solid #e2e8f0' }}>
                        <h2 style={{ fontSize: 18, fontWeight: 700, color: '#0f172a', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
                            <FileText size={18} color="#6366f1" /> Supporting Documents
                        </h2>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                            {data.documents.map((d: any, i: number) => (
                                <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', background: '#f8fafc', borderRadius: 10 }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                        <FileText size={16} color="#6366f1" />
                                        <span style={{ fontSize: 14, fontWeight: 500, color: '#1e293b' }}>{d.filename}</span>
                                        <span style={{ fontSize: 12, color: '#94a3b8' }}>({(d.size / 1024).toFixed(1)} KB)</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Footer */}
                <div style={{ textAlign: 'center', padding: '20px 0', fontSize: 12, color: '#94a3b8' }}>
                    <p>Generated on {new Date(data.generatedAt).toLocaleDateString()} by ExportShield</p>
                    <p>This passport was created and verified by {data.orgName}</p>
                </div>
            </main>
        </div>
    );
}
