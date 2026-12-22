import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';
import { can } from '../auth';
import { formatIndianDate } from '../helpers';
import {
    FileText,
    Video,
    Layers,
    Search,
    Plus,
    Trash2,
    Download,
    ExternalLink,
    Play,
    Film,
    FileSpreadsheet,
    FileCode,
    FileArchive,
    CheckCircle,
    AlertCircle,
    X,
    LayoutGrid,
    Table as TableIcon,
    Calendar,
    Tag,
    HardDrive
} from 'lucide-react';

const LABOUR_CODE_CATEGORIES = [
    'All',
    'Code on Wages 2019',
    'Code on Social Security 2020',
    'Occupational Safety, Health and Working Conditions Code 2020',
    'Industrial Relations Code 2020'
];

const Documents = () => {
    const navigate = useNavigate();
    const [documents, setDocuments] = useState([]);
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('All');
    const [selectedType, setSelectedType] = useState('All'); // 'All' | 'document' | 'video' | 'both'
    const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'table'

    const [deleteModalDoc, setDeleteModalDoc] = useState(null);
    const [isDeleting, setIsDeleting] = useState(false);

    // Video preview modal
    const [activeVideoModal, setActiveVideoModal] = useState(null);

    const fetchDocuments = async () => {
        try {
            setLoading(true);
            const [docsRes, statsRes] = await Promise.all([
                axios.get('/api/documents'),
                axios.get('/api/documents/stats')
            ]);
            setDocuments(docsRes.data.data || []);
            setStats(statsRes.data.data || null);
        } catch (error) {
            console.error('Error fetching documents:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDocuments();
    }, []);

    // Filter documents
    const filteredDocs = documents.filter((doc) => {
        const matchesCategory = selectedCategory === 'All' || doc.category === selectedCategory;
        const matchesType = selectedType === 'All' || doc.content_type === selectedType;
        const query = searchQuery.toLowerCase();
        const matchesSearch =
            !searchQuery ||
            doc.title.toLowerCase().includes(query) ||
            (doc.description && doc.description.toLowerCase().includes(query)) ||
            (doc.file_name && doc.file_name.toLowerCase().includes(query)) ||
            (doc.video_name && doc.video_name.toLowerCase().includes(query));
        return matchesCategory && matchesType && matchesSearch;
    });

    const handleDelete = async () => {
        if (!deleteModalDoc) return;
        setIsDeleting(true);
        try {
            await axios.delete(`/api/documents/${deleteModalDoc.id}`);
            setDeleteModalDoc(null);
            fetchDocuments();
        } catch (error) {
            console.error('Delete error:', error);
        } finally {
            setIsDeleting(false);
        }
    };

    // Helper for file type icons
    const renderFileIcon = (doc) => {
        if (doc.content_type === 'video') {
            return (
                <div style={{ backgroundColor: '#E0F2FE', color: '#0284C7', padding: '10px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Video size={24} />
                </div>
            );
        }
        if (doc.content_type === 'both') {
            return (
                <div style={{ backgroundColor: '#EDE9FE', color: '#7C3AED', padding: '10px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Layers size={24} />
                </div>
            );
        }
        const ext = (doc.file_type || '').toLowerCase();
        if (ext === 'pdf') {
            return (
                <div style={{ backgroundColor: '#FEE2E2', color: '#DC2626', padding: '10px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <FileText size={24} />
                </div>
            );
        }
        if (['xlsx', 'xls', 'csv'].includes(ext)) {
            return (
                <div style={{ backgroundColor: '#DCFCE7', color: '#16A34A', padding: '10px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <FileSpreadsheet size={24} />
                </div>
            );
        }
        return (
            <div style={{ backgroundColor: '#F1F5F9', color: '#003B70', padding: '10px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <FileText size={24} />
            </div>
        );
    };

    // Clean modern styles
    const cleanCard = {
        background: '#FFFFFF',
        borderRadius: '12px',
        border: '1px solid #E2E8F0',
        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.04), 0 1px 2px rgba(0, 0, 0, 0.02)',
        padding: '1.25rem',
        boxSizing: 'border-box'
    };

    const cleanInput = {
        background: '#FFFFFF',
        borderRadius: '8px',
        border: '1px solid #CBD5E1',
        padding: '0.65rem 0.9rem',
        outline: 'none',
        width: '100%',
        color: '#1E293B',
        fontSize: '0.925rem',
        boxSizing: 'border-box'
    };

    return (
        <div style={{ background: '#F8FAFC', minHeight: 'calc(100vh - 70px)', padding: '2rem', boxSizing: 'border-box', fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" }}>
            <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
                
                {/* Header Row */}
                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', marginBottom: '1.75rem' }}>
                    <div>
                        <h1 style={{ color: '#0F172A', fontSize: '1.75rem', margin: '0 0 0.25rem 0', fontWeight: '700', letterSpacing: '-0.02em' }}>
                            Labour Code Resources
                        </h1>
                        <p style={{ margin: 0, color: '#64748B', fontSize: '0.9rem' }}>
                            Upload, view, and manage documents & video guides across the 4 Key Labour Law Codes.
                        </p>
                    </div>

                    {can('documents.create') && (
                        <Link
                            to="/documents/create"
                            style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '8px',
                                backgroundColor: '#08763F',
                                color: '#ffffff',
                                textDecoration: 'none',
                                borderRadius: '8px',
                                padding: '0.75rem 1.4rem',
                                fontSize: '0.925rem',
                                fontWeight: '600',
                                cursor: 'pointer',
                                boxShadow: '0 1px 2px rgba(0, 0, 0, 0.08)',
                                transition: 'background-color 0.2s'
                            }}
                        >
                            <Plus size={18} /> Add New Resource
                        </Link>
                    )}
                </div>

                {/* KPI Stat Cards for 4 Key Labour Law Codes */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.25rem', marginBottom: '1.75rem' }}>
                    <div style={cleanCard}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                            <div>
                                <p style={{ margin: 0, color: '#64748B', fontSize: '0.8rem', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Code on Wages 2019</p>
                                <h3 style={{ margin: '0.35rem 0 0 0', fontSize: '1.75rem', fontWeight: '700', color: '#003B70' }}>{stats?.code_on_wages ?? 0}</h3>
                            </div>
                            <div style={{ backgroundColor: '#E0F2FE', color: '#0284C7', padding: '10px', borderRadius: '10px' }}>
                                <FileText size={22} />
                            </div>
                        </div>
                    </div>

                    <div style={cleanCard}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                            <div>
                                <p style={{ margin: 0, color: '#64748B', fontSize: '0.8rem', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Social Security 2020</p>
                                <h3 style={{ margin: '0.35rem 0 0 0', fontSize: '1.75rem', fontWeight: '700', color: '#08763F' }}>{stats?.social_security ?? 0}</h3>
                            </div>
                            <div style={{ backgroundColor: '#DCFCE7', color: '#16A34A', padding: '10px', borderRadius: '10px' }}>
                                <Tag size={22} />
                            </div>
                        </div>
                    </div>

                    <div style={cleanCard}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                            <div>
                                <p style={{ margin: 0, color: '#64748B', fontSize: '0.8rem', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em' }}>OSH & Working 2020</p>
                                <h3 style={{ margin: '0.35rem 0 0 0', fontSize: '1.75rem', fontWeight: '700', color: '#D97706' }}>{stats?.osh_code ?? 0}</h3>
                            </div>
                            <div style={{ backgroundColor: '#FEF3C7', color: '#D97706', padding: '10px', borderRadius: '10px' }}>
                                <Layers size={22} />
                            </div>
                        </div>
                    </div>

                    <div style={cleanCard}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                            <div>
                                <p style={{ margin: 0, color: '#64748B', fontSize: '0.8rem', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Industrial Relations 2020</p>
                                <h3 style={{ margin: '0.35rem 0 0 0', fontSize: '1.75rem', fontWeight: '700', color: '#7C3AED' }}>{stats?.ir_code ?? 0}</h3>
                            </div>
                            <div style={{ backgroundColor: '#F3E8FF', color: '#7C3AED', padding: '10px', borderRadius: '10px' }}>
                                <Video size={22} />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Filters and Search Bar */}
                <div style={{ ...cleanCard, marginBottom: '1.75rem', padding: '1.25rem' }}>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', justifyContent: 'space-between', alignItems: 'center' }}>
                        
                        {/* Search Input */}
                        <div style={{ position: 'relative', flex: '1 1 300px', maxWidth: '420px' }}>
                            <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94A3B8' }} />
                            <input
                                type="text"
                                placeholder="Search by title, code or file..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                style={{ ...cleanInput, paddingLeft: '2.4rem' }}
                            />
                        </div>

                        {/* Content Type Filter & View Mode Toggle */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            {/* Type filter */}
                            <div style={{ display: 'flex', alignItems: 'center', backgroundColor: '#F1F5F9', padding: '3px', borderRadius: '8px' }}>
                                {['All', 'document', 'video', 'both'].map((type) => (
                                    <button
                                        key={type}
                                        onClick={() => setSelectedType(type)}
                                        style={{
                                            padding: '5px 10px',
                                            borderRadius: '6px',
                                            border: 'none',
                                            cursor: 'pointer',
                                            background: selectedType === type ? '#003B70' : 'transparent',
                                            color: selectedType === type ? '#FFFFFF' : '#64748B',
                                            fontSize: '0.8rem',
                                            fontWeight: '600',
                                            textTransform: 'capitalize'
                                        }}
                                    >
                                        {type}
                                    </button>
                                ))}
                            </div>

                            {/* View Switcher */}
                            <div style={{ display: 'flex', alignItems: 'center', backgroundColor: '#F1F5F9', padding: '3px', borderRadius: '8px' }}>
                                <button
                                    onClick={() => setViewMode('grid')}
                                    style={{
                                        padding: '5px 10px',
                                        borderRadius: '6px',
                                        border: 'none',
                                        cursor: 'pointer',
                                        background: viewMode === 'grid' ? '#FFFFFF' : 'transparent',
                                        color: viewMode === 'grid' ? '#0F172A' : '#64748B',
                                        boxShadow: viewMode === 'grid' ? '0 1px 2px rgba(0,0,0,0.08)' : 'none',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '4px',
                                        fontWeight: '600',
                                        fontSize: '0.8rem'
                                    }}
                                >
                                    <LayoutGrid size={14} /> Grid
                                </button>
                                <button
                                    onClick={() => setViewMode('table')}
                                    style={{
                                        padding: '5px 10px',
                                        borderRadius: '6px',
                                        border: 'none',
                                        cursor: 'pointer',
                                        background: viewMode === 'table' ? '#FFFFFF' : 'transparent',
                                        color: viewMode === 'table' ? '#0F172A' : '#64748B',
                                        boxShadow: viewMode === 'table' ? '0 1px 2px rgba(0,0,0,0.08)' : 'none',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '4px',
                                        fontWeight: '600',
                                        fontSize: '0.8rem'
                                    }}
                                >
                                    <TableIcon size={14} /> Table
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* 4 Labour Law Code Filter Tabs */}
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid #F1F5F9' }}>
                        {LABOUR_CODE_CATEGORIES.map((cat) => {
                            const isSelected = selectedCategory === cat;
                            return (
                                <button
                                    key={cat}
                                    onClick={() => setSelectedCategory(cat)}
                                    style={{
                                        padding: '6px 14px',
                                        borderRadius: '6px',
                                        border: isSelected ? '1px solid #003B70' : '1px solid #E2E8F0',
                                        cursor: 'pointer',
                                        fontSize: '0.85rem',
                                        fontWeight: '500',
                                        transition: 'all 0.15s',
                                        background: isSelected ? '#003B70' : '#FFFFFF',
                                        color: isSelected ? '#FFFFFF' : '#475569'
                                    }}
                                >
                                    {cat}
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Documents Content */}
                {loading ? (
                    <div style={{ textAlign: 'center', padding: '4rem', color: '#64748B', fontSize: '1rem' }}>
                        Loading resources...
                    </div>
                ) : filteredDocs.length === 0 ? (
                    <div style={{ ...cleanCard, textAlign: 'center', padding: '4rem 2rem' }}>
                        <FileText size={44} style={{ color: '#94A3B8', margin: '0 auto 1rem auto' }} />
                        <h3 style={{ margin: '0 0 0.5rem 0', color: '#1E293B', fontSize: '1.15rem', fontWeight: '600' }}>No resources found</h3>
                        <p style={{ color: '#64748B', maxWidth: '380px', margin: '0 auto 1.5rem auto', fontSize: '0.9rem' }}>
                            {searchQuery || selectedCategory !== 'All'
                                ? 'No resources match your current filter criteria.'
                                : 'No Labour Code documents or video guides added yet.'}
                        </p>
                        {can('documents.create') && (
                            <Link
                                to="/documents/create"
                                style={{
                                    backgroundColor: '#08763F',
                                    color: '#fff',
                                    textDecoration: 'none',
                                    padding: '0.65rem 1.25rem',
                                    borderRadius: '6px',
                                    fontWeight: '600',
                                    fontSize: '0.9rem',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '6px'
                                }}
                            >
                                <Plus size={16} /> Add First Resource
                            </Link>
                        )}
                    </div>
                ) : viewMode === 'grid' ? (
                    /* Grid View */
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '1.25rem' }}>
                        {filteredDocs.map((doc) => (
                            <div key={doc.id} style={{ ...cleanCard, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                                <div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.75rem', marginBottom: '0.85rem' }}>
                                        {renderFileIcon(doc)}
                                        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                                            <span
                                                style={{
                                                    backgroundColor: '#F1F5F9',
                                                    color: '#003B70',
                                                    fontSize: '0.75rem',
                                                    fontWeight: '700',
                                                    padding: '3px 8px',
                                                    borderRadius: '6px',
                                                    border: '1px solid #CBD5E1'
                                                }}
                                            >
                                                {doc.category}
                                            </span>
                                            {doc.content_type && (
                                                <span
                                                    style={{
                                                        backgroundColor: doc.content_type === 'video' ? '#E0F2FE' : doc.content_type === 'both' ? '#EDE9FE' : '#F0FDF4',
                                                        color: doc.content_type === 'video' ? '#0369A1' : doc.content_type === 'both' ? '#7C3AED' : '#16A34A',
                                                        fontSize: '0.7rem',
                                                        fontWeight: '700',
                                                        padding: '3px 7px',
                                                        borderRadius: '6px',
                                                        textTransform: 'uppercase'
                                                    }}
                                                >
                                                    {doc.content_type}
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    <h3 style={{ margin: '0 0 0.4rem 0', color: '#0F172A', fontSize: '1.05rem', fontWeight: '600', lineHeight: 1.4, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} title={doc.title}>
                                        {doc.title}
                                    </h3>

                                    {doc.description && (
                                        <p style={{ margin: '0 0 0.85rem 0', color: '#64748B', fontSize: '0.85rem', lineHeight: 1.5, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                                            {doc.description}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: '#94A3B8', fontSize: '0.8rem', padding: '0.65rem 0', borderTop: '1px solid #F1F5F9', marginTop: '0.4rem' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                            <HardDrive size={13} />
                                            <span>{doc.file_size || doc.video_size || 'Attached'}</span>
                                        </div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                            <Calendar size={13} />
                                            <span>{formatIndianDate(doc.created_at)}</span>
                                        </div>
                                    </div>

                                    {/* Action Buttons */}
                                    <div style={{ display: 'flex', gap: '8px', marginTop: '0.65rem' }}>
                                        {/* Video Watch Action */}
                                        {doc.video_path && (
                                            <button
                                                onClick={() => setActiveVideoModal(doc)}
                                                style={{
                                                    flex: 1,
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    gap: '6px',
                                                    backgroundColor: '#003B70',
                                                    color: '#fff',
                                                    border: 'none',
                                                    padding: '7px 12px',
                                                    borderRadius: '6px',
                                                    fontSize: '0.85rem',
                                                    fontWeight: '600',
                                                    cursor: 'pointer'
                                                }}
                                            >
                                                <Play size={14} /> Watch Video
                                            </button>
                                        )}

                                        {/* Document View / Download */}
                                        {doc.file_path && (
                                            <>
                                                <a
                                                    href={doc.file_path}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    style={{
                                                        flex: doc.video_path ? 0 : 1,
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        gap: '6px',
                                                        backgroundColor: doc.video_path ? '#F1F5F9' : '#08763F',
                                                        color: doc.video_path ? '#334155' : '#fff',
                                                        border: doc.video_path ? '1px solid #E2E8F0' : 'none',
                                                        padding: '7px 12px',
                                                        borderRadius: '6px',
                                                        textDecoration: 'none',
                                                        fontSize: '0.85rem',
                                                        fontWeight: '600'
                                                    }}
                                                >
                                                    <ExternalLink size={14} /> {doc.video_path ? 'Doc' : 'View Doc'}
                                                </a>

                                                <a
                                                    href={doc.file_path}
                                                    download
                                                    style={{
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        padding: '7px 12px',
                                                        backgroundColor: '#F1F5F9',
                                                        border: '1px solid #E2E8F0',
                                                        color: '#334155',
                                                        borderRadius: '6px',
                                                        textDecoration: 'none'
                                                    }}
                                                    title="Download Document"
                                                >
                                                    <Download size={14} />
                                                </a>
                                            </>
                                        )}

                                        {/* Delete Action */}
                                        <button
                                            onClick={() => setDeleteModalDoc(doc)}
                                            style={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                padding: '7px 12px',
                                                backgroundColor: '#FFF1F2',
                                                color: '#E11D48',
                                                border: '1px solid #FFE4E6',
                                                borderRadius: '6px',
                                                cursor: 'pointer'
                                            }}
                                            title="Delete Resource"
                                        >
                                            <Trash2 size={14} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    /* Table View */
                    <div style={{ ...cleanCard, overflowX: 'auto', padding: 0 }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.875rem' }}>
                            <thead>
                                <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #E2E8F0', color: '#475569' }}>
                                    <th style={{ padding: '12px 16px', fontWeight: '600' }}>Type</th>
                                    <th style={{ padding: '12px 16px', fontWeight: '600' }}>Title</th>
                                    <th style={{ padding: '12px 16px', fontWeight: '600' }}>Labour Code</th>
                                    <th style={{ padding: '12px 16px', fontWeight: '600' }}>Attached Files</th>
                                    <th style={{ padding: '12px 16px', fontWeight: '600' }}>Date Added</th>
                                    <th style={{ padding: '12px 16px', fontWeight: '600', textAlign: 'right' }}>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredDocs.map((doc) => (
                                    <tr key={doc.id} style={{ borderBottom: '1px solid #F1F5F9' }}>
                                        <td style={{ padding: '12px 16px' }}>
                                            <span style={{ textTransform: 'uppercase', fontWeight: '700', color: doc.content_type === 'video' ? '#0284C7' : '#08763F', fontSize: '0.75rem' }}>
                                                {doc.content_type}
                                            </span>
                                        </td>
                                        <td style={{ padding: '12px 16px', fontWeight: '600', color: '#0F172A', maxWidth: '300px' }}>
                                            <div style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} title={doc.title}>
                                                {doc.title}
                                            </div>
                                            <div style={{ fontSize: '0.75rem', color: '#94A3B8', fontWeight: '400', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} title={doc.file_name || doc.video_name}>
                                                {doc.file_name || doc.video_name}
                                            </div>
                                        </td>
                                        <td style={{ padding: '12px 16px' }}>
                                            <span style={{ backgroundColor: '#F1F5F9', color: '#003B70', padding: '3px 8px', borderRadius: '6px', fontSize: '0.75rem', fontWeight: '600', border: '1px solid #CBD5E1' }}>
                                                {doc.category}
                                            </span>
                                        </td>
                                        <td style={{ padding: '12px 16px', color: '#64748B', fontSize: '0.8rem' }}>
                                            {doc.file_size && <div>Doc: {doc.file_size}</div>}
                                            {doc.video_size && <div>Video: {doc.video_size}</div>}
                                        </td>
                                        <td style={{ padding: '12px 16px', color: '#94A3B8' }}>{formatIndianDate(doc.created_at)}</td>
                                        <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                                            <div style={{ display: 'inline-flex', gap: '6px' }}>
                                                {doc.video_path && (
                                                    <button onClick={() => setActiveVideoModal(doc)} style={{ padding: '5px 9px', backgroundColor: '#003B70', color: '#fff', border: 'none', borderRadius: '5px', cursor: 'pointer', fontSize: '0.8rem', fontWeight: '600' }}>
                                                        Watch
                                                    </button>
                                                )}
                                                {doc.file_path && (
                                                    <a href={doc.file_path} target="_blank" rel="noopener noreferrer" style={{ padding: '5px 9px', backgroundColor: '#08763F', color: '#fff', borderRadius: '5px', textDecoration: 'none', fontSize: '0.8rem', fontWeight: '600' }}>
                                                        Doc
                                                    </a>
                                                )}
                                                {can('documents.delete') && (
                                                    <button onClick={() => setDeleteModalDoc(doc)} style={{ padding: '5px 9px', backgroundColor: '#FFF1F2', color: '#E11D48', border: '1px solid #FFE4E6', borderRadius: '5px', cursor: 'pointer' }}>
                                                        Delete
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Video Player Modal */}
            {activeVideoModal && (
                <div
                    style={{
                        position: 'fixed',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        backgroundColor: 'rgba(15, 23, 42, 0.75)',
                        backdropFilter: 'blur(4px)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        zIndex: 9999,
                        padding: '1.5rem'
                    }}
                    onClick={() => setActiveVideoModal(null)}
                >
                    <div
                        style={{
                            background: '#0F172A',
                            borderRadius: '16px',
                            maxWidth: '800px',
                            width: '100%',
                            padding: '1.5rem',
                            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)'
                        }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                            <div>
                                <h3 style={{ color: '#FFFFFF', margin: 0, fontSize: '1.15rem' }}>{activeVideoModal.title}</h3>
                                <p style={{ color: '#94A3B8', margin: '2px 0 0 0', fontSize: '0.8rem' }}>{activeVideoModal.category}</p>
                            </div>
                            <button
                                onClick={() => setActiveVideoModal(null)}
                                style={{ background: 'transparent', border: 'none', color: '#94A3B8', cursor: 'pointer', padding: '4px' }}
                            >
                                <X size={22} />
                            </button>
                        </div>
                        <div style={{ borderRadius: '10px', overflow: 'hidden', backgroundColor: '#000' }}>
                            <video controls autoPlay src={activeVideoModal.video_path} style={{ width: '100%', maxHeight: '480px', display: 'block' }} />
                        </div>
                    </div>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {deleteModalDoc && (
                <div
                    style={{
                        position: 'fixed',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        backgroundColor: 'rgba(15, 23, 42, 0.6)',
                        backdropFilter: 'blur(2px)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        zIndex: 9999,
                        padding: '1.5rem'
                    }}
                    onClick={() => !isDeleting && setDeleteModalDoc(null)}
                >
                    <div
                        style={{
                            background: '#FFFFFF',
                            borderRadius: '12px',
                            padding: '1.75rem',
                            maxWidth: '420px',
                            width: '100%',
                            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
                            border: '1px solid #E2E8F0'
                        }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <h3 style={{ margin: '0 0 0.4rem 0', color: '#E11D48', fontSize: '1.15rem', fontWeight: '700' }}>Delete Resource</h3>
                        <p style={{ margin: '0 0 1.25rem 0', color: '#475569', fontSize: '0.9rem', lineHeight: 1.5 }}>
                            Are you sure you want to delete <strong>"{deleteModalDoc.title}"</strong>? Associated documents and videos will be removed permanently.
                        </p>
                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
                            <button
                                type="button"
                                disabled={isDeleting}
                                onClick={() => setDeleteModalDoc(null)}
                                style={{ padding: '0.55rem 1.1rem', backgroundColor: '#F1F5F9', border: '1px solid #E2E8F0', color: '#475569', borderRadius: '6px', fontWeight: '600', fontSize: '0.85rem', cursor: 'pointer' }}
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                disabled={isDeleting}
                                onClick={handleDelete}
                                style={{ padding: '0.55rem 1.1rem', backgroundColor: '#E11D48', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: '600', fontSize: '0.85rem', cursor: 'pointer' }}
                            >
                                {isDeleting ? 'Deleting...' : 'Delete'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Documents;
