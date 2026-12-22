import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import {
    FileText,
    Video,
    Layers,
    UploadCloud,
    ArrowLeft,
    CheckCircle,
    AlertCircle,
    X,
    Play,
    Film,
    FileCode,
    Sparkles
} from 'lucide-react';

const LABOUR_CODE_CATEGORIES = [
    {
        id: 'Code on Wages 2019',
        name: 'Code on Wages 2019',
        desc: 'Wage definitions, salary registers, minimum wages, and payment rules.'
    },
    {
        id: 'Code on Social Security 2020',
        name: 'Code on Social Security 2020',
        desc: 'PF, ESIC contributions, statutory benefits, and employee coverage.'
    },
    {
        id: 'Occupational Safety, Health and Working Conditions Code 2020',
        name: 'Occupational Safety, Health and Working Conditions Code 2020',
        desc: 'Workplace safety, factory health standards, environment, and hours.'
    },
    {
        id: 'Industrial Relations Code 2020',
        name: 'Industrial Relations Code 2020',
        desc: 'Employer-worker relations, trade unions, dispute resolution, and standing orders.'
    }
];

const AddDocument = () => {
    const navigate = useNavigate();

    // Form fields
    const [title, setTitle] = useState('');
    const [category, setCategory] = useState('Code on Wages 2019');
    const [contentType, setContentType] = useState('document'); // 'document' | 'video' | 'both'
    const [documentDate, setDocumentDate] = useState('');
    const [description, setDescription] = useState('');
    const [isPublic, setIsPublic] = useState(true);

    // Files
    const [docFile, setDocFile] = useState(null);
    const [videoFile, setVideoFile] = useState(null);
    const [videoPreviewUrl, setVideoPreviewUrl] = useState(null);

    // Status
    const [uploading, setUploading] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);
    const [errorMsg, setErrorMsg] = useState(null);
    const [successMsg, setSuccessMsg] = useState(null);

    const docInputRef = useRef(null);
    const videoInputRef = useRef(null);

    // Generate/revoke video object URL for preview
    useEffect(() => {
        if (videoFile) {
            const url = URL.createObjectURL(videoFile);
            setVideoPreviewUrl(url);
            return () => URL.revokeObjectURL(url);
        } else {
            setVideoPreviewUrl(null);
        }
    }, [videoFile]);

    const MAX_DOC_SIZE = 50 * 1024 * 1024; // 50 MB
    const MAX_VIDEO_SIZE = 100 * 1024 * 1024; // 100 MB

    const handleDocChange = (file) => {
        if (!file) return;
        setErrorMsg(null);

        // Strict PDF check
        const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
        if (!isPdf) {
            setErrorMsg('Invalid file format. Document upload only accepts PDF (.pdf) format.');
            setDocFile(null);
            if (docInputRef.current) docInputRef.current.value = '';
            return;
        }

        // 50 MB limit check
        if (file.size > MAX_DOC_SIZE) {
            setErrorMsg(`File size (${(file.size / 1024 / 1024).toFixed(1)} MB) exceeds the 50 MB limit for PDF documents.`);
            setDocFile(null);
            if (docInputRef.current) docInputRef.current.value = '';
            return;
        }

        setDocFile(file);
        if (!title) {
            const nameWithoutExt = file.name.replace(/\.[^/.]+$/, '');
            setTitle(nameWithoutExt.replace(/[-_]/g, ' '));
        }
    };

    const handleVideoChange = (file) => {
        if (!file) return;
        setErrorMsg(null);

        // 100 MB limit check
        if (file.size > MAX_VIDEO_SIZE) {
            setErrorMsg(`Video size (${(file.size / 1024 / 1024).toFixed(1)} MB) exceeds the 100 MB limit for videos.`);
            setVideoFile(null);
            if (videoInputRef.current) videoInputRef.current.value = '';
            return;
        }

        setVideoFile(file);
        if (!title) {
            const nameWithoutExt = file.name.replace(/\.[^/.]+$/, '');
            setTitle(nameWithoutExt.replace(/[-_]/g, ' '));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrorMsg(null);
        setSuccessMsg(null);

        if (['document', 'both'].includes(contentType) && !docFile) {
            setErrorMsg('Please select a PDF document (up to 50 MB) to upload.');
            return;
        }

        if (['video', 'both'].includes(contentType) && !videoFile) {
            setErrorMsg('Please select a video file (up to 100 MB) to upload.');
            return;
        }

        setUploading(true);
        setUploadProgress(0);

        const formData = new FormData();
        formData.append('title', title);
        formData.append('category', category);
        formData.append('content_type', contentType);
        formData.append('description', description);
        if (documentDate) {
            formData.append('document_date', documentDate);
        }
        formData.append('is_public', isPublic ? '1' : '0');

        if (docFile && ['document', 'both'].includes(contentType)) {
            formData.append('file', docFile);
        }

        if (videoFile && ['video', 'both'].includes(contentType)) {
            formData.append('video', videoFile);
        }

        try {
            const res = await axios.post('/api/documents', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                },
                onUploadProgress: (progressEvent) => {
                    if (progressEvent.total) {
                        const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
                        setUploadProgress(percent);
                    }
                }
            });

            if (res.data.success) {
                setSuccessMsg('Resource uploaded successfully! Redirecting to library...');
                setTimeout(() => {
                    navigate('/documents');
                }, 1200);
            }
        } catch (error) {
            console.error('Upload error:', error);
            setErrorMsg(error.response?.data?.message || 'Failed to upload resource. Please ensure documents are valid PDFs.');
        } finally {
            setUploading(false);
        }
    };

    // Styling constants - Clean, Wide & Modern
    const cleanCard = {
        background: '#FFFFFF',
        borderRadius: '12px',
        border: '1px solid #E2E8F0',
        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.04), 0 1px 2px rgba(0, 0, 0, 0.02)',
        padding: '1.75rem',
        boxSizing: 'border-box',
        marginBottom: '1.5rem'
    };

    const cleanInput = {
        background: '#FFFFFF',
        borderRadius: '8px',
        border: '1px solid #CBD5E1',
        padding: '0.8rem 1rem',
        outline: 'none',
        width: '100%',
        color: '#0F172A',
        fontSize: '0.925rem',
        boxSizing: 'border-box'
    };

    return (
        <div style={{ background: '#F8FAFC', minHeight: 'calc(100vh - 70px)', padding: '2rem', boxSizing: 'border-box', fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" }}>
            {/* Widened container: 1350px for spacious, ergonomic viewing */}
            <div style={{ maxWidth: '1350px', margin: '0 auto' }}>
                
                {/* Top Navigation & Header */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.75rem' }}>
                    <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '0.4rem' }}>
                            <Link
                                to="/documents"
                                style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: '#64748B', textDecoration: 'none', fontSize: '0.875rem', fontWeight: '500' }}
                            >
                                <ArrowLeft size={16} /> Back to Resource Library
                            </Link>
                        </div>
                        <h1 style={{ color: '#0F172A', fontSize: '1.85rem', margin: 0, fontWeight: '700', letterSpacing: '-0.02em' }}>
                            Add Labour Code Resource
                        </h1>
                        <p style={{ margin: '0.25rem 0 0 0', color: '#64748B', fontSize: '0.925rem' }}>
                            Upload PDF statutory documents, video guides, or both across the 4 Key Labour Law Codes.
                        </p>
                    </div>

                    <Link
                        to="/documents"
                        style={{
                            padding: '0.65rem 1.25rem',
                            backgroundColor: '#FFFFFF',
                            color: '#475569',
                            border: '1px solid #CBD5E1',
                            borderRadius: '8px',
                            fontWeight: '600',
                            fontSize: '0.875rem',
                            textDecoration: 'none'
                        }}
                    >
                        Cancel
                    </Link>
                </div>

                {errorMsg && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', backgroundColor: '#FEF2F2', color: '#DC2626', border: '1px solid #FEE2E2', padding: '0.9rem 1.25rem', borderRadius: '8px', marginBottom: '1.5rem', fontSize: '0.925rem' }}>
                        <AlertCircle size={20} /> {errorMsg}
                    </div>
                )}

                {successMsg && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', backgroundColor: '#F0FDF4', color: '#16A34A', border: '1px solid #DCFCE7', padding: '0.9rem 1.25rem', borderRadius: '8px', marginBottom: '1.5rem', fontSize: '0.925rem' }}>
                        <CheckCircle size={20} /> {successMsg}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    {/* Section 1: Choose Labour Law Code Category (Wide 4-Column Grid) */}
                    <div style={cleanCard}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                            <div>
                                <h3 style={{ margin: 0, color: '#0F172A', fontSize: '1.15rem', fontWeight: '600' }}>
                                    1. Select Labour Law Code <span style={{ color: '#E11D48' }}>*</span>
                                </h3>
                                <p style={{ margin: '0.2rem 0 0 0', color: '#64748B', fontSize: '0.85rem' }}>
                                    Assign this resource to one of the four Key Labour Law Codes.
                                </p>
                            </div>
                            <span style={{ fontSize: '0.75rem', fontWeight: '600', backgroundColor: '#F1F5F9', color: '#003B70', padding: '4px 10px', borderRadius: '6px' }}>
                                Selected: {category}
                            </span>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem' }}>
                            {LABOUR_CODE_CATEGORIES.map((cat) => {
                                const isSelected = category === cat.id;
                                return (
                                    <div
                                        key={cat.id}
                                        onClick={() => setCategory(cat.id)}
                                        style={{
                                            padding: '1.25rem',
                                            borderRadius: '10px',
                                            border: isSelected ? '2px solid #003B70' : '1px solid #E2E8F0',
                                            backgroundColor: isSelected ? '#F0F7FF' : '#FFFFFF',
                                            cursor: 'pointer',
                                            transition: 'all 0.15s',
                                            display: 'flex',
                                            flexDirection: 'column',
                                            justifyContent: 'space-between',
                                            boxShadow: isSelected ? '0 4px 6px -1px rgba(0, 59, 112, 0.1)' : 'none'
                                        }}
                                    >
                                        <div>
                                            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '8px', marginBottom: '0.4rem' }}>
                                                <h4 style={{ margin: 0, color: isSelected ? '#003B70' : '#0F172A', fontSize: '0.95rem', fontWeight: '700', lineHeight: 1.4 }}>
                                                    {cat.name}
                                                </h4>
                                                <div
                                                    style={{
                                                        width: '18px',
                                                        height: '18px',
                                                        borderRadius: '50%',
                                                        border: isSelected ? '5px solid #003B70' : '2px solid #CBD5E1',
                                                        backgroundColor: '#FFFFFF',
                                                        flexShrink: 0,
                                                        marginTop: '2px'
                                                    }}
                                                />
                                            </div>
                                            <p style={{ margin: 0, color: '#64748B', fontSize: '0.8rem', lineHeight: 1.45 }}>
                                                {cat.desc}
                                            </p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Section 2: Choose Content Type (2-Column Grid) */}
                    <div style={cleanCard}>
                        <h3 style={{ margin: '0 0 0.4rem 0', color: '#0F172A', fontSize: '1.15rem', fontWeight: '600' }}>
                            2. Choose Resource Type <span style={{ color: '#E11D48' }}>*</span>
                        </h3>
                        <p style={{ margin: '0 0 1.25rem 0', color: '#64748B', fontSize: '0.85rem' }}>
                            Select the type of media you want to upload (PDF Document up to 50 MB or Video up to 100 MB).
                        </p>

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.25rem' }}>
                            {/* Option 1: PDF Document */}
                            <div
                                onClick={() => setContentType('document')}
                                style={{
                                    padding: '1.5rem 1.25rem',
                                    borderRadius: '10px',
                                    border: contentType === 'document' ? '2px solid #003B70' : '1px solid #E2E8F0',
                                    backgroundColor: contentType === 'document' ? '#F0F7FF' : '#FFFFFF',
                                    cursor: 'pointer',
                                    textAlign: 'center',
                                    transition: 'all 0.15s',
                                    boxShadow: contentType === 'document' ? '0 4px 6px -1px rgba(0, 59, 112, 0.12)' : 'none'
                                }}
                            >
                                <div style={{ width: '48px', height: '48px', borderRadius: '10px', backgroundColor: '#EFF6FF', color: '#003B70', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 0.75rem auto', border: '1px solid #BFDBFE' }}>
                                    <FileText size={26} />
                                </div>
                                <h4 style={{ margin: '0 0 0.25rem 0', color: '#0F172A', fontSize: '1.05rem', fontWeight: '700' }}>PDF Document</h4>
                                <p style={{ margin: 0, color: '#64748B', fontSize: '0.85rem' }}>Statutory PDF gazettes, guidelines, forms</p>
                                <span style={{ display: 'inline-block', marginTop: '8px', fontSize: '0.75rem', fontWeight: '700', color: '#003B70', backgroundColor: '#EFF6FF', padding: '3px 10px', borderRadius: '6px', border: '1px solid #BFDBFE' }}>
                                    Strictly .PDF • Max 50 MB
                                </span>
                            </div>

                            {/* Option 2: Video */}
                            <div
                                onClick={() => setContentType('video')}
                                style={{
                                    padding: '1.5rem 1.25rem',
                                    borderRadius: '10px',
                                    border: contentType === 'video' ? '2px solid #003B70' : '1px solid #E2E8F0',
                                    backgroundColor: contentType === 'video' ? '#F0F7FF' : '#FFFFFF',
                                    cursor: 'pointer',
                                    textAlign: 'center',
                                    transition: 'all 0.15s',
                                    boxShadow: contentType === 'video' ? '0 4px 6px -1px rgba(0, 59, 112, 0.12)' : 'none'
                                }}
                            >
                                <div style={{ width: '48px', height: '48px', borderRadius: '10px', backgroundColor: '#E0F2FE', color: '#0284C7', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 0.75rem auto', border: '1px solid #BAE6FD' }}>
                                    <Video size={26} />
                                </div>
                                <h4 style={{ margin: '0 0 0.25rem 0', color: '#0F172A', fontSize: '1.05rem', fontWeight: '700' }}>Video Guide</h4>
                                <p style={{ margin: 0, color: '#64748B', fontSize: '0.85rem' }}>MP4, WebM, MOV video walkthroughs</p>
                                <span style={{ display: 'inline-block', marginTop: '8px', fontSize: '0.75rem', fontWeight: '700', color: '#0284C7', backgroundColor: '#E0F2FE', padding: '3px 10px', borderRadius: '6px', border: '1px solid #BAE6FD' }}>
                                    Video Formats • Max 100 MB
                                </span>
                            </div>

                            {/* Option 3: Both */}
                            <div
                                onClick={() => setContentType('both')}
                                style={{
                                    padding: '1.5rem 1.25rem',
                                    borderRadius: '10px',
                                    border: contentType === 'both' ? '2px solid #003B70' : '1px solid #E2E8F0',
                                    backgroundColor: contentType === 'both' ? '#F0F7FF' : '#FFFFFF',
                                    cursor: 'pointer',
                                    textAlign: 'center',
                                    transition: 'all 0.15s',
                                    boxShadow: contentType === 'both' ? '0 4px 6px -1px rgba(0, 59, 112, 0.12)' : 'none'
                                }}
                            >
                                <div style={{ width: '48px', height: '48px', borderRadius: '10px', backgroundColor: '#F0FDF4', color: '#16A34A', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 0.75rem auto', border: '1px solid #BBF7D0' }}>
                                    <div style={{ display: 'flex', gap: '2px' }}>
                                        <FileText size={20} />
                                        <Video size={20} />
                                    </div>
                                </div>
                                <h4 style={{ margin: '0 0 0.25rem 0', color: '#0F172A', fontSize: '1.05rem', fontWeight: '700' }}>Both (PDF & Video)</h4>
                                <p style={{ margin: 0, color: '#64748B', fontSize: '0.85rem' }}>Upload both document and walkthrough</p>
                                <span style={{ display: 'inline-block', marginTop: '8px', fontSize: '0.75rem', fontWeight: '700', color: '#16A34A', backgroundColor: '#F0FDF4', padding: '3px 10px', borderRadius: '6px', border: '1px solid #BBF7D0' }}>
                                    Best Experience
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Section 3: Wide Upload Dropzones & Live Previews */}
                    <div style={cleanCard}>
                        <h3 style={{ margin: '0 0 0.4rem 0', color: '#0F172A', fontSize: '1.15rem', fontWeight: '600' }}>
                            3. Upload File & Live Preview <span style={{ color: '#E11D48' }}>*</span>
                        </h3>
                        <p style={{ margin: '0 0 1.5rem 0', color: '#64748B', fontSize: '0.85rem' }}>
                            Upload your {contentType === 'document' ? 'PDF document (max 50 MB)' : 'video guide (max 100 MB)'}. Live interactive preview appears instantly below.
                        </p>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1.5rem' }}>
                            
                            {/* PDF Document Upload Zone */}
                            {['document', 'both'].includes(contentType) && (
                                <div>
                                    <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: '#334155', fontWeight: '600', marginBottom: '8px', fontSize: '0.9rem' }}>
                                        <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                            <FileText size={16} color="#003B70" /> PDF Document
                                        </span>
                                        <span style={{ fontSize: '0.75rem', color: '#003B70', backgroundColor: '#EFF6FF', padding: '2px 8px', borderRadius: '4px', fontWeight: '700', border: '1px solid #BFDBFE' }}>
                                            PDF ONLY • MAX 50 MB
                                        </span>
                                    </label>

                                    <div
                                        onDragOver={(e) => e.preventDefault()}
                                        onDrop={(e) => {
                                             e.preventDefault();
                                             if (e.dataTransfer.files && e.dataTransfer.files[0]) handleDocChange(e.dataTransfer.files[0]);
                                        }}
                                        onClick={() => docInputRef.current?.click()}
                                        style={{
                                            border: '2px dashed #CBD5E1',
                                            borderRadius: '10px',
                                            padding: '2.5rem 1.5rem',
                                            textAlign: 'center',
                                            cursor: 'pointer',
                                            backgroundColor: docFile ? '#F0FDF4' : '#F8FAFC',
                                            transition: 'all 0.15s'
                                        }}
                                    >
                                        <input
                                            type="file"
                                            ref={docInputRef}
                                            onChange={(e) => e.target.files && handleDocChange(e.target.files[0])}
                                            style={{ display: 'none' }}
                                            accept=".pdf,application/pdf"
                                        />

                                        {docFile ? (
                                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.75rem 1rem', backgroundColor: '#FFFFFF', borderRadius: '8px', border: '1px solid #DCFCE7' }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                                                    <div style={{ padding: '10px', backgroundColor: '#FEE2E2', color: '#DC2626', borderRadius: '8px' }}>
                                                        <FileText size={28} />
                                                    </div>
                                                    <div style={{ textAlign: 'left' }}>
                                                        <p style={{ margin: 0, fontWeight: '700', color: '#0F172A', fontSize: '0.95rem' }}>{docFile.name}</p>
                                                        <span style={{ fontSize: '0.8rem', color: '#16A34A', fontWeight: '500' }}>
                                                            PDF Validated • {(docFile.size / 1024 / 1024).toFixed(2)} MB
                                                        </span>
                                                    </div>
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        setDocFile(null);
                                                        if (docInputRef.current) docInputRef.current.value = '';
                                                    }}
                                                    style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#94A3B8', padding: '6px' }}
                                                    title="Remove PDF"
                                                >
                                                    <X size={20} />
                                                </button>
                                            </div>
                                        ) : (
                                            <div>
                                                <div style={{ width: '48px', height: '48px', borderRadius: '50%', backgroundColor: '#FEE2E2', color: '#DC2626', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 10px auto' }}>
                                                    <UploadCloud size={26} />
                                                </div>
                                                <p style={{ margin: '0 0 4px 0', fontWeight: '600', color: '#0F172A', fontSize: '0.95rem' }}>
                                                    Click or Drag PDF file here
                                                </p>
                                                <span style={{ fontSize: '0.8rem', color: '#64748B' }}>
                                                    Only <strong>.pdf</strong> documents are accepted
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* Video Upload Zone & Live Preview Player */}
                            {['video', 'both'].includes(contentType) && (
                                <div>
                                    <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: '#334155', fontWeight: '600', marginBottom: '8px', fontSize: '0.9rem' }}>
                                        <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                            <Video size={16} color="#003B70" /> Video File
                                        </span>
                                        <span style={{ fontSize: '0.75rem', fontWeight: '700', color: '#0369A1', backgroundColor: '#E0F2FE', padding: '2px 8px', borderRadius: '4px', border: '1px solid #BAE6FD' }}>
                                            VIDEO FORMATS • MAX 100 MB
                                        </span>
                                    </label>

                                    <div
                                        onDragOver={(e) => e.preventDefault()}
                                        onDrop={(e) => {
                                            e.preventDefault();
                                            if (e.dataTransfer.files && e.dataTransfer.files[0]) handleVideoChange(e.dataTransfer.files[0]);
                                        }}
                                        onClick={() => videoInputRef.current?.click()}
                                        style={{
                                            border: '2px dashed #CBD5E1',
                                            borderRadius: '10px',
                                            padding: '2.5rem 1.5rem',
                                            textAlign: 'center',
                                            cursor: 'pointer',
                                            backgroundColor: videoFile ? '#F0F7FF' : '#F8FAFC',
                                            transition: 'all 0.15s'
                                        }}
                                    >
                                        <input
                                            type="file"
                                            ref={videoInputRef}
                                            onChange={(e) => e.target.files && handleVideoChange(e.target.files[0])}
                                            style={{ display: 'none' }}
                                            accept="video/*,.mp4,.webm,.ogg,.mov,.avi,.mkv"
                                        />

                                        {videoFile ? (
                                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.75rem 1rem', backgroundColor: '#FFFFFF', borderRadius: '8px', border: '1px solid #BAE6FD' }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                                                    <div style={{ padding: '10px', backgroundColor: '#E0F2FE', color: '#0284C7', borderRadius: '8px' }}>
                                                        <Film size={28} />
                                                    </div>
                                                    <div style={{ textAlign: 'left' }}>
                                                        <p style={{ margin: 0, fontWeight: '700', color: '#0F172A', fontSize: '0.95rem' }}>{videoFile.name}</p>
                                                        <span style={{ fontSize: '0.8rem', color: '#0284C7', fontWeight: '500' }}>
                                                            Video Ready • {(videoFile.size / 1024 / 1024).toFixed(2)} MB (Max 100 MB)
                                                        </span>
                                                    </div>
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        setVideoFile(null);
                                                        if (videoInputRef.current) videoInputRef.current.value = '';
                                                    }}
                                                    style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#94A3B8', padding: '6px' }}
                                                    title="Remove Video"
                                                >
                                                    <X size={20} />
                                                </button>
                                            </div>
                                        ) : (
                                            <div>
                                                <div style={{ width: '48px', height: '48px', borderRadius: '50%', backgroundColor: '#E0F2FE', color: '#0284C7', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 10px auto' }}>
                                                    <Film size={26} />
                                                </div>
                                                <p style={{ margin: '0 0 4px 0', fontWeight: '600', color: '#0F172A', fontSize: '0.95rem' }}>
                                                    Click or Drag Video file here
                                                </p>
                                                <span style={{ fontSize: '0.8rem', color: '#64748B' }}>
                                                    MP4, WebM, MOV, MKV (Up to 100 MB)
                                                </span>
                                            </div>
                                        )}
                                    </div>

                                    {/* Live Video Player Preview */}
                                    {videoPreviewUrl && (
                                        <div style={{ marginTop: '1.25rem', padding: '1.25rem', backgroundColor: '#0F172A', borderRadius: '10px' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                                                <span style={{ color: '#E2E8F0', fontSize: '0.85rem', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                                    <Play size={14} color="#38BDF8" /> Live Video Preview Player
                                                </span>
                                                <span style={{ color: '#38BDF8', fontSize: '0.8rem' }}>
                                                    {videoFile?.name}
                                                </span>
                                            </div>
                                            <div style={{ position: 'relative', borderRadius: '8px', overflow: 'hidden', backgroundColor: '#000' }}>
                                                <video
                                                    controls
                                                    src={videoPreviewUrl}
                                                    style={{ width: '100%', maxHeight: '360px', display: 'block', margin: '0 auto' }}
                                                />
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Section 4: Resource Details & Description */}
                    <div style={cleanCard}>
                        <h3 style={{ margin: '0 0 0.4rem 0', color: '#0F172A', fontSize: '1.15rem', fontWeight: '600' }}>
                            4. Title & Description
                        </h3>
                        <p style={{ margin: '0 0 1.25rem 0', color: '#64748B', fontSize: '0.85rem' }}>
                            Provide descriptive details for this statutory compliance resource.
                        </p>

                        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.25rem', marginBottom: '1.25rem' }}>
                            {/* Title */}
                            <div>
                                <label style={{ display: 'block', color: '#334155', fontWeight: '600', marginBottom: '6px', fontSize: '0.9rem' }}>
                                    Resource Title <span style={{ color: '#E11D48' }}>*</span>
                                </label>
                                <input
                                    type="text"
                                    required
                                    placeholder="e.g. Code on Wages 2019 - Comprehensive Employer Guide & Video"
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    style={cleanInput}
                                />
                            </div>

                            {/* Date */}
                            <div>
                                <label style={{ display: 'block', color: '#334155', fontWeight: '600', marginBottom: '6px', fontSize: '0.9rem' }}>
                                    Document Date
                                </label>
                                <input
                                    type="date"
                                    value={documentDate}
                                    onChange={(e) => setDocumentDate(e.target.value)}
                                    style={cleanInput}
                                />
                            </div>
                        </div>

                        {/* Description */}
                        <div>
                            <label style={{ display: 'block', color: '#334155', fontWeight: '600', marginBottom: '6px', fontSize: '0.9rem' }}>
                                Description / Compliance Summary
                            </label>
                            <textarea
                                rows="3"
                                placeholder="Provide brief highlights of the statutory rules, key compliance dates, or employer checklist..."
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                style={{ ...cleanInput, resize: 'vertical' }}
                            />
                        </div>
                    </div>

                    {/* Progress Bar if Uploading */}
                    {uploading && uploadProgress > 0 && (
                        <div style={{ ...cleanCard, padding: '1.25rem' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', fontSize: '0.875rem', color: '#334155', fontWeight: '600' }}>
                                <span>Uploading resource files...</span>
                                <span>{uploadProgress}%</span>
                            </div>
                            <div style={{ width: '100%', height: '8px', backgroundColor: '#E2E8F0', borderRadius: '4px', overflow: 'hidden' }}>
                                <div
                                    style={{
                                        width: `${uploadProgress}%`,
                                        height: '100%',
                                        backgroundColor: '#08763F',
                                        transition: 'width 0.2s'
                                    }}
                                />
                            </div>
                        </div>
                    )}

                    {/* Action Bar */}
                    <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '1rem', marginTop: '1rem' }}>
                        <Link
                            to="/documents"
                            style={{
                                padding: '0.8rem 1.75rem',
                                backgroundColor: '#F1F5F9',
                                color: '#475569',
                                border: '1px solid #E2E8F0',
                                borderRadius: '8px',
                                fontWeight: '600',
                                fontSize: '0.925rem',
                                textDecoration: 'none',
                                display: 'inline-flex',
                                alignItems: 'center'
                            }}
                        >
                            Cancel
                        </Link>
                        <button
                            type="submit"
                            disabled={uploading}
                            style={{
                                padding: '0.8rem 2.25rem',
                                backgroundColor: '#08763F',
                                color: '#ffffff',
                                border: 'none',
                                borderRadius: '8px',
                                fontWeight: '600',
                                fontSize: '0.95rem',
                                cursor: 'pointer',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '8px',
                                opacity: uploading ? 0.7 : 1,
                                boxShadow: '0 2px 4px rgba(0, 0, 0, 0.08)'
                            }}
                        >
                            {uploading ? (
                                <>Uploading ({uploadProgress}%)...</>
                            ) : (
                                <>Save & Publish Resource</>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AddDocument;
