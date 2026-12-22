import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';

// Helper function to format upload date as "1 Jan Monday, 2001"
const formatUploadDate = (dateStr) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return dateStr;

    const day = date.getDate();
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const month = monthNames[date.getMonth()];
    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const weekday = dayNames[date.getDay()];
    const year = date.getFullYear();

    return `${day} ${month} ${weekday}, ${year}`;
};

const LabourCodeMediaSection = ({ categoryTitle }) => {
    const [resources, setResources] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('all'); // 'all' | 'documents' | 'videos'
    const [searchQuery, setSearchQuery] = useState('');
    const [sortBy, setSortBy] = useState('newest'); // 'newest' | 'oldest' | 'title'
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 8;

    // Fullscreen video theater modal
    const [activeVideoModal, setActiveVideoModal] = useState(null);

    useEffect(() => {
        const fetchResources = async () => {
            try {
                setLoading(true);
                const res = await axios.get(`/api/documents?category=${encodeURIComponent(categoryTitle)}`);
                setResources(res.data.data || []);
            } catch (error) {
                console.error('Error loading resources for category:', categoryTitle, error);
            } finally {
                setLoading(false);
            }
        };

        if (categoryTitle) {
            fetchResources();
        }
    }, [categoryTitle]);

    // Separate PDFs and Videos for tab filtering
    const pdfResources = useMemo(() => {
        return resources.filter((item) => item.file_path && (item.content_type === 'document' || item.content_type === 'both' || !item.content_type));
    }, [resources]);

    const videoResources = useMemo(() => {
        return resources.filter((item) => item.video_path && (item.content_type === 'video' || item.content_type === 'both'));
    }, [resources]);

    // Filter by tab and search
    const filteredList = useMemo(() => {
        let list = resources;
        if (activeTab === 'documents') {
            list = pdfResources;
        } else if (activeTab === 'videos') {
            list = videoResources;
        }

        if (searchQuery.trim()) {
            const q = searchQuery.toLowerCase();
            list = list.filter((item) =>
                (item.title && item.title.toLowerCase().includes(q)) ||
                (item.description && item.description.toLowerCase().includes(q)) ||
                (item.file_name && item.file_name.toLowerCase().includes(q)) ||
                (item.video_name && item.video_name.toLowerCase().includes(q))
            );
        }

        // Sorting: strict date-wise sorting (latest on top by default)
        return [...list].sort((a, b) => {
            if (sortBy === 'oldest') {
                const timeA = a.created_at ? new Date(a.created_at).getTime() : (a.id || 0);
                const timeB = b.created_at ? new Date(b.created_at).getTime() : (b.id || 0);
                return timeA - timeB;
            }
            if (sortBy === 'title') {
                return (a.title || '').localeCompare(b.title || '');
            }
            // newest (default): latest on top
            const timeA = a.created_at ? new Date(a.created_at).getTime() : (a.id || 0);
            const timeB = b.created_at ? new Date(b.created_at).getTime() : (b.id || 0);
            return timeB - timeA;
        });
    }, [resources, pdfResources, videoResources, activeTab, searchQuery, sortBy]);

    // Pagination
    const totalPages = Math.ceil(filteredList.length / itemsPerPage) || 1;
    const paginatedItems = useMemo(() => {
        const start = (currentPage - 1) * itemsPerPage;
        return filteredList.slice(start, start + itemsPerPage);
    }, [filteredList, currentPage]);

    // Reset page on tab/search change
    useEffect(() => {
        setCurrentPage(1);
    }, [activeTab, searchQuery]);

    return (
        <section className="labour-media-section" style={{ marginTop: '1.25rem', marginBottom: '2.5rem' }}>
            <div style={{ backgroundColor: '#FFFFFF', borderRadius: '16px', border: '1px solid #E2E8F0', padding: '2rem', boxShadow: '0 4px 12px rgba(0, 43, 82, 0.05)' }}>
                
                {/* Header Row */}
                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', marginBottom: '1.75rem', borderBottom: '1px solid #F1F5F9', paddingBottom: '1.25rem' }}>
                    <div>
                        <span style={{ fontSize: '0.75rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#08763F', backgroundColor: '#F0FDF4', padding: '4px 10px', borderRadius: '6px', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                            <i className="fa-solid fa-scale-balanced"></i> Statutory Library & Guides
                        </span>
                        <h2 style={{ margin: '0.5rem 0 0.25rem 0', color: '#002B52', fontSize: '1.5rem', fontWeight: '800' }}>
                            {categoryTitle} — Resources & Videos
                        </h2>
                        <p style={{ margin: 0, color: '#64748B', fontSize: '0.9rem' }}>
                            Access official PDF guidelines, statutory forms, and video explanations.
                        </p>
                    </div>

                    {/* Quick Counts */}
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                        <span style={{ fontSize: '0.85rem', fontWeight: '600', color: '#003B70', backgroundColor: '#F0F7FF', padding: '6px 12px', borderRadius: '8px', border: '1px solid #BAE6FD', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                            <i className="fa-solid fa-file-pdf" style={{ color: '#003B70' }}></i> {pdfResources.length} PDF Documents
                        </span>
                        <span style={{ fontSize: '0.85rem', fontWeight: '600', color: '#08763F', backgroundColor: '#F0FDF4', padding: '6px 12px', borderRadius: '8px', border: '1px solid #BBF7D0', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                            <i className="fa-solid fa-video" style={{ color: '#08763F' }}></i> {videoResources.length} Video Guides
                        </span>
                    </div>
                </div>

                {/* Filter & Search Bar */}
                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', marginBottom: '1.75rem', backgroundColor: '#F8FAFC', padding: '1rem', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
                    
                    {/* Filter Tabs */}
                    <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                        <button
                            onClick={() => setActiveTab('all')}
                            style={{
                                padding: '8px 16px',
                                borderRadius: '8px',
                                border: 'none',
                                cursor: 'pointer',
                                fontSize: '0.875rem',
                                fontWeight: '600',
                                transition: 'all 0.15s',
                                backgroundColor: activeTab === 'all' ? '#003B70' : '#FFFFFF',
                                color: activeTab === 'all' ? '#FFFFFF' : '#475569',
                                boxShadow: activeTab === 'all' ? '0 2px 4px rgba(0, 59, 112, 0.25)' : '0 1px 2px rgba(0,0,0,0.05)',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '6px'
                            }}
                        >
                            <i className="fa-solid fa-layer-group"></i> All Resources ({resources.length})
                        </button>
                        <button
                            onClick={() => setActiveTab('documents')}
                            style={{
                                padding: '8px 16px',
                                borderRadius: '8px',
                                border: 'none',
                                cursor: 'pointer',
                                fontSize: '0.875rem',
                                fontWeight: '600',
                                transition: 'all 0.15s',
                                backgroundColor: activeTab === 'documents' ? '#003B70' : '#FFFFFF',
                                color: activeTab === 'documents' ? '#FFFFFF' : '#475569',
                                boxShadow: activeTab === 'documents' ? '0 2px 4px rgba(0, 59, 112, 0.25)' : '0 1px 2px rgba(0,0,0,0.05)',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '6px'
                            }}
                        >
                            <i className="fa-solid fa-file-pdf"></i> PDF Documents ({pdfResources.length})
                        </button>
                        <button
                            onClick={() => setActiveTab('videos')}
                            style={{
                                padding: '8px 16px',
                                borderRadius: '8px',
                                border: 'none',
                                cursor: 'pointer',
                                fontSize: '0.875rem',
                                fontWeight: '600',
                                transition: 'all 0.15s',
                                backgroundColor: activeTab === 'videos' ? '#003B70' : '#FFFFFF',
                                color: activeTab === 'videos' ? '#FFFFFF' : '#475569',
                                boxShadow: activeTab === 'videos' ? '0 2px 4px rgba(0, 59, 112, 0.25)' : '0 1px 2px rgba(0,0,0,0.05)',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '6px'
                            }}
                        >
                            <i className="fa-solid fa-video"></i> Video Guides ({videoResources.length})
                        </button>
                    </div>

                    {/* Search & Sort Input */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: '1 1 260px', maxWidth: '420px' }}>
                        <div style={{ position: 'relative', width: '100%' }}>
                            <i className="fa-solid fa-magnifying-glass" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94A3B8', fontSize: '0.85rem' }}></i>
                            <input
                                type="text"
                                placeholder="Search resources..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                style={{
                                    width: '100%',
                                    padding: '7px 12px 7px 34px',
                                    borderRadius: '8px',
                                    border: '1px solid #CBD5E1',
                                    backgroundColor: '#FFFFFF',
                                    fontSize: '0.875rem',
                                    outline: 'none',
                                    boxSizing: 'border-box'
                                }}
                            />
                        </div>

                        <select
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value)}
                            style={{
                                padding: '7px 10px',
                                borderRadius: '8px',
                                border: '1px solid #CBD5E1',
                                backgroundColor: '#FFFFFF',
                                fontSize: '0.85rem',
                                color: '#334155',
                                outline: 'none'
                            }}
                        >
                            <option value="newest">Latest First</option>
                            <option value="oldest">Oldest First</option>
                            <option value="title">Title (A-Z)</option>
                        </select>
                    </div>
                </div>

                {/* Content Grid */}
                {loading ? (
                    <div style={{ textAlign: 'center', padding: '4rem 2rem', color: '#64748B' }}>
                        <i className="fa-solid fa-circle-notch fa-spin" style={{ fontSize: '2rem', color: '#003B70', marginBottom: '0.75rem', display: 'block' }}></i>
                        <p style={{ margin: 0, fontSize: '0.95rem' }}>Loading statutory resources...</p>
                    </div>
                ) : filteredList.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '3.5rem 2rem', backgroundColor: '#F8FAFC', borderRadius: '12px', border: '1px dashed #CBD5E1' }}>
                        <i className="fa-regular fa-folder-open" style={{ fontSize: '2.5rem', color: '#94A3B8', marginBottom: '0.75rem', display: 'block' }}></i>
                        <h3 style={{ margin: '0 0 0.25rem 0', color: '#0F172A', fontSize: '1.1rem', fontWeight: '700' }}>No resources found</h3>
                        <p style={{ margin: 0, color: '#64748B', fontSize: '0.875rem' }}>
                            {searchQuery ? 'No documents or videos match your search term.' : `No ${activeTab} have been uploaded under this code yet.`}
                        </p>
                    </div>
                ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.25rem' }}>
                        {paginatedItems.map((item) => {
                            const hasVideo = !!item.video_path;
                            const hasDoc = !!item.file_path;

                            return (
                                <div
                                    key={item.id}
                                    style={{
                                        backgroundColor: '#FFFFFF',
                                        borderRadius: '12px',
                                        border: '1px solid #E2E8F0',
                                        boxShadow: '0 2px 4px rgba(0, 0, 0, 0.04)',
                                        padding: '1.25rem',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        justifyContent: 'space-between',
                                        transition: 'transform 0.2s, box-shadow 0.2s'
                                    }}
                                >
                                    <div>
                                        {/* Card Top Badges */}
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                                {hasDoc && (
                                                    <span style={{ backgroundColor: '#EFF6FF', color: '#003B70', fontSize: '0.7rem', fontWeight: '700', padding: '3px 8px', borderRadius: '4px', border: '1px solid #BFDBFE', textTransform: 'uppercase', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                                                        <i className="fa-solid fa-file-pdf"></i> PDF
                                                    </span>
                                                )}
                                                {hasVideo && (
                                                    <span style={{ backgroundColor: '#E0F2FE', color: '#0284C7', fontSize: '0.7rem', fontWeight: '700', padding: '3px 8px', borderRadius: '4px', textTransform: 'uppercase', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                                                        <i className="fa-solid fa-video"></i> VIDEO
                                                    </span>
                                                )}
                                            </div>

                                            <span style={{ fontSize: '0.75rem', color: '#64748B', display: 'flex', alignItems: 'center', gap: '6px', fontWeight: '500', backgroundColor: '#F8FAFC', padding: '3px 8px', borderRadius: '6px', border: '1px solid #E2E8F0' }}>
                                                <i className="fa-regular fa-calendar-days" style={{ color: '#08763F' }}></i>
                                                <span>{formatUploadDate(item.created_at)}</span>
                                            </span>
                                        </div>

                                        {/* Video Player Preview if attached */}
                                        {hasVideo && (
                                            <div style={{ position: 'relative', marginBottom: '0.85rem', borderRadius: '8px', overflow: 'hidden', backgroundColor: '#0F172A' }}>
                                                <video
                                                    controls
                                                    preload="metadata"
                                                    src={item.video_path}
                                                    style={{ width: '100%', maxHeight: '180px', display: 'block', backgroundColor: '#000' }}
                                                />
                                            </div>
                                        )}

                                        {/* Title */}
                                        <h3 style={{ margin: '0 0 0.4rem 0', color: '#0F172A', fontSize: '1.05rem', fontWeight: '700', lineHeight: 1.35 }}>
                                            {item.title}
                                        </h3>

                                        {/* Description */}
                                        {item.description && (
                                            <p style={{ margin: '0 0 0.85rem 0', color: '#64748B', fontSize: '0.85rem', lineHeight: 1.45, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                                                {item.description}
                                            </p>
                                        )}
                                    </div>

                                    {/* Action Buttons */}
                                    <div style={{ borderTop: '1px solid #F1F5F9', paddingTop: '0.75rem', marginTop: '0.5rem' }}>
                                        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                                            {/* Watch Video Theater Button */}
                                            {hasVideo && (
                                                <button
                                                    onClick={() => setActiveVideoModal(item)}
                                                    style={{
                                                        flex: 1,
                                                        display: 'inline-flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        gap: '6px',
                                                        backgroundColor: '#003B70',
                                                        color: '#FFFFFF',
                                                        border: 'none',
                                                        padding: '8px 12px',
                                                        borderRadius: '6px',
                                                        fontSize: '0.85rem',
                                                        fontWeight: '600',
                                                        cursor: 'pointer'
                                                    }}
                                                >
                                                    <i className="fa-solid fa-circle-play"></i> Full Video
                                                </button>
                                            )}

                                            {/* PDF View / Download */}
                                            {hasDoc && (
                                                <>
                                                    <a
                                                        href={item.file_path}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        style={{
                                                            flex: hasVideo ? 0 : 1,
                                                            display: 'inline-flex',
                                                            alignItems: 'center',
                                                            justifyContent: 'center',
                                                            gap: '6px',
                                                            backgroundColor: hasVideo ? '#F0F7FF' : '#003B70',
                                                            color: hasVideo ? '#003B70' : '#FFFFFF',
                                                            border: hasVideo ? '1px solid #BAE6FD' : 'none',
                                                            padding: '8px 14px',
                                                            borderRadius: '6px',
                                                            fontSize: '0.85rem',
                                                            fontWeight: '600',
                                                            textDecoration: 'none'
                                                        }}
                                                    >
                                                        <i className="fa-solid fa-arrow-up-right-from-square"></i> {hasVideo ? 'PDF' : 'View PDF'}
                                                    </a>

                                                    <a
                                                        href={item.file_path}
                                                        download
                                                        style={{
                                                            display: 'inline-flex',
                                                            alignItems: 'center',
                                                            justifyContent: 'center',
                                                            padding: '8px 12px',
                                                            backgroundColor: '#F8FAFC',
                                                            color: '#003B70',
                                                            border: '1px solid #CBD5E1',
                                                            borderRadius: '6px',
                                                            textDecoration: 'none'
                                                        }}
                                                        title="Download PDF"
                                                    >
                                                        <i className="fa-solid fa-download"></i>
                                                    </a>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}

                {/* Pagination Controls for Large Collections */}
                {totalPages > 1 && (
                    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', marginTop: '2rem', borderTop: '1px solid #F1F5F9', paddingTop: '1.25rem' }}>
                        <button
                            disabled={currentPage === 1}
                            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                            style={{
                                padding: '6px 12px',
                                borderRadius: '6px',
                                border: '1px solid #CBD5E1',
                                backgroundColor: currentPage === 1 ? '#F8FAFC' : '#FFFFFF',
                                color: currentPage === 1 ? '#94A3B8' : '#0F172A',
                                cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '6px',
                                fontSize: '0.85rem'
                            }}
                        >
                            <i className="fa-solid fa-chevron-left"></i> Prev
                        </button>

                        <span style={{ fontSize: '0.875rem', color: '#64748B', margin: '0 8px' }}>
                            Page <strong>{currentPage}</strong> of <strong>{totalPages}</strong> ({filteredList.length} items)
                        </span>

                        <button
                            disabled={currentPage === totalPages}
                            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                            style={{
                                padding: '6px 12px',
                                borderRadius: '6px',
                                border: '1px solid #CBD5E1',
                                backgroundColor: currentPage === totalPages ? '#F8FAFC' : '#FFFFFF',
                                color: currentPage === totalPages ? '#94A3B8' : '#0F172A',
                                cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '6px',
                                fontSize: '0.85rem'
                            }}
                        >
                            Next <i className="fa-solid fa-chevron-right"></i>
                        </button>
                    </div>
                )}
            </div>

            {/* Video Theater Modal */}
            {activeVideoModal && (
                <div
                    style={{
                        position: 'fixed',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        backgroundColor: 'rgba(15, 23, 42, 0.85)',
                        backdropFilter: 'blur(4px)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        zIndex: 99999,
                        padding: '1.5rem'
                    }}
                    onClick={() => setActiveVideoModal(null)}
                >
                    <div
                        style={{
                            background: '#0F172A',
                            borderRadius: '16px',
                            maxWidth: '860px',
                            width: '100%',
                            padding: '1.5rem',
                            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.6)',
                            border: '1px solid #334155'
                        }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                            <div>
                                <h3 style={{ color: '#FFFFFF', margin: 0, fontSize: '1.2rem', fontWeight: '700' }}>
                                    {activeVideoModal.title}
                                </h3>
                                <p style={{ color: '#94A3B8', margin: '2px 0 0 0', fontSize: '0.8rem' }}>
                                    {activeVideoModal.category}
                                </p>
                            </div>
                            <button
                                onClick={() => setActiveVideoModal(null)}
                                style={{ background: 'transparent', border: 'none', color: '#94A3B8', cursor: 'pointer', padding: '6px' }}
                            >
                                <i className="fa-solid fa-xmark" style={{ fontSize: '1.25rem' }}></i>
                            </button>
                        </div>
                        <div style={{ borderRadius: '10px', overflow: 'hidden', backgroundColor: '#000' }}>
                            <video
                                controls
                                autoPlay
                                src={activeVideoModal.video_path}
                                style={{ width: '100%', maxHeight: '520px', display: 'block' }}
                            />
                        </div>
                    </div>
                </div>
            )}
        </section>
    );
};

export default LabourCodeMediaSection;
