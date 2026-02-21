'use client';

import { useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { useRouter } from 'next/navigation';
import { Shield, Mail, Lock, User, Building2 } from 'lucide-react';
import Link from 'next/link';

export default function RegisterPage() {
    const { register } = useAuth();
    const router = useRouter();
    const [form, setForm] = useState({ email: '', password: '', fullName: '', orgName: '' });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            await register(form.email, form.password, form.fullName, form.orgName);
            router.push('/dashboard');
        } catch (err: any) {
            setError(err.response?.data?.error || 'Registration failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'radial-gradient(ellipse at top, #111128 0%, #0a0a1a 70%)' }}>
            <div className="card animate-fade-in" style={{ width: 420, padding: 40 }}>
                <div style={{ textAlign: 'center', marginBottom: 32 }}>
                    <Shield size={40} color="#6366f1" style={{ marginBottom: 10 }} />
                    <h1 style={{ fontSize: 24, fontWeight: 700 }}>Create Account</h1>
                    <p style={{ color: '#94a3b8', fontSize: 14 }}>Start generating product passports</p>
                </div>

                {error && <div style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 8, padding: '10px 14px', marginBottom: 20, color: '#ef4444', fontSize: 13 }}>{error}</div>}

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                    <div>
                        <label className="label"><User size={12} style={{ display: 'inline', marginRight: 6 }} />Full Name</label>
                        <input className="input" value={form.fullName} onChange={e => setForm({ ...form, fullName: e.target.value })} placeholder="John Doe" required />
                    </div>
                    <div>
                        <label className="label"><Building2 size={12} style={{ display: 'inline', marginRight: 6 }} />Organization Name</label>
                        <input className="input" value={form.orgName} onChange={e => setForm({ ...form, orgName: e.target.value })} placeholder="Your Company" required />
                    </div>
                    <div>
                        <label className="label"><Mail size={12} style={{ display: 'inline', marginRight: 6 }} />Email</label>
                        <input className="input" type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="you@company.com" required />
                    </div>
                    <div>
                        <label className="label"><Lock size={12} style={{ display: 'inline', marginRight: 6 }} />Password</label>
                        <input className="input" type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} placeholder="••••••••" required minLength={6} />
                    </div>
                    <button className="btn btn-primary" type="submit" disabled={loading} style={{ width: '100%', justifyContent: 'center', marginTop: 8 }}>
                        {loading ? 'Creating...' : 'Create Account'}
                    </button>
                </form>

                <p style={{ textAlign: 'center', marginTop: 24, fontSize: 13, color: '#94a3b8' }}>
                    Already have an account? <Link href="/login" style={{ color: '#818cf8', textDecoration: 'none', fontWeight: 600 }}>Sign In</Link>
                </p>
            </div>
        </div>
    );
}
