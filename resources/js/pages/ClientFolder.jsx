import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { ArrowLeft, Folder, FolderOpen, Search, RefreshCw } from 'lucide-react';
import { cardStyle, inputStyle, badgeStyle, errorMessage } from '../components/ui';
import { downloadOrPreviewClientDoc, ClientDocumentsTable, DocumentPreviewModal } from '../components/ClientDocHelpers';
import { getAuthUser } from '../auth';

const ClientFolder = () => {
    const { id } = useParams();
    const authUser = getAuthUser();
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [syncing, setSyncing] = useState(false);
    const [selectedMonth, setSelectedMonth] = useState('all'); // 'all' | 'YYYY-MM'
    const [selectedCategory, setSelectedCategory] = useState('All');
    const [search, setSearch] = useState('');
    const [busyAction, setBusyAction] = useState(null);
    const [previewDoc, setPreviewDoc] = useState(null);
    const [newDocIds, setNewDocIds] = useState(() => new Set());
    const knownDocIdsRef = useRef(null);

    const loadFolder = useCallback(async (silent = false) => {
        if (silent) {
            setSyncing(true);
        } else {
            setLoading(true);
        }
        try {
            const res = await axios.get(`/api/clients/${id}`);
            const payload = res.data.data;
            setData(payload);

            const allIds = new Set(
                (payload.folders || []).flatMap(f => (f.documents || []).map(d => d.id))
            );
            if (silent && knownDocIdsRef.current) {
                const added = [...allIds].filter(docId => !knownDocIdsRef.current.has(docId));
                if (added.length > 0) {
                    setNewDocIds(prev => new Set([...prev, ...added]));
                    setTimeout(() => {
                        setNewDocIds(prev => {
                            const next = new Set(prev);
                            added.forEach(docId => next.delete(docId));
                            return next;
                        });
                    }, 8000);
                }
            }
            knownDocIdsRef.current = allIds;
        } catch (err) {
            if (!silent) {
                alert(errorMessage(err, 'Failed to load client folder.'));
            }
        } finally {
            setLoading(false);
            setSyncing(false);
        }
    }, [id]);

    useEffect(() => {
        knownDocIdsRef.current = null;
        loadFolder(false);

        const interval = setInterval(() => {
            if (document.visibilityState === 'visible') {
                loadFolder(true);
            }
        }, 5000);

        const onFocusOrVisible = () => {
            if (document.visibilityState === 'visible') {
                loadFolder(true);
            }
        };

        window.addEventListener('focus', onFocusOrVisible);
        document.addEventListener('visibilitychange', onFocusOrVisible);

        return () => {
            clearInterval(interval);
            window.removeEventListener('focus', onFocusOrVisible);
            document.removeEventListener('visibilitychange', onFocusOrVisible);
        };
    }, [loadFolder]);

    const availableCategories = useMemo(() => {
        const set = new Set(data?.categories || []);
        for (const folder of data?.folders || []) {
            for (const doc of folder.documents || []) {
                if (doc.category) set.add(doc.category);
            }
        }
        return ['All', ...set];
    }, [data]);

    const visibleDocs = useMemo(() => {
        if (!data) return [];
        let list = [];
        for (const folder of data.folders) {
            if (selectedMonth !== 'all' && folder.month !== selectedMonth) continue;
            list.push(...folder.documents);
        }
        if (selectedCategory !== 'All') {
            list = list.filter(d => d.category === selectedCategory);
        }
        if (search.trim()) {
            const q = search.toLowerCase();
            list = list.filter(d =>
                (d.title || '').toLowerCase().includes(q) ||
                (d.file_name || '').toLowerCase().includes(q) ||
                (d.category || '').toLowerCase().includes(q)
            );
        }
        list.sort((a, b) => (
            (new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime())
            || ((b.id || 0) - (a.id || 0))
        ));
        return list;
    }, [data, selectedMonth, selectedCategory, search]);

    const handleFileAction = async (doc, inline) => {
        if (inline) {
            setPreviewDoc(doc);
            return;
        }
        const key = `${doc.id}-dl`;
        setBusyAction(key);
        try {
            await downloadOrPreviewClientDoc(doc, false);
        } finally {
            setBusyAction(null);
        }
    };

    const handleDelete = async (doc) => {
        if (!window.confirm(`Delete "${doc.title}" (${doc.month_label})?`)) return;
        try {
            await axios.delete(`/api/client-documents/${doc.id}`);
            loadFolder(true);
        } catch (err) {
            alert(errorMessage(err, 'Failed to delete document.'));
        }
    };

    if (loading && !data) {
        return <p style={{ color: '#64748b', padding: '2rem' }}>Loading client folder...</p>;
    }

    if (!data) {
        return <p style={{ color: '#dc2626', padding: '2rem' }}>Client not found.</p>;
    }

    const { client, folders } = data;
    const totalDocs = folders.reduce((sum, f) => sum + f.documents.length, 0);

    return (
        <div style={{ width: '100%', paddingBottom: '2rem' }}>
            <Link to="/clients" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: '#475569', textDecoration: 'none', fontSize: '0.86rem', fontWeight: 500, marginBottom: '0.85rem' }}>
                <ArrowLeft size={15} /> Back to Clients
            </Link>

            <div style={{ ...cardStyle, border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(15, 23, 42, 0.04)', padding: '1.25rem 1.5rem', marginBottom: '1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
                        <h1 style={{ margin: 0, fontSize: '1.45rem', fontWeight: 600, color: '#0f172a' }}>{client.name}</h1>
                        <span style={{ ...badgeStyle, backgroundColor: client.is_active ? '#dcfce7' : '#fee2e2', color: client.is_active ? '#166534' : '#991b1b' }}>
                            {client.is_active ? 'Active' : 'Inactive'}
                        </span>
                    </div>
                    <div style={{ color: '#64748b', fontSize: '0.84rem', marginTop: '4px' }}>
                        {client.contact_person ? `${client.contact_person} · ` : ''}{client.email}{client.phone ? ` · ${client.phone}` : ''}
                    </div>
                </div>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.6rem' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.78rem', color: '#059669', fontWeight: 500, background: '#ecfdf5', border: '1px solid #a7f3d0', padding: '4px 10px', borderRadius: '999px' }}>
                        <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#10b981' }} />
                        Live sync
                    </span>
                    <button
                        type="button"
                        onClick={() => loadFolder(true)}
                        title="Refresh folders"
                        style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '5px',
                            padding: '0.45rem 0.75rem',
                            borderRadius: '8px',
                            border: '1px solid #e2e8f0',
                            background: '#ffffff',
                            color: '#475569',
                            fontSize: '0.8rem',
                            fontWeight: 500,
                            cursor: 'pointer',
                        }}
                    >
                        <RefreshCw size={13} className={syncing ? 'animate-spin' : ''} />
                        <span>Refresh</span>
                    </button>
                </div>
            </div>

            {/* Month Folders */}
            <div style={{ display: 'flex', gap: '0.65rem', overflowX: 'auto', paddingBottom: '0.5rem', marginBottom: '1rem' }}>
                <button
                    type="button"
                    onClick={() => setSelectedMonth('all')}
                    style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '7px',
                        padding: '0.6rem 1rem',
                        borderRadius: '8px',
                        border: selectedMonth === 'all' ? '1px solid #0f172a' : '1px solid #e2e8f0',
                        background: selectedMonth === 'all' ? '#0f172a' : '#fff',
                        color: selectedMonth === 'all' ? '#fff' : '#334155',
                        fontWeight: 500,
                        fontSize: '0.83rem',
                        cursor: 'pointer',
                        whiteSpace: 'nowrap',
                    }}
                >
                    <span>All Folders</span>
                    <span style={{ fontSize: '0.73rem', padding: '1px 7px', borderRadius: '999px', background: selectedMonth === 'all' ? 'rgba(255,255,255,0.18)' : '#f1f5f9', color: selectedMonth === 'all' ? '#ffffff' : '#475569' }}>
                        {totalDocs}
                    </span>
                </button>
                {folders.map((folder) => {
                    const isSelected = selectedMonth === folder.month;
                    return (
                        <button
                            key={folder.month}
                            type="button"
                            onClick={() => setSelectedMonth(folder.month)}
                            style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '7px',
                                padding: '0.6rem 1rem',
                                borderRadius: '8px',
                                border: isSelected ? '1px solid #2563eb' : '1px solid #e2e8f0',
                                background: isSelected ? '#eff6ff' : '#fff',
                                color: isSelected ? '#1d4ed8' : '#334155',
                                fontWeight: 500,
                                fontSize: '0.83rem',
                                cursor: 'pointer',
                                whiteSpace: 'nowrap',
                            }}
                        >
                            {isSelected ? <FolderOpen size={15} /> : <Folder size={15} />}
                            <span>{folder.folder_name}</span>
                            {folder.is_current && (
                                <span style={{ fontSize: '0.68rem', color: isSelected ? '#1d4ed8' : '#64748b', fontWeight: 600 }}>
                                    (Current)
                                </span>
                            )}
                            {!folder.is_current && folder.is_previous && (
                                <span style={{ fontSize: '0.68rem', color: isSelected ? '#1d4ed8' : '#64748b', fontWeight: 600 }}>
                                    (Prev)
                                </span>
                            )}
                            <span style={{ fontSize: '0.73rem', padding: '1px 7px', borderRadius: '999px', background: isSelected ? '#dbeafe' : '#f1f5f9', color: isSelected ? '#1d4ed8' : '#475569' }}>
                                {folder.documents.length}
                            </span>
                        </button>
                    );
                })}
            </div>

            <div style={{ background: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(15, 23, 42, 0.04)', overflow: 'visible' }}>
                <div style={{ padding: '0.9rem 1.15rem', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                    <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap', flex: '1 1 320px' }}>
                        <div style={{ position: 'relative', flex: '1 1 220px', maxWidth: '320px' }}>
                            <Search size={15} style={{ position: 'absolute', left: '11px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                            <input
                                type="text"
                                placeholder="Search documents..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                style={{ ...inputStyle, paddingLeft: '2.15rem', paddingTop: '0.5rem', paddingBottom: '0.5rem', fontSize: '0.85rem' }}
                            />
                        </div>
                        <select
                            value={selectedCategory}
                            onChange={(e) => setSelectedCategory(e.target.value)}
                            aria-label="Filter by category"
                            style={{ ...inputStyle, width: 'auto', minWidth: '185px', paddingTop: '0.5rem', paddingBottom: '0.5rem', fontSize: '0.85rem' }}
                        >
                            {availableCategories.map(cat => (
                                <option key={cat} value={cat}>{cat === 'All' ? 'All Categories' : cat}</option>
                            ))}
                        </select>
                    </div>
                    <div style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 500 }}>
                        {visibleDocs.length} {visibleDocs.length === 1 ? 'document' : 'documents'}
                    </div>
                </div>

                <ClientDocumentsTable
                    documents={visibleDocs}
                    showUploader
                    canDelete={Boolean(authUser?.is_super_admin)}
                    busyAction={busyAction}
                    newDocIds={newDocIds}
                    emptyMessage="No documents in this folder yet."
                    onFileAction={handleFileAction}
                    onDelete={handleDelete}
                />
            </div>

            <DocumentPreviewModal doc={previewDoc} onClose={() => setPreviewDoc(null)} />
        </div>
    );
};

export default ClientFolder;
