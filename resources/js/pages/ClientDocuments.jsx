import React, { useState, useEffect, useMemo, useRef } from 'react';
import axios from 'axios';
import { Upload, Folder, Calendar, Lock, Search, Loader2 } from 'lucide-react';
import { cardStyle, labelStyle, inputStyle, primaryBtn, secondaryBtn, errorMessage, Modal } from '../components/ui';
import {
    downloadOrPreviewClientDoc,
    DocumentPreviewModal,
    FilePickerField,
    ClientDocumentsTable,
    PaginationBar,
    UploadErrorBanner,
    UploadProgressBox,
    RetryUploadButton,
    uploadClientDocumentResumable,
    getSavedUploadId,
    clearSavedUploadId,
    UPLOAD_CHUNK_SIZE,
} from '../components/ClientDocHelpers';
import { getAuthUser, can } from '../auth';

const ClientDocuments = () => {
    const authUser = getAuthUser();
    const isClientAccount = Boolean(authUser?.is_client);
    const canManageClients = !isClientAccount && can('clients.view', authUser);

    const [documents, setDocuments] = useState([]);
    const [activeMonths, setActiveMonths] = useState([]);
    const [categories, setCategories] = useState([]);
    const [clientInfo, setClientInfo] = useState(null);
    const [clients, setClients] = useState([]);
    const [selectedClientId, setSelectedClientId] = useState('');
    const [selectedMonth, setSelectedMonth] = useState('all'); // 'all' | 'YYYY-MM'
    const [search, setSearch] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [loading, setLoading] = useState(true);

    const [uploadModal, setUploadModal] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);
    const [uploadPhase, setUploadPhase] = useState('uploading');
    const [uploadStatusNote, setUploadStatusNote] = useState('');
    const [pausedSession, setPausedSession] = useState(null);
    const [resumeNotice, setResumeNotice] = useState('');
    const [uploadError, setUploadError] = useState(null);
    const [busyAction, setBusyAction] = useState(null);
    const [previewDoc, setPreviewDoc] = useState(null);
    const abortControllerRef = useRef(null);
    const scopeKey = `u${authUser?.id || '0'}_c${clientInfo?.id || '0'}`;
    const [form, setForm] = useState({
        client_id: '',
        month: '',
        title: '',
        category: 'PF / ESIC',
        notes: '',
        file: null,
    });

    const loadAll = async () => {
        setLoading(true);
        try {
            const requests = [
                axios.get('/api/client-documents/meta'),
                axios.get('/api/client-documents', {
                    params: !isClientAccount ? { month: 'active' } : {},
                }),
            ];
            if (canManageClients) {
                requests.push(axios.get('/api/clients'));
            }

            const [metaRes, docsRes, clientsRes] = await Promise.all(requests);
            const meta = metaRes.data.data;
            setActiveMonths(meta.active_months || []);
            setCategories(meta.categories || []);
            setClientInfo(meta.client || null);
            setDocuments(docsRes.data.data || []);

            const clientList = clientsRes?.data?.data || [];
            setClients(clientList);

            const defaultMonth = meta.active_months?.find(m => m.is_current)?.month || meta.active_months?.[0]?.month || '';
            const defaultClientId = clientList[0]?.id ? String(clientList[0].id) : '';
            const metaCats = meta.categories || [];
            setForm(f => ({
                ...f,
                month: f.month || defaultMonth,
                client_id: f.client_id || defaultClientId,
                category: metaCats.includes(f.category) ? f.category : (metaCats[0] || ''),
            }));
        } catch (err) {
            alert(errorMessage(err, 'Failed to load documents.'));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadAll();
    }, []);

    const filteredDocs = useMemo(() => {
        const list = documents.filter((doc) => {
            if (selectedClientId && String(doc.client_id) !== String(selectedClientId)) return false;
            if (selectedMonth !== 'all' && doc.month !== selectedMonth) return false;
            if (search.trim()) {
                const q = search.toLowerCase();
                return (
                    (doc.title || '').toLowerCase().includes(q) ||
                    (doc.file_name || '').toLowerCase().includes(q) ||
                    (doc.category || '').toLowerCase().includes(q) ||
                    (doc.client?.name || '').toLowerCase().includes(q)
                );
            }
            return true;
        });
        return list.sort((a, b) => (
            (new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime())
            || ((b.id || 0) - (a.id || 0))
        ));
    }, [documents, selectedClientId, selectedMonth, search]);

    useEffect(() => {
        setCurrentPage(1);
    }, [selectedClientId, selectedMonth, search, pageSize]);

    const totalPages = Math.max(1, Math.ceil(filteredDocs.length / pageSize));
    const safePage = Math.min(currentPage, totalPages);
    const paginatedDocs = useMemo(() => {
        const start = (safePage - 1) * pageSize;
        return filteredDocs.slice(start, start + pageSize);
    }, [filteredDocs, safePage, pageSize]);

    const openUploadModal = () => {
        setUploadError(null);
        setUploadProgress(0);
        setUploadPhase('uploading');
        setUploadStatusNote('');
        setPausedSession(null);
        setResumeNotice('');
        setUploadModal(true);

        axios.get('/api/client-documents/meta')
            .then((res) => {
                const latestCats = res.data?.data?.categories || [];
                setCategories(latestCats);
                if (latestCats.length > 0) {
                    setForm(f => (latestCats.includes(f.category) ? f : { ...f, category: latestCats[0] }));
                }
            })
            .catch(() => {});
    };

    const closeUploadModal = () => {
        if (uploading) return;
        setUploadError(null);
        setUploadProgress(0);
        setUploadPhase('uploading');
        setUploadStatusNote('');
        setPausedSession(null);
        setResumeNotice('');
        setUploadModal(false);
    };

    useEffect(() => {
        if (!uploadModal || !pausedSession || uploading) return undefined;
        const onOnline = () => {
            setUploadStatusNote('Internet restored — click Retry Upload to resume.');
        };
        window.addEventListener('online', onOnline);
        return () => window.removeEventListener('online', onOnline);
    }, [uploadModal, pausedSession, uploading]);

    const handleFileSelect = async (file) => {
        setUploadError(null);
        setPausedSession(null);
        setResumeNotice('');
        setUploadProgress(0);
        setUploadStatusNote('');
        setForm(f => ({
            ...f,
            file,
        }));

        if (!file) return;
        const savedId = getSavedUploadId(scopeKey, file);
        if (!savedId) return;

        try {
            const res = await axios.get(`/api/client-documents/uploads/${savedId}`);
            const info = res.data?.data;
            if (info?.status === 'completed') {
                clearSavedUploadId(scopeKey, file);
                return;
            }
            const uploadedCount = info?.uploaded_chunks?.length || 0;
            const totalChunks = info?.total_chunks || Math.max(1, Math.ceil(file.size / UPLOAD_CHUNK_SIZE));
            if (uploadedCount > 0 && totalChunks > 0) {
                const pct = Math.min(99, Math.round((uploadedCount * 100) / totalChunks));
                setPausedSession({ uploadId: info.upload_id, percent: pct });
                setUploadProgress(pct);
                setResumeNotice(`Saved progress found on server (${pct}% · ${uploadedCount}/${totalChunks} parts). Click Resume Upload to continue.`);
            }
        } catch {
            clearSavedUploadId(scopeKey, file);
        }
    };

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
            loadAll();
        } catch (err) {
            alert(errorMessage(err, 'Failed to delete document.'));
        }
    };

    const runUpload = async (resumeUploadId = null) => {
        if (!form.file) {
            setUploadError('Please select a file to upload.');
            return;
        }
        if (!isClientAccount && !form.client_id) {
            setUploadError('Please select a client.');
            return;
        }

        const controller = new AbortController();
        abortControllerRef.current = controller;

        setUploading(true);
        setUploadError(null);
        setResumeNotice('');
        setUploadPhase('uploading');
        setUploadStatusNote('');

        try {
            await uploadClientDocumentResumable({
                file: form.file,
                month: form.month,
                title: form.title,
                category: form.category,
                notes: form.notes || '',
                clientId: !isClientAccount ? form.client_id : undefined,
                scopeKey,
                existingUploadId: resumeUploadId,
                signal: controller.signal,
                onProgress: ({ percent, phase }) => {
                    setUploadProgress(percent);
                    if (phase) setUploadPhase(phase);
                },
                onStatusChange: (note) => setUploadStatusNote(note),
            });

            setUploadModal(false);
            setUploadProgress(0);
            setUploadPhase('uploading');
            setUploadStatusNote('');
            setPausedSession(null);
            setResumeNotice('');
            setForm(f => ({ ...f, title: '', notes: '', file: null }));
            loadAll();
        } catch (err) {
            const meta = err.uploadMeta;
            const status = err.response?.status;
            if (meta?.uploadId && (meta.transient || status === 422)) {
                setPausedSession({ uploadId: meta.uploadId, percent: meta.percent || 0 });
                setUploadProgress(meta.percent || 0);
                setUploadStatusNote(`Paused at ${meta.percent || 0}% — ready to resume`);
                setUploadError(
                    meta.transient
                        ? `Upload interrupted at ${meta.percent || 0}% (part ${meta.failedChunkNumber} of ${meta.totalChunks}). Your uploaded progress is saved on the server—click Retry Upload to resume.`
                        : errorMessage(err, `Upload stopped at ${meta.percent || 0}%. Click Retry Upload or check your file.`)
                );
            } else {
                if (status === 422 || status === 403 || status === 410) {
                    clearSavedUploadId(scopeKey, form.file);
                }
                setPausedSession(null);
                setUploadError(errorMessage(err, 'Failed to upload document.'));
            }
        } finally {
            abortControllerRef.current = null;
            setUploading(false);
        }
    };

    const handleUpload = async (e) => {
        e.preventDefault();
        await runUpload(pausedSession?.uploadId || null);
    };

    return (
        <div style={{ width: '100%', paddingBottom: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', flexWrap: 'wrap', marginBottom: '1.25rem' }}>
                <div>
                    <h1 style={{ margin: 0, color: '#0f172a', fontSize: '1.65rem', fontWeight: 600 }}>
                        {clientInfo?.name || 'Monthly Client Documents'}
                    </h1>
                    <p style={{ margin: '4px 0 0', color: '#64748b', fontSize: '0.88rem' }}>
                        Upload and view monthly compliance documents (Previous &amp; Current month only · stored month-wise from November 2026).
                    </p>
                </div>
                {isClientAccount && can('client_documents.upload') && (
                    <button style={primaryBtn} onClick={openUploadModal}>
                        <Upload size={16} /> Upload Document
                    </button>
                )}
            </div>

            {/* Active Month Cards (Previous + Current Month Only) */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.9rem', marginBottom: '1.25rem' }}>
                <button
                    type="button"
                    onClick={() => setSelectedMonth('all')}
                    style={{
                        ...cardStyle,
                        border: selectedMonth === 'all' ? '1.5px solid #0f172a' : '1px solid #e2e8f0',
                        padding: '1rem 1.15rem',
                        textAlign: 'left',
                        cursor: 'pointer',
                        background: selectedMonth === 'all' ? '#0f172a' : '#fff',
                        color: selectedMonth === 'all' ? '#fff' : '#0f172a',
                    }}
                >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.35rem' }}>
                        <span style={{ fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', opacity: 0.75 }}>Active Window</span>
                        <Calendar size={16} />
                    </div>
                    <div style={{ fontSize: '1.1rem', fontWeight: 600 }}>Previous &amp; Current Month</div>
                    <div style={{ fontSize: '0.82rem', opacity: 0.75, marginTop: '4px' }}>
                        {filteredDocs.length} {filteredDocs.length === 1 ? 'file' : 'files'}
                    </div>
                </button>

                {activeMonths.map((m) => {
                    const count = documents.filter(d =>
                        d.month === m.month && (!selectedClientId || String(d.client_id) === String(selectedClientId))
                    ).length;
                    const active = selectedMonth === m.month;
                    return (
                        <button
                            key={m.month}
                            type="button"
                            onClick={() => setSelectedMonth(m.month)}
                            style={{
                                ...cardStyle,
                                border: active ? '1.5px solid #1d4ed8' : '1px solid #e2e8f0',
                                padding: '1rem 1.15rem',
                                textAlign: 'left',
                                cursor: 'pointer',
                                background: active ? '#eff6ff' : '#fff',
                                color: active ? '#1e3a8a' : '#0f172a',
                            }}
                        >
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.35rem' }}>
                                <span style={{ fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', color: active ? '#1d4ed8' : '#64748b' }}>
                                    {m.is_current ? 'Current Month' : 'Previous Month'}
                                </span>
                                <Folder size={16} color={active ? '#1d4ed8' : '#64748b'} />
                            </div>
                            <div style={{ fontSize: '1.1rem', fontWeight: 600 }}>{m.label}</div>
                            <div style={{ fontSize: '0.82rem', color: active ? '#1e40af' : '#64748b', marginTop: '4px' }}>
                                {count} {count === 1 ? 'document' : 'documents'}
                            </div>
                        </button>
                    );
                })}
            </div>

            <div style={{ background: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(15, 23, 42, 0.04)', overflow: 'visible' }}>
                <div style={{ padding: '0.9rem 1.15rem', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                    <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap', flex: '1 1 320px' }}>
                        <div style={{ position: 'relative', flex: '1 1 240px', maxWidth: '340px' }}>
                            <Search size={15} style={{ position: 'absolute', left: '11px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
                            <input
                                type="text"
                                placeholder="Search documents..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                style={{ ...inputStyle, paddingLeft: '2.15rem', paddingTop: '0.5rem', paddingBottom: '0.5rem', fontSize: '0.85rem' }}
                            />
                        </div>
                        {canManageClients && clients.length > 0 && (
                            <select
                                value={selectedClientId}
                                onChange={(e) => setSelectedClientId(e.target.value)}
                                style={{ ...inputStyle, width: 'auto', minWidth: '210px', paddingTop: '0.5rem', paddingBottom: '0.5rem', fontSize: '0.85rem' }}
                            >
                                <option value="">All Clients</option>
                                {clients.map(c => (
                                    <option key={c.id} value={c.id}>{c.name}</option>
                                ))}
                            </select>
                        )}
                    </div>
                    {isClientAccount ? (
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.78rem', color: '#64748b' }}>
                            <Lock size={13} />
                            <span>Locked in monthly folder (only Super Admin can delete)</span>
                        </div>
                    ) : (
                        <div style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 500 }}>
                            {filteredDocs.length} {filteredDocs.length === 1 ? 'document' : 'documents'}
                        </div>
                    )}
                </div>

                <ClientDocumentsTable
                    documents={paginatedDocs}
                    loading={loading}
                    showClient={!isClientAccount}
                    canDelete={Boolean(authUser?.is_super_admin)}
                    busyAction={busyAction}
                    startIndex={(safePage - 1) * pageSize}
                    emptyMessage='No documents uploaded for the selected month yet. Click "Upload Document" to add one.'
                    onFileAction={handleFileAction}
                    onDelete={handleDelete}
                />

                {!loading && filteredDocs.length > 0 && (
                    <PaginationBar
                        totalItems={filteredDocs.length}
                        currentPage={safePage}
                        pageSize={pageSize}
                        onPageChange={setCurrentPage}
                        onPageSizeChange={(size) => {
                            setPageSize(size);
                            setCurrentPage(1);
                        }}
                        itemLabel="documents"
                    />
                )}
            </div>

            <DocumentPreviewModal doc={previewDoc} onClose={() => setPreviewDoc(null)} />

            {isClientAccount && uploadModal && (
                <Modal title="Upload Monthly Document" onClose={closeUploadModal}>
                    <form onSubmit={handleUpload} style={{ display: 'flex', flexDirection: 'column', gap: '0.95rem' }}>
                        <UploadErrorBanner message={uploadError} />
                        {!isClientAccount && (
                            <div>
                                <label style={labelStyle}>Client *</label>
                                <select
                                    style={inputStyle}
                                    required
                                    disabled={uploading}
                                    value={form.client_id}
                                    onChange={(e) => setForm({ ...form, client_id: e.target.value })}
                                >
                                    <option value="" disabled>Select a client</option>
                                    {clients.map(c => (
                                        <option key={c.id} value={c.id}>{c.name}</option>
                                    ))}
                                </select>
                            </div>
                        )}
                        <div>
                            <label style={labelStyle}>Month (Previous or Current Month) *</label>
                            <div style={{ display: 'grid', gridTemplateColumns: activeMonths.length > 1 ? '1fr 1fr' : '1fr', gap: '0.65rem' }}>
                                {activeMonths.map((m) => {
                                    const checked = form.month === m.month;
                                    return (
                                        <label
                                            key={m.month}
                                            style={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '0.55rem',
                                                padding: '0.65rem 0.8rem',
                                                borderRadius: '8px',
                                                border: checked ? '1px solid #1d4ed8' : '1px solid #cbd5e1',
                                                backgroundColor: checked ? '#eff6ff' : '#ffffff',
                                                cursor: uploading ? 'not-allowed' : 'pointer',
                                                fontSize: '0.86rem',
                                                color: checked ? '#1e3a8a' : '#334155',
                                                fontWeight: checked ? 600 : 500,
                                            }}
                                        >
                                            <input
                                                type="checkbox"
                                                disabled={uploading}
                                                checked={checked}
                                                onChange={() => setForm({ ...form, month: m.month })}
                                                style={{ width: '16px', height: '16px', accentColor: '#1d4ed8', cursor: uploading ? 'not-allowed' : 'pointer' }}
                                            />
                                            <span>
                                                {m.label}{' '}
                                                <span style={{ fontSize: '0.76rem', color: checked ? '#1d4ed8' : '#64748b', fontWeight: 500 }}>
                                                    ({m.is_current ? 'Current' : 'Previous'})
                                                </span>
                                            </span>
                                        </label>
                                    );
                                })}
                            </div>
                        </div>
                        <div>
                            <label style={labelStyle}>Category *</label>
                            <select
                                style={inputStyle}
                                required
                                disabled={uploading}
                                value={form.category}
                                onChange={(e) => setForm({ ...form, category: e.target.value })}
                            >
                                {categories.map(c => <option key={c} value={c}>{c}</option>)}
                            </select>
                        </div>
                        <div>
                            <label style={labelStyle}>
                                Document Title <span style={{ fontWeight: 400, color: '#94a3b8' }}>(optional)</span>
                            </label>
                            <input
                                style={inputStyle}
                                disabled={uploading}
                                placeholder="Optional — uses file name if left blank"
                                value={form.title}
                                onChange={(e) => setForm({ ...form, title: e.target.value })}
                            />
                        </div>
                        <div>
                            <label style={labelStyle}>File (PDF, Word, Excel) *</label>
                            <FilePickerField
                                file={form.file}
                                disabled={uploading}
                                onInvalidFile={(msg) => setUploadError(msg)}
                                onSelect={handleFileSelect}
                            />
                            {resumeNotice && (
                                <div style={{ marginTop: '0.45rem', padding: '0.45rem 0.7rem', borderRadius: '6px', backgroundColor: '#eff6ff', border: '1px solid #bfdbfe', color: '#1d4ed8', fontSize: '0.78rem', fontWeight: 500 }}>
                                    {resumeNotice}
                                </div>
                            )}
                        </div>
                        <div>
                            <label style={labelStyle}>Notes</label>
                            <textarea
                                style={{ ...inputStyle, minHeight: '70px', resize: 'vertical' }}
                                disabled={uploading}
                                placeholder="Optional details for our compliance team"
                                value={form.notes}
                                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                            />
                        </div>

                        <UploadProgressBox
                            uploading={uploading}
                            paused={Boolean(!uploading && pausedSession)}
                            phase={uploadPhase}
                            progress={uploadProgress}
                            file={form.file}
                            monthLabel={activeMonths.find(m => m.month === form.month)?.label}
                            statusNote={uploadStatusNote}
                        />

                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
                            <button type="button" style={{ ...secondaryBtn, opacity: uploading ? 0.6 : 1, cursor: uploading ? 'not-allowed' : 'pointer' }} disabled={uploading} onClick={closeUploadModal}>
                                Cancel
                            </button>
                            {!uploading && pausedSession && uploadError ? (
                                <RetryUploadButton onClick={() => runUpload(pausedSession.uploadId)} disabled={uploading} />
                            ) : (
                                <button type="submit" style={{ ...primaryBtn, opacity: uploading ? 0.85 : 1, cursor: uploading ? 'wait' : 'pointer' }} disabled={uploading}>
                                    {uploading ? (
                                        <>
                                            <Loader2 size={15} className="animate-spin" />
                                            <span>Uploading ({uploadProgress}%)...</span>
                                        </>
                                    ) : pausedSession ? (
                                        'Resume Upload'
                                    ) : (
                                        'Upload Document'
                                    )}
                                </button>
                            )}
                        </div>
                    </form>
                </Modal>
            )}
        </div>
    );
};

export default ClientDocuments;
