'use client';

import { useAuth } from '@/lib/auth-context';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Shield, ArrowRight, FileText, QrCode, Globe } from 'lucide-react';

export default function HomePage() {
  const { user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (user) router.push('/dashboard');
  }, [user, router]);

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '40px', background: 'radial-gradient(ellipse at top, #111128 0%, #0a0a1a 70%)' }}>
      <div style={{ textAlign: 'center', maxWidth: 700 }} className="animate-fade-in">
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 12, background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.2)', borderRadius: 100, padding: '8px 20px', marginBottom: 30 }}>
          <Shield size={20} color="#6366f1" />
          <span style={{ fontSize: 14, fontWeight: 600, color: '#818cf8' }}>ExportShield</span>
        </div>

        <h1 style={{ fontSize: 48, fontWeight: 800, lineHeight: 1.1, marginBottom: 20, background: 'linear-gradient(135deg, #f1f5f9, #818cf8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          Product Passports,<br />Powered by AI
        </h1>

        <p style={{ fontSize: 18, color: '#94a3b8', maxWidth: 500, margin: '0 auto 40px', lineHeight: 1.7 }}>
          Upload your product documents. AI extracts the data. Share a beautiful, verifiable passport with EU buyers in minutes.
        </p>

        <div style={{ display: 'flex', gap: 16, justifyContent: 'center', marginBottom: 60 }}>
          <button className="btn btn-primary" style={{ padding: '14px 32px', fontSize: 16 }} onClick={() => router.push('/register')}>
            Get Started <ArrowRight size={18} />
          </button>
          <button className="btn btn-secondary" style={{ padding: '14px 32px', fontSize: 16 }} onClick={() => router.push('/login')}>
            Sign In
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20 }}>
          {[
            { icon: FileText, title: 'AI Extraction', desc: 'Upload PDFs & Excel — AI extracts product fields automatically' },
            { icon: QrCode, title: 'QR Passports', desc: 'Generate shareable passport pages with QR codes' },
            { icon: Globe, title: 'EU Ready', desc: 'Clean product dossiers ready for EU buyers' },
          ].map((f, i) => (
            <div key={i} className="card" style={{ textAlign: 'center', padding: 24 }}>
              <f.icon size={28} color="#6366f1" style={{ marginBottom: 12 }} />
              <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 6 }}>{f.title}</h3>
              <p style={{ fontSize: 13, color: '#94a3b8', lineHeight: 1.5 }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
