'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/lib/auth-context';
import { productsApi } from '@/lib/api';
import { useRouter } from 'next/navigation';
import { Shield, Plus, Package, ChevronRight, LogOut, FileText, Search } from 'lucide-react';

export default function DashboardPage() {
    const { user, org, logout, loading: authLoading } = useAuth();
    const router = useRouter();
    const [products, setProducts] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [showCreate, setShowCreate] = useState(false);
    const [newProduct, setNewProduct] = useState({ name: '', sku: '', category: '', originCountry: '' });
    const [search, setSearch] = useState('');

    useEffect(() => {
        if (!authLoading && !user) router.push('/login');
    }, [user, authLoading, router]);

    useEffect(() => {
        if (user) loadProducts();
    }, [user]);

    const loadProducts = async () => {
        try {
            const res = await productsApi.list();
            setProducts(res.data);
        } catch (e) { } finally { setLoading(false); }
    };

    const createProduct = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await productsApi.create(newProduct);
            setShowCreate(false);
            setNewProduct({ name: '', sku: '', category: '', originCountry: '' });
            loadProducts();
        } catch (e) { }
    };

    const filtered = products.filter(p =>
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.sku?.toLowerCase().includes(search.toLowerCase())
    );

    if (authLoading) return <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><div className="animate-pulse" style={{ fontSize: 18 }}>Loading...</div></div>;

    return (
        <div style={{ minHeight: '100vh' }}>
            {/* Header */}
            <header style={{ background: 'var(--bg-card)', borderBottom: '1px solid var(--border-color)', padding: '12px 30px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'sticky', top: 0, zIndex: 10, backdropFilter: 'blur(20px)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer' }} onClick={() => router.push('/dashboard')}>
                    <Shield size={24} color="#6366f1" />
                    <span style={{ fontSize: 16, fontWeight: 700 }}>ExportShield</span>
                    {org && <span style={{ fontSize: 12, color: '#94a3b8', marginLeft: 8 }}>— {org.name}</span>}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                    <span style={{ fontSize: 13, color: '#94a3b8' }}>{user?.fullName}</span>
                    <span className="badge badge-uploaded" style={{ fontSize: 10 }}>{user?.role}</span>
                    <button className="btn btn-secondary btn-sm" onClick={() => { logout(); router.push('/login'); }}>
                        <LogOut size={14} /> Sign Out
                    </button>
                </div>
            </header>

            {/* Content */}
            <main style={{ maxWidth: 1100, margin: '0 auto', padding: '30px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
                    <div>
                        <h1 style={{ fontSize: 28, fontWeight: 800 }}>Products</h1>
                        <p style={{ color: '#94a3b8', fontSize: 14 }}>Manage your product passports</p>
                    </div>
                    <button className="btn btn-primary" onClick={() => setShowCreate(true)}>
                        <Plus size={16} /> New Product
                    </button>
                </div>

                {/* Search */}
                <div style={{ position: 'relative', marginBottom: 20 }}>
                    <Search size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                    <input className="input" style={{ paddingLeft: 40 }} placeholder="Search products..." value={search} onChange={e => setSearch(e.target.value)} />
                </div>

                {/* Create Modal */}
                {showCreate && (
                    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50 }} onClick={(e) => e.target === e.currentTarget && setShowCreate(false)}>
                        <div className="card animate-fade-in" style={{ width: 480, padding: 32 }}>
                            <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 20 }}>Create Product</h2>
                            <form onSubmit={createProduct} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                                <div>
                                    <label className="label">Product Name *</label>
                                    <input className="input" value={newProduct.name} onChange={e => setNewProduct({ ...newProduct, name: e.target.value })} placeholder="e.g. Organic Cotton T-Shirt" required />
                                </div>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                                    <div>
                                        <label className="label">SKU</label>
                                        <input className="input" value={newProduct.sku} onChange={e => setNewProduct({ ...newProduct, sku: e.target.value })} placeholder="e.g. SKU-001" />
                                    </div>
                                    <div>
                                        <label className="label">Category</label>
                                        <input className="input" value={newProduct.category} onChange={e => setNewProduct({ ...newProduct, category: e.target.value })} placeholder="e.g. Textile" />
                                    </div>
                                </div>
                                <div>
                                    <label className="label">Origin Country</label>
                                    <input className="input" value={newProduct.originCountry} onChange={e => setNewProduct({ ...newProduct, originCountry: e.target.value })} placeholder="e.g. Morocco" />
                                </div>
                                <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
                                    <button className="btn btn-primary" type="submit" style={{ flex: 1, justifyContent: 'center' }}>Create</button>
                                    <button className="btn btn-secondary" type="button" onClick={() => setShowCreate(false)} style={{ flex: 1, justifyContent: 'center' }}>Cancel</button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {/* Product List */}
                {loading ? (
                    <div className="animate-pulse" style={{ textAlign: 'center', padding: 60, color: '#94a3b8' }}>Loading products...</div>
                ) : filtered.length === 0 ? (
                    <div className="card" style={{ textAlign: 'center', padding: 60 }}>
                        <Package size={48} color="#2d2d5e" style={{ marginBottom: 16 }} />
                        <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 8 }}>No products yet</h3>
                        <p style={{ color: '#94a3b8', fontSize: 14, marginBottom: 20 }}>Create your first product to get started</p>
                        <button className="btn btn-primary" onClick={() => setShowCreate(true)}>
                            <Plus size={16} /> Create Product
                        </button>
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                        {filtered.map(p => (
                            <div key={p.id} className="card" style={{ padding: '16px 20px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'space-between', transition: 'all 0.2s' }} onClick={() => router.push(`/products/${p.id}`)}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                                    <div style={{ width: 42, height: 42, borderRadius: 10, background: 'linear-gradient(135deg, rgba(99,102,241,0.2), rgba(129,140,248,0.1))', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                        <Package size={20} color="#6366f1" />
                                    </div>
                                    <div>
                                        <h3 style={{ fontSize: 15, fontWeight: 600 }}>{p.name}</h3>
                                        <div style={{ display: 'flex', gap: 12, fontSize: 12, color: '#94a3b8', marginTop: 2 }}>
                                            {p.sku && <span>SKU: {p.sku}</span>}
                                            {p.category && <span>• {p.category}</span>}
                                            {p.originCountry && <span>• {p.originCountry}</span>}
                                        </div>
                                    </div>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#94a3b8' }}>
                                        <FileText size={14} /> {p.documentCount} docs
                                    </div>
                                    {p.extractionStatus && <span className={`badge badge-${p.extractionStatus}`}>{p.extractionStatus}</span>}
                                    <ChevronRight size={16} color="#94a3b8" />
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </main>
        </div>
    );
}
