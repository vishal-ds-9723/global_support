import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Tags, ArrowRight } from 'lucide-react';

const Settings = () => {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        axios.get('/api/client-document-categories')
            .then((res) => setCategories(res.data.data || []))
            .catch(() => {})
            .finally(() => setLoading(false));
    }, []);

    const activeCount = categories.filter(c => c.is_active).length;

    return (
        <div style={{ width: '100%', paddingBottom: '2rem' }}>
            <div style={{ marginBottom: '1.5rem' }}>
                <h1 style={{ margin: 0, fontSize: '1.65rem', fontWeight: 600, color: '#0f172a' }}>Settings</h1>
                <p style={{ margin: '4px 0 0', fontSize: '0.88rem', color: '#64748b' }}>
                    Configure platform preferences and document management options.
                </p>
            </div>

            <div
                style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
                    gap: '1rem',
                }}
            >
                <Link
                    to="/settings/categories"
                    style={{
                        textDecoration: 'none',
                        textAlign: 'left',
                        background: '#ffffff',
                        borderRadius: '12px',
                        border: '1px solid #e2e8f0',
                        padding: '1.25rem 1.35rem',
                        boxShadow: '0 1px 3px rgba(15, 23, 42, 0.04)',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        gap: '1rem',
                        transition: 'border-color 150ms ease, box-shadow 150ms ease',
                    }}
                    onMouseEnter={(e) => {
                        e.currentTarget.style.borderColor = '#93c5fd';
                        e.currentTarget.style.boxShadow = '0 4px 12px rgba(15, 23, 42, 0.06)';
                    }}
                    onMouseLeave={(e) => {
                        e.currentTarget.style.borderColor = '#e2e8f0';
                        e.currentTarget.style.boxShadow = '0 1px 3px rgba(15, 23, 42, 0.04)';
                    }}
                >
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.85rem' }}>
                        <div style={{ width: '40px', height: '40px', borderRadius: '10px', backgroundColor: '#eff6ff', border: '1px solid #bfdbfe', color: '#1d4ed8', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                            <Tags size={19} />
                        </div>
                        <div style={{ minWidth: 0 }}>
                            <h2 style={{ margin: 0, fontSize: '1.02rem', fontWeight: 600, color: '#0f172a' }}>Manage Categories</h2>
                            <p style={{ margin: '4px 0 0', fontSize: '0.82rem', color: '#64748b', lineHeight: 1.45 }}>
                                Create, rename, activate, or remove document categories used in client uploads.
                            </p>
                        </div>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '0.75rem', borderTop: '1px solid #f1f5f9', width: '100%' }}>
                        <span style={{ fontSize: '0.78rem', fontWeight: 500, color: '#475569' }}>
                            {loading ? 'Loading...' : `${activeCount} active · ${categories.length} total`}
                        </span>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '0.8rem', fontWeight: 600, color: '#1d4ed8' }}>
                            <span>Manage</span>
                            <ArrowRight size={14} />
                        </span>
                    </div>
                </Link>
            </div>
        </div>
    );
};

export default Settings;
