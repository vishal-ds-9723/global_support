import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import axios from 'axios';
import { Loader2, AlertCircle, FileText, Upload, Eye, Download, Trash2, X, RotateCw } from 'lucide-react';
import { errorMessage, inputStyle } from './ui';
import { formatIndianDate } from '../helpers';

export const formatBytes = (bytes) => {
    if (!bytes && bytes !== 0) return '';
    if (bytes >= 1073741824) return `${(bytes / 1073741824).toFixed(2)} GB`;
    if (bytes >= 1048576) return `${(bytes / 1048576).toFixed(2)} MB`;
    if (bytes >= 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${bytes} B`;
};

export const parseFormattedSize = (label) => {
    if (!label || typeof label !== 'string') return 0;
    const m = label.trim().match(/^([\d.,]+)\s*(B|KB|MB|GB)$/i);
    if (!m) return 0;
    const num = parseFloat(m[1].replace(/,/g, ''));
    if (!Number.isFinite(num)) return 0;
    const unit = m[2].toUpperCase();
    if (unit === 'GB') return Math.round(num * 1073741824);
    if (unit === 'MB') return Math.round(num * 1048576);
    if (unit === 'KB') return Math.round(num * 1024);
    return Math.round(num);
};

export const sumDocSizes = (docs = []) => {
    const totalBytes = docs.reduce((sum, d) => sum + parseFormattedSize(d?.file_size), 0);
    return totalBytes > 0 ? formatBytes(totalBytes) : '0 B';
};

export const downloadOrPreviewClientDoc = async (doc, inline = false) => {
    try {
        const res = await axios.get(`/api/client-documents/${doc.id}/download`, {
            params: inline ? { inline: 1 } : {},
            responseType: 'blob',
        });
        const contentType = res.headers['content-type'] || 'application/octet-stream';
        const blob = new Blob([res.data], { type: contentType });
        const url = window.URL.createObjectURL(blob);

        if (inline) {
            window.open(url, '_blank', 'noopener,noreferrer');
            setTimeout(() => window.URL.revokeObjectURL(url), 60000);
        } else {
            const link = document.createElement('a');
            link.href = url;
            link.download = doc.file_name || 'document';
            document.body.appendChild(link);
            link.click();
            link.remove();
            setTimeout(() => window.URL.revokeObjectURL(url), 10000);
        }
    } catch (err) {
        alert(errorMessage(err, 'Failed to load document file.'));
    }
};

export const UPLOAD_CHUNK_SIZE = 5 * 1024 * 1024; // 5 MB per chunk
const UPLOAD_SESSION_STORAGE_PREFIX = 'gs_client_upload_v1_';
const UPLOAD_SESSION_TTL_MS = 24 * 60 * 60 * 1000;
const MAX_CHUNK_AUTO_RETRIES = 3;

const buildUploadStorageKey = (scopeKey, file) => {
    if (!file) return null;
    const scope = scopeKey || 'default';
    return `${UPLOAD_SESSION_STORAGE_PREFIX}${scope}_${file.name}_${file.size}_${file.lastModified || 0}`;
};

export const getSavedUploadId = (scopeKey, file) => {
    const key = buildUploadStorageKey(scopeKey, file);
    if (!key) return null;
    try {
        const raw = window.localStorage.getItem(key);
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        if (!parsed?.upload_id || !parsed?.savedAt || Date.now() - parsed.savedAt > UPLOAD_SESSION_TTL_MS) {
            window.localStorage.removeItem(key);
            return null;
        }
        return parsed.upload_id;
    } catch {
        return null;
    }
};

export const saveUploadId = (scopeKey, file, uploadId) => {
    const key = buildUploadStorageKey(scopeKey, file);
    if (!key || !uploadId) return;
    try {
        window.localStorage.setItem(key, JSON.stringify({ upload_id: uploadId, savedAt: Date.now() }));
    } catch {
        // Ignore storage quota errors
    }
};

export const clearSavedUploadId = (scopeKey, file) => {
    const key = buildUploadStorageKey(scopeKey, file);
    if (!key) return;
    try {
        window.localStorage.removeItem(key);
    } catch {
        // Ignore storage errors
    }
};

export const isTransientUploadError = (err) => {
    if (!err || axios.isCancel(err) || err.name === 'CanceledError' || err.name === 'AbortError') {
        return false;
    }
    if (!err.response) return true;
    const status = err.response.status;
    return status === 408 || status === 429 || status >= 500;
};

const sleepWithAbort = (ms, signal) => new Promise((resolve, reject) => {
    if (signal?.aborted) {
        reject(new DOMException('Aborted', 'AbortError'));
        return;
    }
    const timer = setTimeout(() => {
        if (signal) signal.removeEventListener('abort', onAbort);
        resolve();
    }, ms);
    const onAbort = () => {
        clearTimeout(timer);
        reject(new DOMException('Aborted', 'AbortError'));
    };
    if (signal) signal.addEventListener('abort', onAbort, { once: true });
});

export const uploadClientDocumentResumable = async ({
    file,
    month,
    title,
    category,
    notes,
    clientId,
    scopeKey,
    existingUploadId,
    signal,
    onProgress,
    onStatusChange,
}) => {
    const chunkSize = UPLOAD_CHUNK_SIZE;
    const totalChunks = Math.max(1, Math.ceil(file.size / chunkSize));
    const resumeId = existingUploadId || getSavedUploadId(scopeKey, file);

    onStatusChange?.('Preparing upload session...');

    const initRes = await axios.post('/api/client-documents/uploads/init', {
        client_id: clientId || undefined,
        month,
        title,
        category,
        notes: notes || '',
        file_name: file.name,
        file_size: file.size,
        chunk_size: chunkSize,
        total_chunks: totalChunks,
        upload_id: resumeId || undefined,
    }, { signal });

    const sessionData = initRes.data?.data;
    const uploadId = sessionData.upload_id;

    if (sessionData.status === 'completed' && sessionData.document) {
        clearSavedUploadId(scopeKey, file);
        onProgress?.({ percent: 100, uploadedBytes: file.size, totalBytes: file.size, phase: 'assembling' });
        return sessionData.document;
    }

    saveUploadId(scopeKey, file, uploadId);

    const serverChunkSize = sessionData.chunk_size || chunkSize;
    const serverTotalChunks = sessionData.total_chunks || totalChunks;
    const uploadedSet = new Set(sessionData.uploaded_chunks || []);

    const getChunkSize = (index) => (
        index < serverTotalChunks - 1
            ? serverChunkSize
            : Math.max(0, file.size - (serverTotalChunks - 1) * serverChunkSize)
    );

    const computeCompletedBytes = () => {
        let bytes = 0;
        uploadedSet.forEach((idx) => {
            bytes += getChunkSize(idx);
        });
        return Math.min(file.size, bytes);
    };

    let completedBytes = computeCompletedBytes();
    const initialPct = Math.round((completedBytes * 100) / file.size);
    onProgress?.({
        percent: initialPct,
        uploadedBytes: completedBytes,
        totalBytes: file.size,
        phase: 'uploading',
        uploadId,
    });

    for (let index = 0; index < serverTotalChunks; index++) {
        if (signal?.aborted) {
            throw new DOMException('Aborted', 'AbortError');
        }
        if (uploadedSet.has(index)) {
            continue;
        }

        const start = index * serverChunkSize;
        const end = Math.min(file.size, start + serverChunkSize);
        const chunkBlob = file.slice(start, end);
        const expectedBytes = end - start;

        let chunkUploaded = false;
        for (let attempt = 0; attempt <= MAX_CHUNK_AUTO_RETRIES; attempt++) {
            try {
                if (attempt === 0) {
                    onStatusChange?.(`Uploading part ${index + 1} of ${serverTotalChunks}...`);
                }
                const fd = new FormData();
                fd.append('chunk_index', String(index));
                fd.append('chunk', chunkBlob, `chunk_${index}.part`);

                await axios.post(`/api/client-documents/uploads/${uploadId}/chunk`, fd, {
                    headers: { 'Content-Type': 'multipart/form-data' },
                    signal,
                    onUploadProgress: (progressEvent) => {
                        const inFlight = Math.min(expectedBytes, progressEvent.loaded || 0);
                        const loaded = Math.min(file.size, completedBytes + inFlight);
                        const pct = Math.min(99, Math.round((loaded * 100) / file.size));
                        onProgress?.({
                            percent: pct,
                            uploadedBytes: loaded,
                            totalBytes: file.size,
                            phase: 'uploading',
                            uploadId,
                        });
                    },
                });

                uploadedSet.add(index);
                completedBytes = computeCompletedBytes();
                const pct = Math.min(99, Math.round((completedBytes * 100) / file.size));
                onProgress?.({
                    percent: pct,
                    uploadedBytes: completedBytes,
                    totalBytes: file.size,
                    phase: 'uploading',
                    uploadId,
                });
                chunkUploaded = true;
                break;
            } catch (err) {
                if (signal?.aborted || axios.isCancel(err) || err.name === 'AbortError' || err.name === 'CanceledError') {
                    throw err;
                }

                const transient = isTransientUploadError(err);
                if (!transient || attempt >= MAX_CHUNK_AUTO_RETRIES) {
                    const currentPct = Math.round((completedBytes * 100) / file.size);
                    err.uploadMeta = {
                        uploadId,
                        percent: currentPct,
                        uploadedBytes: completedBytes,
                        totalBytes: file.size,
                        failedChunkNumber: index + 1,
                        totalChunks: serverTotalChunks,
                        transient,
                    };
                    throw err;
                }

                const waitMs = 1000 * (2 ** attempt);
                onStatusChange?.(`Connection unstable on part ${index + 1}/${serverTotalChunks} — retrying (${attempt + 1}/${MAX_CHUNK_AUTO_RETRIES})...`);
                await sleepWithAbort(waitMs, signal);
            }
        }

        if (!chunkUploaded) {
            break;
        }
    }

    onProgress?.({
        percent: 100,
        uploadedBytes: file.size,
        totalBytes: file.size,
        phase: 'assembling',
        uploadId,
    });
    onStatusChange?.('All parts received — assembling & verifying document...');

    for (let attempt = 0; attempt <= 2; attempt++) {
        try {
            const finalRes = await axios.post(`/api/client-documents/uploads/${uploadId}/finalize`, {}, { signal });
            clearSavedUploadId(scopeKey, file);
            return finalRes.data?.data;
        } catch (err) {
            if (signal?.aborted || axios.isCancel(err) || err.name === 'AbortError' || err.name === 'CanceledError') {
                throw err;
            }
            const transient = isTransientUploadError(err);
            if (!transient || attempt >= 2) {
                err.uploadMeta = {
                    uploadId,
                    percent: 100,
                    uploadedBytes: file.size,
                    totalBytes: file.size,
                    failedChunkNumber: serverTotalChunks,
                    totalChunks: serverTotalChunks,
                    transient,
                    assembling: true,
                };
                throw err;
            }
            onStatusChange?.(`Finalizing timed out — verifying saved document (${attempt + 1}/2)...`);
            await sleepWithAbort(1200 * (attempt + 1), signal);
        }
    }

    return null;
};

export const UploadErrorBanner = ({ message }) => {
    if (!message) return null;

    return (
        <div
            role="alert"
            style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '0.55rem',
                padding: '0.7rem 0.85rem',
                borderRadius: '8px',
                border: '1px solid #fecaca',
                backgroundColor: '#fef2f2',
                color: '#b91c1c',
                fontSize: '0.84rem',
                lineHeight: 1.4,
            }}
        >
            <AlertCircle size={16} style={{ flexShrink: 0, marginTop: '2px' }} />
            <span>{message}</span>
        </div>
    );
};

export const FileIconToast = ({ fileName }) => {
    const [pos, setPos] = useState(null);
    const triggerRef = useRef(null);

    if (!fileName) return null;

    const open = () => {
        if (!triggerRef.current) return;
        const rect = triggerRef.current.getBoundingClientRect();
        const maxWidth = Math.min(360, window.innerWidth - 24);
        const left = Math.max(12, Math.min(rect.left, window.innerWidth - maxWidth - 12));
        const showBelow = rect.top < 64;
        setPos({
            left,
            top: showBelow ? rect.bottom + 8 : rect.top - 8,
            showBelow,
            maxWidth,
        });
    };

    const close = () => setPos(null);

    return (
        <>
            <span
                ref={triggerRef}
                tabIndex={0}
                aria-label={fileName}
                onMouseEnter={open}
                onMouseLeave={close}
                onFocus={open}
                onBlur={close}
                style={{
                    position: 'relative',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: '32px',
                    height: '32px',
                    borderRadius: '8px',
                    backgroundColor: '#eff6ff',
                    border: '1px solid #bfdbfe',
                    color: '#1d4ed8',
                    cursor: 'pointer',
                    flexShrink: 0,
                }}
            >
                <FileText size={17} />
            </span>
            {pos && createPortal(
                <span
                    role="tooltip"
                    style={{
                        position: 'fixed',
                        left: `${pos.left}px`,
                        top: `${pos.top}px`,
                        transform: pos.showBelow ? 'none' : 'translateY(-100%)',
                        padding: '6px 10px',
                        borderRadius: '8px',
                        backgroundColor: '#0f172a',
                        color: '#ffffff',
                        fontSize: '0.76rem',
                        fontWeight: 500,
                        lineHeight: 1.35,
                        maxWidth: `${pos.maxWidth}px`,
                        wordBreak: 'break-word',
                        boxShadow: '0 10px 25px rgba(15, 23, 42, 0.24)',
                        zIndex: 9999,
                        pointerEvents: 'none',
                    }}
                >
                    {fileName}
                </span>,
                document.body
            )}
        </>
    );
};

export const CircularProgressRing = ({ percent = 0, size = 48, strokeWidth = 4, spinning = false }) => {
    const pct = Math.min(100, Math.max(0, percent || 0));
    const radius = (size - strokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (pct / 100) * circumference;

    return (
        <div
            style={{
                position: 'relative',
                width: `${size}px`,
                height: `${size}px`,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
            }}
        >
            {spinning ? (
                <Loader2 size={size * 0.68} className="animate-spin" style={{ color: '#1d4ed8' }} />
            ) : (
                <>
                    <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
                        <circle
                            cx={size / 2}
                            cy={size / 2}
                            r={radius}
                            fill="none"
                            stroke="#dbeafe"
                            strokeWidth={strokeWidth}
                        />
                        <circle
                            cx={size / 2}
                            cy={size / 2}
                            r={radius}
                            fill="none"
                            stroke="#1d4ed8"
                            strokeWidth={strokeWidth}
                            strokeLinecap="round"
                            strokeDasharray={circumference}
                            strokeDashoffset={offset}
                            style={{ transition: 'stroke-dashoffset 180ms ease' }}
                        />
                    </svg>
                    <span
                        style={{
                            position: 'absolute',
                            fontSize: '0.7rem',
                            fontWeight: 600,
                            color: '#1e3a8a',
                            fontVariantNumeric: 'tabular-nums',
                        }}
                    >
                        {pct}%
                    </span>
                </>
            )}
        </div>
    );
};

const ALLOWED_EXTENSIONS = ['pdf', 'doc', 'docx', 'xls', 'xlsx'];

export const isAllowedClientDocFile = (file) => {
    if (!file || !file.name) return false;
    const ext = file.name.split('.').pop()?.toLowerCase() || '';
    return ALLOWED_EXTENSIONS.includes(ext);
};

export const FilePickerField = ({ file, disabled, onSelect, onInvalidFile }) => {
    const inputRef = useRef(null);
    const timerRef = useRef(null);
    const [selecting, setSelecting] = useState(false);

    useEffect(() => () => {
        if (timerRef.current) clearTimeout(timerRef.current);
    }, []);

    const handleFileChange = (chosen) => {
        if (timerRef.current) clearTimeout(timerRef.current);

        if (!chosen) {
            setSelecting(false);
            onSelect(null);
            return;
        }

        if (!isAllowedClientDocFile(chosen)) {
            setSelecting(false);
            if (inputRef.current) inputRef.current.value = '';
            onSelect(null);
            onInvalidFile?.('Only PDF (.pdf), Word (.doc, .docx), and Excel (.xls, .xlsx) files are allowed.');
            return;
        }

        setSelecting(true);
        onSelect(chosen);

        Promise.resolve(chosen.slice(0, 4).arrayBuffer().catch(() => null)).finally(() => {
            timerRef.current = setTimeout(() => {
                setSelecting(false);
            }, 350);
        });
    };

    return (
        <div
            style={{
                ...inputStyle,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '0.75rem',
                padding: '0.45rem 0.65rem',
                minHeight: '46px',
            }}
        >
            <input
                ref={inputRef}
                type="file"
                disabled={disabled || selecting}
                accept=".pdf,.doc,.docx,.xls,.xlsx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                onChange={(e) => handleFileChange(e.target.files?.[0] || null)}
                style={{ display: 'none' }}
            />
            <button
                type="button"
                disabled={disabled || selecting}
                onClick={() => inputRef.current?.click()}
                style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '0.42rem 0.85rem',
                    borderRadius: '6px',
                    border: '1px solid #cbd5e1',
                    backgroundColor: '#f8fafc',
                    color: '#0f172a',
                    fontSize: '0.84rem',
                    fontWeight: 500,
                    cursor: disabled || selecting ? 'not-allowed' : 'pointer',
                    whiteSpace: 'nowrap',
                }}
            >
                {selecting ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
                <span>{selecting ? 'Loading...' : file ? 'Change File' : 'Choose File'}</span>
            </button>

            {selecting ? (
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', color: '#1d4ed8', fontSize: '0.8rem', fontWeight: 500 }}>
                    <Loader2 size={18} className="animate-spin" />
                    <span>Reading file...</span>
                </div>
            ) : file ? (
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.55rem' }}>
                    <FileIconToast fileName={file.name} />
                    <span style={{ fontSize: '0.82rem', fontWeight: 600, color: '#0f172a', whiteSpace: 'nowrap' }}>
                        {formatBytes(file.size)}
                    </span>
                </div>
            ) : (
                <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>No file selected</span>
            )}
        </div>
    );
};

export const UploadProgressBox = ({ uploading, paused, phase, progress, file, monthLabel, statusNote }) => {
    if (!uploading && !paused) return null;

    const pct = Math.min(100, Math.max(0, progress || 0));
    const totalSizeText = file?.size ? formatBytes(file.size) : '';
    const uploadedText = file?.size ? formatBytes(Math.round((file.size * pct) / 100)) : '';
    const isAssembling = uploading && (phase === 'assembling' || pct >= 100);

    let statusText = statusNote;
    if (!statusText) {
        if (paused) {
            statusText = `Paused at ${pct}% — ready to resume`;
        } else if (isAssembling) {
            statusText = 'Saving file to monthly folder...';
        } else {
            statusText = `Uploading${monthLabel ? ` to ${monthLabel}` : ''}...`;
        }
    }

    const boxColors = paused
        ? { border: '1px solid #fde68a', backgroundColor: '#fffbeb', title: '#92400e', ring: '#d97706' }
        : { border: '1px solid #dbeafe', backgroundColor: '#eff6ff', title: '#1e3a8a', ring: '#1d4ed8' };

    return (
        <div
            aria-live="polite"
            style={{
                padding: '0.85rem 1rem',
                borderRadius: '10px',
                border: boxColors.border,
                backgroundColor: boxColors.backgroundColor,
                display: 'flex',
                alignItems: 'center',
                gap: '0.85rem',
            }}
        >
            {paused ? (
                <div
                    style={{
                        width: '48px',
                        height: '48px',
                        borderRadius: '9999px',
                        border: '3px solid #f59e0b',
                        backgroundColor: '#fef3c7',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '0.72rem',
                        fontWeight: 700,
                        color: '#92400e',
                        flexShrink: 0,
                    }}
                >
                    {pct}%
                </div>
            ) : (
                <CircularProgressRing percent={pct} size={48} strokeWidth={4} spinning={isAssembling} />
            )}
            <div style={{ minWidth: 0, flex: 1 }}>
                <div style={{ fontSize: '0.85rem', fontWeight: 600, color: boxColors.title }}>{statusText}</div>
                {totalSizeText && (
                    <div style={{ fontSize: '0.78rem', color: '#475569', marginTop: '2px' }}>
                        {uploadedText} / {totalSizeText}
                    </div>
                )}
            </div>
        </div>
    );
};

export const RetryUploadButton = ({ onClick, disabled }) => (
    <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '0.55rem 1.15rem',
            backgroundColor: '#d97706',
            color: '#ffffff',
            border: 'none',
            borderRadius: '8px',
            cursor: disabled ? 'not-allowed' : 'pointer',
            fontWeight: 600,
            fontSize: '0.88rem',
        }}
    >
        <RotateCw size={15} />
        <span>Retry Upload</span>
    </button>
);

const cleanTh = {
    padding: '0.75rem 1.15rem',
    color: '#64748b',
    fontWeight: 600,
    fontSize: '0.72rem',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    borderBottom: '1px solid #e2e8f0',
    whiteSpace: 'nowrap',
    textAlign: 'left',
    backgroundColor: '#f8fafc',
};

const cleanTd = {
    padding: '0.85rem 1.15rem',
    color: '#334155',
    fontSize: '0.86rem',
    borderBottom: '1px solid #e2e8f0',
    verticalAlign: 'middle',
};

const iconActionBtn = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '32px',
    height: '32px',
    borderRadius: '8px',
    border: '1px solid #e2e8f0',
    backgroundColor: '#ffffff',
    color: '#475569',
    cursor: 'pointer',
    transition: 'background-color 150ms ease, border-color 150ms ease, color 150ms ease',
};

const ActionIconButton = ({ label, icon, loading = false, danger = false, disabled = false, onClick }) => {
    const [pos, setPos] = useState(null);
    const btnRef = useRef(null);
    const hovered = Boolean(pos);

    const open = () => {
        if (!btnRef.current) return;
        const rect = btnRef.current.getBoundingClientRect();
        const showBelow = rect.top < 54;
        setPos({
            right: Math.max(12, window.innerWidth - rect.right),
            top: showBelow ? rect.bottom + 7 : rect.top - 7,
            showBelow,
        });
    };

    const close = () => setPos(null);

    const baseBg = hovered
        ? (danger ? '#fef2f2' : '#eff6ff')
        : '#ffffff';
    const baseBorder = hovered
        ? (danger ? '#fca5a5' : '#bfdbfe')
        : (danger ? '#fecaca' : '#e2e8f0');
    const baseColor = danger
        ? '#dc2626'
        : (hovered ? '#1d4ed8' : '#475569');

    return (
        <>
            <button
                ref={btnRef}
                type="button"
                aria-label={label}
                disabled={disabled}
                onClick={onClick}
                onMouseEnter={open}
                onMouseLeave={close}
                onFocus={open}
                onBlur={close}
                style={{
                    ...iconActionBtn,
                    backgroundColor: baseBg,
                    borderColor: baseBorder,
                    color: baseColor,
                    cursor: disabled ? 'wait' : 'pointer',
                }}
            >
                {loading ? <Loader2 size={15} className="animate-spin" /> : icon}
            </button>
            {pos && createPortal(
                <span
                    role="tooltip"
                    style={{
                        position: 'fixed',
                        right: `${pos.right}px`,
                        top: `${pos.top}px`,
                        transform: pos.showBelow ? 'none' : 'translateY(-100%)',
                        padding: '5px 9px',
                        borderRadius: '7px',
                        backgroundColor: '#0f172a',
                        color: '#ffffff',
                        fontSize: '0.73rem',
                        fontWeight: 500,
                        whiteSpace: 'nowrap',
                        boxShadow: '0 8px 20px rgba(15, 23, 42, 0.22)',
                        zIndex: 9999,
                        pointerEvents: 'none',
                    }}
                >
                    {label}
                </span>,
                document.body
            )}
        </>
    );
};

const DocKindIcon = ({ kind }) => {
    if (kind === 'excel') {
        return (
            <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true" style={{ flexShrink: 0 }}>
                <rect x="2" y="2" width="16" height="16" rx="3" fill="#DCFCE7" stroke="#15803D" strokeWidth="1.4" />
                <path d="M6.5 6.5L13.5 13.5M13.5 6.5L6.5 13.5" stroke="#15803D" strokeWidth="1.7" strokeLinecap="round" />
            </svg>
        );
    }
    if (kind === 'word') {
        return (
            <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true" style={{ flexShrink: 0 }}>
                <rect x="2" y="2" width="16" height="16" rx="3" fill="#DBEAFE" stroke="#1D4ED8" strokeWidth="1.4" />
                <path d="M5.5 7L7.3 13.2L10 8.2L12.7 13.2L14.5 7" stroke="#1D4ED8" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
        );
    }
    if (kind === 'pdf') {
        return (
            <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true" style={{ flexShrink: 0 }}>
                <path d="M4 2.5C4 1.94772 4.44772 1.5 5 1.5H12.2L16.5 5.8V17.5C16.5 18.0523 16.0523 18.5 15.5 18.5H5C4.44772 18.5 4 18.0523 4 17.5V2.5Z" fill="#FEE2E2" stroke="#B91C1C" strokeWidth="1.4" />
                <path d="M12 1.5V6H16.5" stroke="#B91C1C" strokeWidth="1.3" />
                <text x="10.2" y="14.2" textAnchor="middle" fill="#B91C1C" fontSize="5.4" fontWeight="700" fontFamily="sans-serif">PDF</text>
            </svg>
        );
    }
    return <FileText size={15} style={{ flexShrink: 0 }} />;
};

export const getFileTypeMeta = (fileType, fileName) => {
    const ext = (fileType || (fileName ? fileName.split('.').pop() : '') || '').toLowerCase().trim();
    if (ext === 'xlsx' || ext === 'xls') {
        return {
            kind: 'excel',
            label: `Excel (${ext.toUpperCase()})`,
            color: '#15803d',
            bg: '#f0fdf4',
            border: '#bbf7d0',
        };
    }
    if (ext === 'docx' || ext === 'doc') {
        return {
            kind: 'word',
            label: `Word (${ext.toUpperCase()})`,
            color: '#1d4ed8',
            bg: '#eff6ff',
            border: '#bfdbfe',
        };
    }
    if (ext === 'pdf') {
        return {
            kind: 'pdf',
            label: 'PDF',
            color: '#b91c1c',
            bg: '#fef2f2',
            border: '#fecaca',
        };
    }
    if (!ext) return null;
    return {
        kind: 'other',
        label: ext.toUpperCase(),
        color: '#475569',
        bg: '#f8fafc',
        border: '#cbd5e1',
    };
};

export const FileTypeBadge = ({ fileType, fileName }) => {
    const meta = getFileTypeMeta(fileType, fileName);
    if (!meta) return <span style={{ color: '#94a3b8' }}>-</span>;

    return (
        <span
            style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '3px 8px',
                borderRadius: '4px',
                border: `1px solid ${meta.border}`,
                backgroundColor: meta.bg,
                color: meta.color,
                fontSize: '0.75rem',
                fontWeight: 600,
                whiteSpace: 'nowrap',
            }}
        >
            <DocKindIcon kind={meta.kind} />
            <span>{meta.label}</span>
        </span>
    );
};

export const ClientDocumentsTable = ({
    documents,
    loading = false,
    showClient = false,
    showUploader = false,
    canDelete = false,
    busyAction = null,
    newDocIds = null,
    startIndex = 0,
    emptyMessage = 'No documents in this folder yet.',
    onFileAction,
    onDelete,
}) => {
    const colCount = 9 + (showClient ? 1 : 0) + (showUploader ? 1 : 0);

    return (
        <div style={{ overflowX: 'auto' }}>
            <table className="clean-bordered-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                    <tr>
                        <th style={{ ...cleanTh, width: '64px' }}>Sr. No.</th>
                        <th style={cleanTh}>Document</th>
                        {showClient && <th style={cleanTh}>Client</th>}
                        <th style={cleanTh}>Month</th>
                        <th style={cleanTh}>Category</th>
                        <th style={cleanTh}>Notes</th>
                        <th style={cleanTh}>File Type</th>
                        <th style={cleanTh}>Size</th>
                        {showUploader && <th style={cleanTh}>Contact Person</th>}
                        <th style={cleanTh}>Upload Date &amp; Time (IST)</th>
                        <th style={{ ...cleanTh, textAlign: 'right' }}>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {loading ? (
                        <tr>
                            <td colSpan={colCount} style={{ ...cleanTd, textAlign: 'center', padding: '3rem 1rem', color: '#64748b' }}>
                                Loading documents...
                            </td>
                        </tr>
                    ) : documents.length === 0 ? (
                        <tr>
                            <td colSpan={colCount} style={{ ...cleanTd, textAlign: 'center', padding: '3rem 1rem', color: '#64748b' }}>
                                {emptyMessage}
                            </td>
                        </tr>
                    ) : documents.map((doc, index) => (
                        <tr key={doc.id} className="clean-table-row">
                            <td style={{ ...cleanTd, whiteSpace: 'nowrap', color: '#64748b', fontWeight: 500, fontVariantNumeric: 'tabular-nums' }}>
                                {startIndex + index + 1}
                            </td>
                            <td style={cleanTd}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem' }}>
                                    <FileIconToast fileName={doc.file_name} />
                                    <div style={{ minWidth: 0 }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                                            <span style={{ fontWeight: 500, color: '#0f172a', lineHeight: 1.35 }}>{doc.title}</span>
                                            {newDocIds?.has(doc.id) && (
                                                <span style={{ fontSize: '0.68rem', fontWeight: 600, padding: '1px 6px', borderRadius: '999px', backgroundColor: '#dcfce7', color: '#166534' }}>
                                                    New
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </td>
                            {showClient && (
                                <td style={{ ...cleanTd, whiteSpace: 'nowrap', fontWeight: 500, color: '#0f172a' }}>
                                    {doc.client?.name || '-'}
                                </td>
                            )}
                            <td style={{ ...cleanTd, whiteSpace: 'nowrap', color: '#475569' }}>
                                {doc.month_label}
                            </td>
                            <td style={cleanTd}>
                                <span style={{ display: 'inline-block', padding: '3px 9px', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 500, backgroundColor: '#f1f5f9', color: '#334155', whiteSpace: 'nowrap' }}>
                                    {doc.category}
                                </span>
                            </td>
                            <td style={{ ...cleanTd, color: doc.notes ? '#334155' : '#94a3b8', maxWidth: '240px', whiteSpace: 'normal', wordBreak: 'break-word', lineHeight: 1.4 }}>
                                {doc.notes || '-'}
                            </td>
                            <td style={{ ...cleanTd, whiteSpace: 'nowrap' }}>
                                <FileTypeBadge fileType={doc.file_type} fileName={doc.file_name} />
                            </td>
                            <td style={{ ...cleanTd, whiteSpace: 'nowrap', fontWeight: 500, color: '#0f172a', fontVariantNumeric: 'tabular-nums' }}>
                                {doc.file_size || '-'}
                            </td>
                            {showUploader && (
                                <td style={{ ...cleanTd, whiteSpace: 'nowrap', color: '#475569' }}>
                                    {doc.uploader?.name || '-'}
                                </td>
                            )}
                            <td style={{ ...cleanTd, whiteSpace: 'nowrap', color: '#475569', fontSize: '0.82rem' }}>
                                {doc.created_at ? `${formatIndianDate(doc.created_at)} IST` : '-'}
                            </td>
                            <td style={{ ...cleanTd, textAlign: 'right', whiteSpace: 'nowrap' }}>
                                <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'flex-end', gap: '0.4rem' }}>
                                    <ActionIconButton
                                        label="View"
                                        icon={<Eye size={15} />}
                                        loading={busyAction === `${doc.id}-view`}
                                        disabled={busyAction === `${doc.id}-view`}
                                        onClick={() => onFileAction(doc, true)}
                                    />
                                    <ActionIconButton
                                        label="Download"
                                        icon={<Download size={15} />}
                                        loading={busyAction === `${doc.id}-dl`}
                                        disabled={busyAction === `${doc.id}-dl`}
                                        onClick={() => onFileAction(doc, false)}
                                    />
                                    {canDelete && (
                                        <ActionIconButton
                                            label="Delete"
                                            icon={<Trash2 size={15} />}
                                            danger
                                            onClick={() => onDelete(doc)}
                                        />
                                    )}
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export const PaginationBar = ({
    totalItems = 0,
    currentPage = 1,
    pageSize = 10,
    onPageChange,
    onPageSizeChange,
    itemLabel = 'items',
    pageSizeOptions = [10, 20, 50, 100],
}) => {
    if (totalItems <= 0) return null;

    const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
    const safePage = Math.min(Math.max(1, currentPage), totalPages);
    const startItem = (safePage - 1) * pageSize + 1;
    const endItem = Math.min(totalItems, safePage * pageSize);

    const pages = [];
    if (totalPages <= 7) {
        for (let p = 1; p <= totalPages; p++) pages.push(p);
    } else {
        pages.push(1);
        if (safePage > 3) pages.push('...');
        const from = Math.max(2, safePage - 1);
        const to = Math.min(totalPages - 1, safePage + 1);
        for (let p = from; p <= to; p++) pages.push(p);
        if (safePage < totalPages - 2) pages.push('...');
        pages.push(totalPages);
    }

    const navBtnStyle = (disabled) => ({
        padding: '0.38rem 0.72rem',
        borderRadius: '6px',
        border: '1px solid #cbd5e1',
        backgroundColor: disabled ? '#f8fafc' : '#ffffff',
        color: disabled ? '#94a3b8' : '#334155',
        fontSize: '0.8rem',
        fontWeight: 500,
        cursor: disabled ? 'not-allowed' : 'pointer',
    });

    return (
        <div
            style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '0.85rem',
                flexWrap: 'wrap',
                padding: '0.85rem 1.15rem',
                borderTop: '1px solid #e2e8f0',
                backgroundColor: '#ffffff',
            }}
        >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', flexWrap: 'wrap', fontSize: '0.82rem', color: '#475569' }}>
                <span>
                    Showing <strong style={{ color: '#0f172a' }}>{startItem}–{endItem}</strong> of <strong style={{ color: '#0f172a' }}>{totalItems}</strong> {itemLabel}
                </span>
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: '#64748b' }}>
                    <span>Per page</span>
                    <select
                        value={pageSize}
                        onChange={(e) => onPageSizeChange(Number(e.target.value))}
                        aria-label="Rows per page"
                        style={{
                            padding: '0.3rem 0.5rem',
                            borderRadius: '6px',
                            border: '1px solid #cbd5e1',
                            backgroundColor: '#ffffff',
                            color: '#0f172a',
                            fontSize: '0.8rem',
                            fontWeight: 500,
                            cursor: 'pointer',
                        }}
                    >
                        {pageSizeOptions.map(opt => (
                            <option key={opt} value={opt}>{opt}</option>
                        ))}
                    </select>
                </label>
            </div>

            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', flexWrap: 'wrap' }}>
                <button
                    type="button"
                    disabled={safePage <= 1}
                    onClick={() => onPageChange(safePage - 1)}
                    style={navBtnStyle(safePage <= 1)}
                >
                    Previous
                </button>
                {pages.map((p, idx) => (
                    p === '...' ? (
                        <span key={`gap-${idx}`} style={{ padding: '0 0.35rem', color: '#94a3b8', fontSize: '0.82rem' }}>...</span>
                    ) : (
                        <button
                            key={p}
                            type="button"
                            onClick={() => onPageChange(p)}
                            style={{
                                minWidth: '32px',
                                height: '30px',
                                padding: '0 0.5rem',
                                borderRadius: '6px',
                                border: p === safePage ? '1px solid #0f172a' : '1px solid #cbd5e1',
                                backgroundColor: p === safePage ? '#0f172a' : '#ffffff',
                                color: p === safePage ? '#ffffff' : '#334155',
                                fontSize: '0.8rem',
                                fontWeight: p === safePage ? 600 : 500,
                                cursor: 'pointer',
                            }}
                        >
                            {p}
                        </button>
                    )
                ))}
                <button
                    type="button"
                    disabled={safePage >= totalPages}
                    onClick={() => onPageChange(safePage + 1)}
                    style={navBtnStyle(safePage >= totalPages)}
                >
                    Next
                </button>
            </div>
        </div>
    );
};

export const DocumentPreviewModal = ({ doc, onClose }) => {
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [preview, setPreview] = useState(null);
    const [pdfUrl, setPdfUrl] = useState(null);
    const [sheetIndex, setSheetIndex] = useState(0);

    useEffect(() => {
        if (!doc) return undefined;
        let active = true;
        let objectUrl = null;

        setLoading(true);
        setError(null);
        setPreview(null);
        setPdfUrl(null);
        setSheetIndex(0);

        const load = async () => {
            try {
                const res = await axios.get(`/api/client-documents/${doc.id}/preview`);
                const data = res.data.data;
                if (!active) return;

                if (data.kind === 'pdf') {
                    const blobRes = await axios.get(`/api/client-documents/${doc.id}/download`, {
                        params: { inline: 1 },
                        responseType: 'blob',
                    });
                    if (!active) return;
                    const blob = new Blob([blobRes.data], { type: 'application/pdf' });
                    objectUrl = window.URL.createObjectURL(blob);
                    setPdfUrl(objectUrl);
                }
                setPreview(data);
            } catch (err) {
                if (active) setError(errorMessage(err, 'Failed to load document preview.'));
            } finally {
                if (active) setLoading(false);
            }
        };

        load();

        return () => {
            active = false;
            if (objectUrl) window.URL.revokeObjectURL(objectUrl);
        };
    }, [doc]);

    if (!doc) return null;

    const currentSheet = preview?.kind === 'xlsx' ? (preview.sheets?.[sheetIndex] || null) : null;

    return (
        <div
            onClick={onClose}
            style={{
                position: 'fixed',
                inset: 0,
                backgroundColor: 'rgba(15, 23, 42, 0.58)',
                backdropFilter: 'blur(2px)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 1100,
                padding: '1rem',
            }}
        >
            <div
                onClick={(e) => e.stopPropagation()}
                style={{
                    backgroundColor: '#ffffff',
                    borderRadius: '14px',
                    width: '100%',
                    maxWidth: '960px',
                    maxHeight: '90vh',
                    display: 'flex',
                    flexDirection: 'column',
                    overflow: 'hidden',
                    boxShadow: '0 24px 48px -12px rgba(15, 23, 42, 0.28)',
                }}
            >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', padding: '1rem 1.25rem', borderBottom: '1px solid #e2e8f0', backgroundColor: '#f8fafc' }}>
                    <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: '1rem', fontWeight: 600, color: '#0f172a', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {doc.title}
                        </div>
                        <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '2px' }}>
                            {doc.file_name}{doc.file_size ? ` · ${doc.file_size}` : ''}
                        </div>
                    </div>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', flexShrink: 0 }}>
                        <button
                            type="button"
                            onClick={() => downloadOrPreviewClientDoc(doc, false)}
                            style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '6px',
                                padding: '0.45rem 0.85rem',
                                borderRadius: '8px',
                                border: '1px solid #cbd5e1',
                                backgroundColor: '#ffffff',
                                color: '#0f172a',
                                fontSize: '0.82rem',
                                fontWeight: 500,
                                cursor: 'pointer',
                            }}
                        >
                            <Download size={14} /> Download
                        </button>
                        <button
                            type="button"
                            onClick={onClose}
                            aria-label="Close preview"
                            style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                width: '34px',
                                height: '34px',
                                borderRadius: '8px',
                                border: '1px solid #e2e8f0',
                                backgroundColor: '#ffffff',
                                color: '#64748b',
                                cursor: 'pointer',
                            }}
                        >
                            <X size={18} />
                        </button>
                    </div>
                </div>

                <div style={{ flex: 1, overflow: 'auto', padding: preview?.kind === 'pdf' ? '0.75rem' : '1.25rem', backgroundColor: '#f1f5f9' }}>
                    {loading ? (
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '4rem 1rem', gap: '0.75rem', color: '#475569' }}>
                            <Loader2 size={28} className="animate-spin" color="#1d4ed8" />
                            <span style={{ fontSize: '0.88rem', fontWeight: 500 }}>Loading preview...</span>
                        </div>
                    ) : error ? (
                        <UploadErrorBanner message={error} />
                    ) : preview?.kind === 'pdf' && pdfUrl ? (
                        <iframe
                            src={pdfUrl}
                            title={doc.title}
                            style={{ width: '100%', height: '72vh', border: '1px solid #e2e8f0', borderRadius: '8px', backgroundColor: '#ffffff' }}
                        />
                    ) : preview?.kind === 'xlsx' ? (
                        <div style={{ backgroundColor: '#ffffff', borderRadius: '10px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
                            {preview.sheets?.length > 1 && (
                                <div style={{ display: 'flex', gap: '0.4rem', padding: '0.65rem 0.85rem', borderBottom: '1px solid #e2e8f0', backgroundColor: '#f8fafc', overflowX: 'auto' }}>
                                    {preview.sheets.map((s, idx) => (
                                        <button
                                            key={s.name || idx}
                                            type="button"
                                            onClick={() => setSheetIndex(idx)}
                                            style={{
                                                padding: '0.35rem 0.75rem',
                                                borderRadius: '6px',
                                                border: idx === sheetIndex ? '1px solid #1d4ed8' : '1px solid #e2e8f0',
                                                backgroundColor: idx === sheetIndex ? '#eff6ff' : '#ffffff',
                                                color: idx === sheetIndex ? '#1d4ed8' : '#475569',
                                                fontSize: '0.78rem',
                                                fontWeight: 500,
                                                cursor: 'pointer',
                                                whiteSpace: 'nowrap',
                                            }}
                                        >
                                            {s.name}
                                        </button>
                                    ))}
                                </div>
                            )}
                            {!currentSheet || currentSheet.rows.length === 0 ? (
                                <div style={{ padding: '3rem', textAlign: 'center', color: '#64748b', fontSize: '0.88rem' }}>
                                    This worksheet is empty.
                                </div>
                            ) : (
                                <div style={{ overflow: 'auto', maxHeight: '66vh' }}>
                                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.82rem' }}>
                                        <tbody>
                                            {currentSheet.rows.map((row, rIdx) => (
                                                <tr key={rIdx} style={{ backgroundColor: rIdx === 0 ? '#f8fafc' : (rIdx % 2 === 1 ? '#ffffff' : '#fafbfc') }}>
                                                    <td style={{ padding: '0.45rem 0.65rem', border: '1px solid #e2e8f0', color: '#94a3b8', fontSize: '0.72rem', textAlign: 'center', backgroundColor: '#f8fafc', width: '42px', fontVariantNumeric: 'tabular-nums' }}>
                                                        {rIdx + 1}
                                                    </td>
                                                    {row.map((cell, cIdx) => (
                                                        <td
                                                            key={cIdx}
                                                            style={{
                                                                padding: '0.45rem 0.75rem',
                                                                border: '1px solid #e2e8f0',
                                                                color: '#0f172a',
                                                                fontWeight: rIdx === 0 ? 600 : 400,
                                                                whiteSpace: 'nowrap',
                                                            }}
                                                        >
                                                            {cell}
                                                        </td>
                                                    ))}
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                            {currentSheet?.truncated && (
                                <div style={{ padding: '0.55rem 0.85rem', borderTop: '1px solid #e2e8f0', backgroundColor: '#fffbeb', color: '#92400e', fontSize: '0.78rem' }}>
                                    Showing first 150 rows. Click Download to view the full workbook.
                                </div>
                            )}
                        </div>
                    ) : preview?.kind === 'docx' ? (
                        <div style={{ backgroundColor: '#ffffff', borderRadius: '10px', border: '1px solid #e2e8f0', padding: '1.75rem 2rem', maxWidth: '780px', margin: '0 auto', color: '#1e293b', lineHeight: 1.65, fontSize: '0.92rem' }}>
                            {preview.blocks?.length === 0 ? (
                                <p style={{ color: '#64748b', textAlign: 'center' }}>No readable text found in this document.</p>
                            ) : (
                                preview.blocks.map((block, bIdx) => (
                                    block.type === 'table' ? (
                                        <div key={bIdx} style={{ overflowX: 'auto', margin: '1rem 0' }}>
                                            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.84rem' }}>
                                                <tbody>
                                                    {block.rows.map((row, rIdx) => (
                                                        <tr key={rIdx}>
                                                            {row.map((cell, cIdx) => (
                                                                <td key={cIdx} style={{ border: '1px solid #cbd5e1', padding: '0.45rem 0.65rem', verticalAlign: 'top' }}>
                                                                    {cell}
                                                                </td>
                                                            ))}
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    ) : (
                                        <p key={bIdx} style={{ margin: '0 0 0.75rem' }}>{block.text}</p>
                                    )
                                ))
                            )}
                        </div>
                    ) : (
                        <div style={{ backgroundColor: '#ffffff', borderRadius: '10px', border: '1px solid #e2e8f0', padding: '2.5rem 1.5rem', textAlign: 'center', color: '#475569' }}>
                            <p style={{ margin: '0 0 1rem', fontSize: '0.9rem' }}>
                                {preview?.message || 'Inline preview is not available for this file format.'}
                            </p>
                            <button
                                type="button"
                                onClick={() => downloadOrPreviewClientDoc(doc, false)}
                                style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '6px',
                                    padding: '0.55rem 1.15rem',
                                    borderRadius: '8px',
                                    border: 'none',
                                    backgroundColor: '#0f172a',
                                    color: '#ffffff',
                                    fontSize: '0.85rem',
                                    fontWeight: 500,
                                    cursor: 'pointer',
                                }}
                            >
                                <Download size={15} /> Download File
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
