import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { ArrowLeft, Folder, FolderOpen, Search, RefreshCw, Check, Ban, ShieldCheck } from 'lucide-react';
import { cardStyle, inputStyle, badgeStyle, errorMessage } from '../components/ui';
import { downloadOrPreviewClientDoc, ClientDocumentsTable, DocumentPreviewModal, sumDocSizes, getFileTypeMeta } from '../components/ClientDocHelpers';
import { can, getAuthUser } from '../auth';

const Win7ToolbarButton = ({ label, tooltip, icon, active = false, disabled = false, onClick }) => {
    const [pos, setPos] = useState(null);
    const [hovered, setHovered] = useState(false);
    const [pressed, setPressed] = useState(false);
    const btnRef = useRef(null);

    const showTip = () => {
        setHovered(true);
        if (!btnRef.current || !tooltip) return;
        const rect = btnRef.current.getBoundingClientRect();
        const showBelow = rect.top < 54;
        setPos({
            right: Math.max(12, window.innerWidth - rect.right),
            top: showBelow ? rect.bottom + 7 : rect.top - 7,
            showBelow,
        });
    };

    const hideTip = () => {
        setHovered(false);
        setPressed(false);
        setPos(null);
    };

    const bg = disabled
        ? 'linear-gradient(180deg, #f3f4f6 0%, #e5e7eb 100%)'
        : pressed
            ? 'linear-gradient(180deg, #e5f4fc 0%, #c4e5f6 49%, #98d1ef 50%, #68b3db 100%)'
            : hovered || active
                ? 'linear-gradient(180deg, #eaf6fd 0%, #d9f0fc 49%, #bee6fd 50%, #a7d9f5 100%)'
                : 'linear-gradient(180deg, #f9f9f9 0%, #ececec 49%, #dfdfdf 50%, #d1d1d1 100%)';

    const borderColor = disabled
        ? '#cbd5e1'
        : pressed
            ? '#2c628b'
            : (hovered || active ? '#3c7fb1' : '#8e8f8f');

    return (
        <>
            <button
                ref={btnRef}
                type="button"
                aria-disabled={disabled}
                onClick={() => {
                    if (!disabled && onClick) onClick();
                }}
                onMouseEnter={showTip}
                onMouseLeave={hideTip}
                onFocus={showTip}
                onBlur={hideTip}
                onMouseDown={() => {
                    if (!disabled) setPressed(true);
                }}
                onMouseUp={() => setPressed(false)}
                style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '5px 12px',
                    borderRadius: '3px',
                    border: `1px solid ${borderColor}`,
                    background: bg,
                    color: disabled ? '#64748b' : '#1e1e1e',
                    fontSize: '0.8rem',
                    fontWeight: 500,
                    fontFamily: '"Segoe UI", system-ui, -apple-system, sans-serif',
                    boxShadow: disabled
                        ? 'none'
                        : pressed
                            ? 'inset 0 1px 2px rgba(0, 0, 0, 0.18)'
                            : 'inset 0 0 0 1px rgba(255, 255, 255, 0.85), 0 1px 2px rgba(0, 0, 0, 0.08)',
                    transform: !disabled && pressed ? 'translateY(1px)' : 'none',
                    cursor: disabled ? 'not-allowed' : 'pointer',
                    opacity: disabled ? 0.72 : 1,
                    userSelect: 'none',
                    transition: 'border-color 120ms ease',
                }}
            >
                {icon}
                <span>{label}</span>
            </button>
            {pos && tooltip && createPortal(
                <span
                    role="tooltip"
                    style={{
                        position: 'fixed',
                        right: `${pos.right}px`,
                        top: `${pos.top}px`,
                        transform: pos.showBelow ? 'none' : 'translateY(-100%)',
                        padding: '5px 10px',
                        borderRadius: '5px',
                        backgroundColor: '#0f172a',
                        color: '#ffffff',
                        fontSize: '0.73rem',
                        fontWeight: 500,
                        whiteSpace: 'nowrap',
                        boxShadow: '0 8px 20px rgba(15, 23, 42, 0.24)',
                        zIndex: 9999,
                        pointerEvents: 'none',
                    }}
                >
                    {tooltip}
                </span>,
                document.body
            )}
        </>
    );
};

const ClientFolder = () => {
    const { id } = useParams();
    const authUser = getAuthUser();
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [syncing, setSyncing] = useState(false);
    const [autoSync, setAutoSync] = useState(true);
    const [actionToast, setActionToast] = useState('');
    const [selectedMonth, setSelectedMonth] = useState(''); // 'YYYY-MM'
    const [selectedCategory, setSelectedCategory] = useState('All');
    const [selectedFileType, setSelectedFileType] = useState('All');
    const [search, setSearch] = useState('');
    const [busyAction, setBusyAction] = useState(null);
    const [togglingStatus, setTogglingStatus] = useState(false);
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
            if (payload.client && !payload.client.is_active) {
                setAutoSync(false);
            }
            const firstMonth = payload.folders?.find(f => f.is_current)?.month || payload.folders?.[0]?.month || '';
            setSelectedMonth(prev => prev || firstMonth);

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

    const triggerToast = useCallback((msg) => {
        setActionToast(msg);
        setTimeout(() => {
            setActionToast(prev => (prev === msg ? '' : prev));
        }, 2500);
    }, []);

    useEffect(() => {
        knownDocIdsRef.current = null;
        setSelectedMonth('');
        loadFolder(false);
    }, [loadFolder]);

    const isClientLoadedActive = Boolean(data?.client?.is_active);

    useEffect(() => {
        if (!autoSync || !isClientLoadedActive) return undefined;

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
    }, [autoSync, isClientLoadedActive, loadFolder]);

    const handleToggleAutoSync = () => {
        if (!isClientLoadedActive) {
            triggerToast('Auto Sync is off while client is disabled');
            return;
        }
        const next = !autoSync;
        setAutoSync(next);
        if (next) {
            loadFolder(true);
            triggerToast('Auto Sync turned ON');
        } else {
            triggerToast('Auto Sync paused');
        }
    };

    const handleManualRefresh = async () => {
        if (!isClientLoadedActive) {
            triggerToast('Refresh is disabled while client is inactive');
            return;
        }
        await loadFolder(true);
        triggerToast('Folder refreshed');
    };

    const handleToggleClientStatus = async () => {
        if (!data?.client || togglingStatus) return;
        const nextActive = !Boolean(data.client.is_active);
        setTogglingStatus(true);
        try {
            const res = await axios.patch(`/api/clients/${data.client.id}/toggle-status`, {
                is_active: nextActive,
            });
            const updatedClient = res.data?.data;
            const resolvedActive = updatedClient ? Boolean(updatedClient.is_active) : nextActive;
            setData((prev) => (prev ? {
                ...prev,
                client: {
                    ...prev.client,
                    is_active: resolvedActive,
                },
            } : prev));
            setAutoSync(resolvedActive);
            triggerToast(res.data?.message || (resolvedActive ? 'Client login enabled' : 'Client login disabled'));
        } catch (err) {
            alert(errorMessage(err, 'Failed to update client login status.'));
        } finally {
            setTogglingStatus(false);
        }
    };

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
            if (selectedMonth && folder.month !== selectedMonth) continue;
            list.push(...folder.documents);
        }
        if (selectedCategory !== 'All') {
            list = list.filter(d => d.category === selectedCategory);
        }
        if (selectedFileType !== 'All') {
            const targetKind = selectedFileType === 'docs' ? 'word' : selectedFileType === 'xlsx' ? 'excel' : 'pdf';
            list = list.filter(d => getFileTypeMeta(d.file_type, d.file_name)?.kind === targetKind);
        }
        if (search.trim()) {
            const q = search.toLowerCase();
            list = list.filter(d =>
                (d.title || '').toLowerCase().includes(q) ||
                (d.file_name || '').toLowerCase().includes(q) ||
                (d.category || '').toLowerCase().includes(q) ||
                (d.notes || '').toLowerCase().includes(q)
            );
        }
        list.sort((a, b) => (
            (new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime())
            || ((b.id || 0) - (a.id || 0))
        ));
        return list;
    }, [data, selectedMonth, selectedCategory, selectedFileType, search]);

    const visibleTotalSize = useMemo(() => sumDocSizes(visibleDocs), [visibleDocs]);
    const allClientDocs = useMemo(() => (data?.folders || []).flatMap(f => f.documents || []), [data]);
    const clientTotalSize = useMemo(() => sumDocSizes(allClientDocs), [allClientDocs]);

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
    const isClientActive = Boolean(client.is_active);

    return (
        <div style={{ width: '100%', paddingBottom: '2rem' }}>
            <Link to="/clients" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: '#475569', textDecoration: 'none', fontSize: '0.86rem', fontWeight: 500, marginBottom: '0.85rem' }}>
                <ArrowLeft size={15} /> Back to Clients
            </Link>

            <div
                style={{
                    ...cardStyle,
                    backgroundColor: isClientActive ? '#ffffff' : '#e2e8f0',
                    border: isClientActive ? '1px solid #e2e8f0' : '1px solid #94a3b8',
                    boxShadow: '0 1px 3px rgba(15, 23, 42, 0.04)',
                    padding: '1.25rem 1.5rem',
                    marginBottom: '1.25rem',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '1rem',
                    transition: 'background-color 180ms ease, border-color 180ms ease',
                }}
            >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
                        <div style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                            <span
                                style={{
                                    width: '36px',
                                    height: '36px',
                                    borderRadius: '8px',
                                    backgroundColor: isClientActive ? '#fef3c7' : '#cbd5e1',
                                    border: `1px solid ${isClientActive ? '#f59e0b' : '#64748b'}`,
                                    color: isClientActive ? '#b45309' : '#475569',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                }}
                            >
                                <Folder size={19} />
                            </span>
                            {!isClientActive && (
                                <span
                                    title="Client login blocked"
                                    style={{
                                        position: 'absolute',
                                        right: '-5px',
                                        bottom: '-4px',
                                        width: '18px',
                                        height: '18px',
                                        borderRadius: '9999px',
                                        backgroundColor: '#dc2626',
                                        color: '#ffffff',
                                        border: '2px solid #e2e8f0',
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                    }}
                                >
                                    <Ban size={10} strokeWidth={2.7} />
                                </span>
                            )}
                        </div>
                        <h1 style={{ margin: 0, fontSize: '1.45rem', fontWeight: 600, color: '#0f172a' }}>{client.name}</h1>
                        <span
                            style={{
                                ...badgeStyle,
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '5px',
                                backgroundColor: isClientActive ? '#dcfce7' : '#fee2e2',
                                border: `1px solid ${isClientActive ? '#86efac' : '#fca5a5'}`,
                                color: isClientActive ? '#166534' : '#991b1b',
                            }}
                        >
                            {isClientActive ? (
                                <>
                                    <ShieldCheck size={12} strokeWidth={2.4} />
                                    <span>Active</span>
                                </>
                            ) : (
                                <>
                                    <Ban size={12} strokeWidth={2.5} />
                                    <span>Inactive &middot; Blocked</span>
                                </>
                            )}
                        </span>
                    </div>
                    <div style={{ color: isClientActive ? '#64748b' : '#475569', fontSize: '0.84rem', marginTop: '6px' }}>
                        {client.contact_person ? `${client.contact_person} · ` : ''}{client.email}{client.phone ? ` · ${client.phone}` : ''}
                        {' · '}
                        <strong style={{ color: '#0f172a', fontWeight: 600 }}>
                            Total: {allClientDocs.length} {allClientDocs.length === 1 ? 'file' : 'files'} ({clientTotalSize})
                        </strong>
                    </div>
                </div>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.55rem', flexWrap: 'wrap' }}>
                    {isClientActive && can('clients.edit') && (
                        <button
                            type="button"
                            disabled={togglingStatus}
                            onClick={handleToggleClientStatus}
                            title="Disable client portal login"
                            style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '6px',
                                padding: '6px 13px',
                                borderRadius: '6px',
                                border: '1px solid #fecaca',
                                backgroundColor: '#fef2f2',
                                color: '#b91c1c',
                                fontSize: '0.8rem',
                                fontWeight: 600,
                                cursor: togglingStatus ? 'wait' : 'pointer',
                                opacity: togglingStatus ? 0.65 : 1,
                                boxShadow: '0 1px 2px rgba(15, 23, 42, 0.06)',
                                transition: 'all 140ms ease',
                            }}
                        >
                            <Ban size={13} strokeWidth={2.4} />
                            <span>{togglingStatus ? 'Updating...' : 'Disable Login'}</span>
                        </button>
                    )}
                    <Win7ToolbarButton
                        label={!isClientActive ? 'Auto Sync: Off' : (syncing ? 'Syncing...' : autoSync ? 'Auto Sync: On' : 'Auto Sync: Off')}
                        active={isClientActive && autoSync}
                        disabled={!isClientActive}
                        tooltip={!isClientActive ? 'Auto Sync is off for disabled clients' : (autoSync ? 'Auto Sync active (checks every 5s) — click to pause' : 'Auto Sync paused — click to resume & sync')}
                        icon={<Check size={13} style={{ color: isClientActive && autoSync ? '#15803d' : '#94a3b8' }} />}
                        onClick={handleToggleAutoSync}
                    />
                    <Win7ToolbarButton
                        label="Refresh"
                        disabled={!isClientActive}
                        tooltip={!isClientActive ? 'Refresh is disabled for inactive clients' : 'Refresh folder documents now'}
                        icon={<RefreshCw size={13} className={isClientActive && syncing ? 'animate-spin' : ''} style={{ color: isClientActive ? '#0369a1' : '#94a3b8' }} />}
                        onClick={handleManualRefresh}
                    />
                </div>
                </div>

                {!isClientActive && (
                    <div
                        role="status"
                        style={{
                            backgroundColor: '#fef2f2',
                            border: '1px solid #fecaca',
                            borderLeft: '4px solid #dc2626',
                            borderRadius: '8px',
                            padding: '0.85rem 1.1rem',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            gap: '1rem',
                            flexWrap: 'wrap',
                        }}
                    >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                            <span
                                style={{
                                    width: '34px',
                                    height: '34px',
                                    borderRadius: '9999px',
                                    backgroundColor: '#dc2626',
                                    color: '#ffffff',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    flexShrink: 0,
                                }}
                            >
                                <Ban size={17} strokeWidth={2.5} />
                            </span>
                            <div>
                                <div style={{ fontSize: '0.9rem', fontWeight: 600, color: '#991b1b' }}>
                                    Inactive Client &mdash; Portal Login Blocked
                                </div>
                                <div style={{ fontSize: '0.8rem', color: '#7f1d1d', marginTop: '2px' }}>
                                    This client cannot sign in or upload documents while disabled. Existing uploaded documents remain viewable below.
                                </div>
                            </div>
                        </div>
                        {can('clients.edit') && (
                            <button
                                type="button"
                                disabled={togglingStatus}
                                onClick={handleToggleClientStatus}
                                style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '6px',
                                    padding: '7px 14px',
                                    borderRadius: '6px',
                                    border: '1px solid #15803d',
                                    backgroundColor: '#16a34a',
                                    color: '#ffffff',
                                    fontSize: '0.82rem',
                                    fontWeight: 600,
                                    cursor: togglingStatus ? 'wait' : 'pointer',
                                    opacity: togglingStatus ? 0.65 : 1,
                                    whiteSpace: 'nowrap',
                                }}
                            >
                                <Check size={14} strokeWidth={2.6} />
                                <span>{togglingStatus ? 'Enabling...' : 'Enable Client'}</span>
                            </button>
                        )}
                    </div>
                )}
            </div>

            {/* Month Folders */}
            <div style={{ display: 'flex', gap: '0.65rem', overflowX: 'auto', paddingBottom: '0.5rem', marginBottom: '1rem' }}>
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
                        <select
                            value={selectedFileType}
                            onChange={(e) => setSelectedFileType(e.target.value)}
                            aria-label="Filter by file type"
                            style={{ ...inputStyle, width: 'auto', minWidth: '175px', paddingTop: '0.5rem', paddingBottom: '0.5rem', fontSize: '0.85rem' }}
                        >
                            <option value="All">All File Types</option>
                            <option value="pdf">PDF (.pdf)</option>
                            <option value="docs">Docs (.doc, .docx)</option>
                            <option value="xlsx">Excel (.xls, .xlsx)</option>
                        </select>
                    </div>
                    <div style={{ fontSize: '0.8rem', color: '#475569', fontWeight: 600 }}>
                        {visibleDocs.length} {visibleDocs.length === 1 ? 'document' : 'documents'} · Total Size: {visibleTotalSize}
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

            {actionToast && createPortal(
                <div
                    role="status"
                    style={{
                        position: 'fixed',
                        bottom: '20px',
                        right: '20px',
                        padding: '8px 14px',
                        borderRadius: '6px',
                        backgroundColor: '#0f172a',
                        color: '#ffffff',
                        fontSize: '0.8rem',
                        fontWeight: 500,
                        boxShadow: '0 10px 25px rgba(15, 23, 42, 0.22)',
                        zIndex: 9999,
                    }}
                >
                    {actionToast}
                </div>,
                document.body
            )}
        </div>
    );
};

export default ClientFolder;
