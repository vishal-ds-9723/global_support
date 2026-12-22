import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import {
    useReactTable,
    getCoreRowModel,
    flexRender,
} from '@tanstack/react-table';
import { Eye, Edit2, Download } from 'lucide-react';
import { formatIndianDate } from '../helpers';
import { can, getAuthUser } from '../auth';

const Participants = () => {
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);

    // Pagination State
    const [pageIndex, setPageIndex] = useState(0); 
    const [pageSize, setPageSize] = useState(10);
    const [pageCount, setPageCount] = useState(0);
    const [totalRecords, setTotalRecords] = useState(0);

    // Filters State
    const [searchTerm, setSearchTerm] = useState('');
    const [filterType, setFilterType] = useState('All');
    const [dateFrom, setDateFrom] = useState('');
    const [dateTo, setDateTo] = useState('');
    const [sortBy, setSortBy] = useState('newest'); // Added sortBy state

    // Dashboard Stats State for Cards
    const [stats, setStats] = useState(null);

    // Modals State
    const [viewParticipant, setViewParticipant] = useState(null);
    const [editParticipant, setEditParticipant] = useState(null);
    const [isSaving, setIsSaving] = useState(false);

    const fetchData = async (page, limit, search, type, from, to, sort, silent = false) => {
        if (!silent) setLoading(true);
        try {
            let url = `/api/participants?page=${page + 1}&per_page=${limit}`;
            if (search) url += `&search=${encodeURIComponent(search)}`;
            if (type && type !== 'All') url += `&participant_type=${type}`;
            if (from) url += `&date_from=${from}`;
            if (to) url += `&date_to=${to}`;
            if (sort) url += `&sort=${sort}`;

            const [response, statsRes] = await Promise.all([
                axios.get(url),
                axios.get('/api/dashboard/statistics')
            ]);

            const result = response.data.data;
            setData(result.data); 
            setPageCount(result.last_page);
            setTotalRecords(result.total);
            setStats(statsRes.data.data);
        } catch (error) {
            console.error('Error fetching participants:', error);
        } finally {
            if (!silent) setLoading(false);
        }
    };

    // Debounced fetch for filters and pagination
    useEffect(() => {
        const timeoutId = setTimeout(() => {
            fetchData(pageIndex, pageSize, searchTerm, filterType, dateFrom, dateTo, sortBy, false);
        }, 500); 

        return () => clearTimeout(timeoutId);
    }, [pageIndex, pageSize, searchTerm, filterType, dateFrom, dateTo, sortBy]);

    // Live Data Polling (every 10 seconds silently)
    useEffect(() => {
        const interval = setInterval(() => {
            // Only poll if we are on the first page, makes sense for 'live latest' updates
            if (pageIndex === 0) {
                fetchData(pageIndex, pageSize, searchTerm, filterType, dateFrom, dateTo, sortBy, true);
            }
        }, 10000);

        return () => clearInterval(interval);
    }, [pageIndex, pageSize, searchTerm, filterType, dateFrom, dateTo, sortBy]);

    // Reset pagination when filters change
    useEffect(() => {
        setPageIndex(0);
    }, [searchTerm, filterType, dateFrom, dateTo, sortBy]);

    const handleEditChange = (e) => {
        const { name, value } = e.target;
        setEditParticipant(prev => ({ ...prev, [name]: value }));
    };

    const handleExport = async () => {
        try {
            let url = `/api/participants?page=1&per_page=99999`;
            if (searchTerm) url += `&search=${encodeURIComponent(searchTerm)}`;
            if (filterType && filterType !== 'All') url += `&participant_type=${filterType}`;
            if (dateFrom) url += `&date_from=${dateFrom}`;
            if (dateTo) url += `&date_to=${dateTo}`;
            if (sortBy) url += `&sort=${sortBy}`;

            const response = await axios.get(url);
            const exportData = response.data.data.data;

            if (exportData.length === 0) {
                alert("No data available to export.");
                return;
            }

            const headers = ["ID", "Full Name", "Type", "Company", "Designation", "Contact", "Email", "Address", "Registered Date"];
            
            const csvRows = [headers.join(',')];

            exportData.forEach(row => {
                const values = [
                    row.id,
                    `"${row.full_name}"`,
                    row.participant_type,
                    `"${row.company ? row.company.name : ''}"`,
                    `"${row.designation || ''}"`,
                    row.contact,
                    row.email,
                    `"${row.address.replace(/"/g, '""')}"`,
                    formatIndianDate(row.created_at)
                ];
                csvRows.push(values.join(','));
            });

            const csvString = csvRows.join('\n');
            const blob = new Blob([csvString], { type: 'text/csv' });
            const urlBlob = window.URL.createObjectURL(blob);
            
            const a = document.createElement('a');
            a.setAttribute('href', urlBlob);
            a.setAttribute('download', `participants_export_${new Date().toISOString().split('T')[0]}.csv`);
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
        } catch (error) {
            console.error("Export error", error);
            alert("Failed to export data.");
        }
    };

    const submitEdit = async (e) => {
        e.preventDefault();
        setIsSaving(true);
        try {
            await axios.put(`/api/participants/${editParticipant.id}`, editParticipant);
            setEditParticipant(null);
            // Refresh data silently
            fetchData(pageIndex, pageSize, searchTerm, filterType, dateFrom, dateTo, sortBy, true);
        } catch (err) {
            alert('Error updating participant. Please check inputs.');
        } finally {
            setIsSaving(false);
        }
    };

    const columns = useMemo(
        () => [
            {
                id: 'details',
                header: 'Participant Details',
                cell: ({ row }) => {
                    const data = row.original;
                    const isCompany = data.participant_type === 'Company';
                    return (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', width: '100%', padding: '0.25rem 0' }}>
                            <div className="participant-grid-4" style={{ borderBottom: '1px solid #f1f5f9', paddingBottom: '0.85rem' }}>
                                <div>
                                    <span style={{ color: '#94a3b8', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: '600' }}>Full Name</span><br/>
                                    <span style={{ fontWeight: '600', color: '#0f172a', fontSize: '1.05rem', letterSpacing: '-0.01em' }}>{data.full_name}</span>
                                </div>
                                <div>
                                    <span style={{ color: '#94a3b8', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: '600' }}>Contact</span><br/>
                                    <span style={{ color: '#334155', fontWeight: '500', fontSize: '0.95rem' }}>{data.contact}</span>
                                </div>
                                <div>
                                    <span style={{ color: '#94a3b8', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: '600' }}>Email</span><br/>
                                    <span style={{ color: '#334155', fontWeight: '500', fontSize: '0.95rem' }}>{data.email}</span>
                                </div>
                                <div>
                                    <span style={{ color: '#94a3b8', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: '600' }}>Registered On</span><br/>
                                    <span style={{ color: '#334155', fontWeight: '500', fontSize: '0.95rem' }}>
                                        {formatIndianDate(data.created_at)}
                                    </span>
                                </div>
                            </div>

                            <div className="participant-grid-3" style={{ borderBottom: '1px solid #f1f5f9', paddingBottom: '0.85rem' }}>
                                <div>
                                    <span style={{ color: '#94a3b8', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: '600' }}>Type</span><br/>
                                    <span style={{ padding: '3px 10px', borderRadius: '6px', fontSize: '0.75rem', backgroundColor: isCompany ? '#d1fae5' : '#dbeafe', color: isCompany ? '#047857' : '#1d4ed8', fontWeight: '600', display: 'inline-block', marginTop: '2px' }}>
                                        {data.participant_type}
                                    </span>
                                </div>
                                <div>
                                    <span style={{ color: '#94a3b8', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: '600' }}>Company Name</span><br/>
                                    <span style={{ color: '#334155', fontWeight: '500', fontSize: '0.95rem' }}>{data.company?.name || '-'}</span>
                                </div>
                                <div>
                                    <span style={{ color: '#94a3b8', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: '600' }}>Designation</span><br/>
                                    <span style={{ color: '#334155', fontWeight: '500', fontSize: '0.95rem' }}>{data.designation || '-'}</span>
                                </div>
                            </div>

                            <div>
                                <span style={{ color: '#94a3b8', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: '600' }}>Address</span><br/>
                                <span style={{ color: '#334155', whiteSpace: 'pre-wrap', fontWeight: '400', fontSize: '0.95rem', lineHeight: '1.4', display: 'block', marginTop: '2px' }}>{data.address}</span>
                            </div>
                        </div>
                    );
                }
            },
            {
                id: 'actions',
                header: 'Actions',
                cell: ({ row }) => (
                    <div className="participant-actions">
                        <button 
                            onClick={() => setViewParticipant(row.original)}
                            style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', padding: '0.5rem 1rem', backgroundColor: '#f1f5f9', color: '#475569', border: '1px solid #e2e8f0', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', fontSize: '0.85rem', transition: 'all 0.2s' }}
                            onMouseOver={(e) => { e.currentTarget.style.backgroundColor = '#e2e8f0'; e.currentTarget.style.color = '#0f172a'; }}
                            onMouseOut={(e) => { e.currentTarget.style.backgroundColor = '#f1f5f9'; e.currentTarget.style.color = '#475569'; }}
                        >
                            <Eye size={16} /> View
                        </button>
                        {can('participants.edit') && (
                            <button 
                                onClick={() => setEditParticipant({...row.original, company_name: row.original.company?.name || ''})}
                                style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', padding: '0.5rem 1rem', backgroundColor: '#e0e7ff', color: '#4f46e5', border: '1px solid #c7d2fe', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', fontSize: '0.85rem', transition: 'all 0.2s' }}
                                onMouseOver={(e) => { e.currentTarget.style.backgroundColor = '#c7d2fe'; e.currentTarget.style.color = '#4338ca'; }}
                                onMouseOut={(e) => { e.currentTarget.style.backgroundColor = '#e0e7ff'; e.currentTarget.style.color = '#4f46e5'; }}
                            >
                                <Edit2 size={16} /> Edit
                            </button>
                        )}
                    </div>
                ),
            }
        ],
        []
    );

    const table = useReactTable({
        data,
        columns,
        pageCount,
        state: {
            pagination: { pageIndex, pageSize },
        },
        onPaginationChange: updater => {
            if (typeof updater === 'function') {
                const newState = updater({ pageIndex, pageSize });
                setPageIndex(newState.pageIndex);
                setPageSize(newState.pageSize);
            }
        },
        manualPagination: true,
        getCoreRowModel: getCoreRowModel(),
    });

    return (
        <div style={{ margin: '0 auto', width: '100%', maxWidth: '100%', minWidth: 0, boxSizing: 'border-box', paddingBottom: '2rem' }}>
            
            {/* KPI Cards */}
            {stats && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem', marginBottom: '2.5rem' }}>
                    <div style={{ background: '#ffffff', padding: '1.5rem', borderRadius: '16px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)', border: '1px solid #f1f5f9' }}>
                        <h3 style={{ margin: 0, color: '#64748b', fontSize: '0.85rem', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Total Participants</h3>
                        <p style={{ margin: '0.5rem 0 0 0', fontSize: '2.25rem', fontWeight: '700', color: '#0f172a', letterSpacing: '-0.02em' }}>{stats.total_participants}</p>
                    </div>
                    <div style={{ background: '#ffffff', padding: '1.5rem', borderRadius: '16px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)', border: '1px solid #f1f5f9' }}>
                        <h3 style={{ margin: 0, color: '#64748b', fontSize: '0.85rem', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Companies</h3>
                        <p style={{ margin: '0.5rem 0 0 0', fontSize: '2.25rem', fontWeight: '700', color: '#10b981', letterSpacing: '-0.02em' }}>{stats.total_companies}</p>
                    </div>
                    <div style={{ background: '#ffffff', padding: '1.5rem', borderRadius: '16px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)', border: '1px solid #f1f5f9' }}>
                        <h3 style={{ margin: 0, color: '#64748b', fontSize: '0.85rem', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Individuals</h3>
                        <p style={{ margin: '0.5rem 0 0 0', fontSize: '2.25rem', fontWeight: '700', color: '#3b82f6', letterSpacing: '-0.02em' }}>{stats.total_individuals}</p>
                    </div>
                </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
                <h1 style={{ margin: 0, color: '#0f172a', fontSize: '1.8rem', fontWeight: '700', letterSpacing: '-0.02em' }}>Participants Directory</h1>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{ color: '#64748b', fontSize: '0.9rem', display: 'flex', alignItems: 'center' }}>
                        Total: <strong style={{ color: '#0f172a', marginLeft: '4px' }}>{totalRecords}</strong>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '4px', marginLeft: '12px', fontSize: '0.75rem', color: '#047857', background: '#d1fae5', padding: '4px 10px', borderRadius: '999px', fontWeight: '600' }}>
                            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div> Live Updates
                        </span>
                    </div>
                    <button 
                        onClick={handleExport}
                        style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '0.5rem 1.25rem', backgroundColor: '#0f172a', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', fontSize: '0.9rem', transition: 'all 0.2s', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                        onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#1e293b'}
                        onMouseOut={(e) => e.currentTarget.style.backgroundColor = '#0f172a'}
                    >
                        <Download size={16} /> Export to Excel
                    </button>
                </div>
            </div>

            {/* Filters Section */}
            <div style={{ background: 'white', padding: '1.5rem', borderRadius: '12px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)', marginBottom: '1.5rem', display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'flex-end' }}>
                
                <div style={{ flex: '1 1 250px' }}>
                    <label style={{ display: 'block', fontSize: '0.85rem', color: '#4A5568', marginBottom: '0.5rem', fontWeight: '600' }}>Search</label>
                    <input 
                        type="text" 
                        placeholder="Search by Name, Email or Contact" 
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        style={{ width: '100%', padding: '0.6rem 1rem', borderRadius: '6px', border: '1px solid #CBD5E0', outline: 'none', boxSizing: 'border-box' }}
                    />
                </div>

                <div style={{ flex: '1 1 150px' }}>
                    <label style={{ display: 'block', fontSize: '0.85rem', color: '#4A5568', marginBottom: '0.5rem', fontWeight: '600' }}>Participant Type</label>
                    <select 
                        value={filterType}
                        onChange={(e) => setFilterType(e.target.value)}
                        style={{ width: '100%', padding: '0.6rem 1rem', borderRadius: '6px', border: '1px solid #CBD5E0', outline: 'none', backgroundColor: 'white', boxSizing: 'border-box' }}
                    >
                        <option value="All">All Types</option>
                        <option value="Company">Company</option>
                        <option value="Individual">Individual</option>
                    </select>
                </div>

                <div style={{ flex: '1 1 150px' }}>
                    <label style={{ display: 'block', fontSize: '0.85rem', color: '#4A5568', marginBottom: '0.5rem', fontWeight: '600' }}>From Date</label>
                    <input 
                        type="date" 
                        value={dateFrom}
                        onChange={(e) => setDateFrom(e.target.value)}
                        style={{ width: '100%', padding: '0.6rem 1rem', borderRadius: '6px', border: '1px solid #CBD5E0', outline: 'none', boxSizing: 'border-box' }}
                    />
                </div>

                <div style={{ flex: '1 1 150px' }}>
                    <label style={{ display: 'block', fontSize: '0.85rem', color: '#4A5568', marginBottom: '0.5rem', fontWeight: '600' }}>To Date</label>
                    <input 
                        type="date" 
                        value={dateTo}
                        onChange={(e) => setDateTo(e.target.value)}
                        style={{ width: '100%', padding: '0.6rem 1rem', borderRadius: '6px', border: '1px solid #CBD5E0', outline: 'none', boxSizing: 'border-box' }}
                    />
                </div>

                <div style={{ flex: '1 1 150px' }}>
                    <label style={{ display: 'block', fontSize: '0.85rem', color: '#4A5568', marginBottom: '0.5rem', fontWeight: '600' }}>Sort By</label>
                    <select 
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value)}
                        style={{ width: '100%', padding: '0.6rem 1rem', borderRadius: '6px', border: '1px solid #CBD5E0', outline: 'none', backgroundColor: 'white', boxSizing: 'border-box' }}
                    >
                        <option value="newest">Newest First</option>
                        <option value="oldest">Oldest First</option>
                        <option value="a-z">Name (A-Z)</option>
                        <option value="z-a">Name (Z-A)</option>
                        <option value="1-9">ID (Ascending)</option>
                        <option value="9-1">ID (Descending)</option>
                    </select>
                </div>

                <div>
                    <button 
                        onClick={() => {
                            setSearchTerm('');
                            setFilterType('All');
                            setDateFrom('');
                            setDateTo('');
                            setSortBy('newest');
                        }}
                        style={{ padding: '0.6rem 1.5rem', backgroundColor: '#EDF2F7', color: '#4A5568', border: '1px solid #CBD5E0', borderRadius: '6px', cursor: 'pointer', fontWeight: '500' }}
                    >
                        Clear Filters
                    </button>
                </div>
            </div>

            <div style={{ background: 'white', borderRadius: '12px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)', overflow: 'hidden' }}>
                {/* Table Container */}
                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                        <thead style={{ backgroundColor: '#F8FAFC' }}>
                            {table.getHeaderGroups().map(headerGroup => (
                                <tr key={headerGroup.id}>
                                    {headerGroup.headers.map(header => (
                                        <th key={header.id} style={{ padding: '1rem 1.5rem', color: '#4A5568', fontWeight: '600', borderBottom: '1px solid #E2E8F0', whiteSpace: 'nowrap' }}>
                                            {header.isPlaceholder
                                                ? null
                                                : flexRender(
                                                    header.column.columnDef.header,
                                                    header.getContext()
                                                )}
                                        </th>
                                    ))}
                                </tr>
                            ))}
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan={columns.length} style={{ padding: '3rem', textAlign: 'center', color: '#718096' }}>
                                        Loading participants...
                                    </td>
                                </tr>
                            ) : data.length === 0 ? (
                                <tr>
                                    <td colSpan={columns.length} style={{ padding: '3rem', textAlign: 'center', color: '#718096' }}>
                                        No participants found.
                                    </td>
                                </tr>
                            ) : (
                                table.getRowModel().rows.map(row => (
                                    <tr key={row.id} className="tanstack-table-row" style={{ borderBottom: '1px solid #E2E8F0' }}>
                                        {row.getVisibleCells().map(cell => (
                                            <td key={cell.id} style={{ padding: '1rem 1.5rem', color: '#4A5568', whiteSpace: 'nowrap' }}>
                                                {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                            </td>
                                        ))}
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination Controls */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1rem 1.5rem', borderTop: '1px solid #E2E8F0', backgroundColor: '#F8FAFC' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <button
                            onClick={() => table.previousPage()}
                            disabled={!table.getCanPreviousPage()}
                            style={{ padding: '0.5rem 1rem', borderRadius: '6px', border: '1px solid #CBD5E0', backgroundColor: table.getCanPreviousPage() ? 'white' : '#EDF2F7', color: table.getCanPreviousPage() ? '#4A5568' : '#A0AEC0', cursor: table.getCanPreviousPage() ? 'pointer' : 'not-allowed', fontWeight: '500' }}
                        >
                            Previous
                        </button>
                        <button
                            onClick={() => table.nextPage()}
                            disabled={!table.getCanNextPage()}
                            style={{ padding: '0.5rem 1rem', borderRadius: '6px', border: '1px solid #CBD5E0', backgroundColor: table.getCanNextPage() ? 'white' : '#EDF2F7', color: table.getCanNextPage() ? '#4A5568' : '#A0AEC0', cursor: table.getCanNextPage() ? 'pointer' : 'not-allowed', fontWeight: '500' }}
                        >
                            Next
                        </button>
                    </div>

                    <div style={{ color: '#4A5568', fontSize: '0.9rem' }}>
                        Page <strong style={{ color: '#2D3748' }}>{table.getState().pagination.pageIndex + 1}</strong> of <strong style={{ color: '#2D3748' }}>{table.getPageCount() || 1}</strong>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <span style={{ color: '#4A5568', fontSize: '0.9rem' }}>Go to page:</span>
                        <input
                            type="number"
                            defaultValue={table.getState().pagination.pageIndex + 1}
                            onChange={e => {
                                const page = e.target.value ? Number(e.target.value) - 1 : 0;
                                table.setPageIndex(page);
                            }}
                            style={{ width: '60px', padding: '0.4rem', borderRadius: '6px', border: '1px solid #CBD5E0', textAlign: 'center' }}
                            min={1}
                            max={table.getPageCount()}
                        />
                    </div>
                </div>
            </div>

            {/* VIEW MODAL */}
            {viewParticipant && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '1rem' }}>
                    <div style={{ background: 'white', borderRadius: '12px', width: '100%', maxWidth: '600px', maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 10px 25px rgba(0,0,0,0.2)' }}>
                        <div style={{ padding: '1.5rem', borderBottom: '1px solid #E2E8F0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#F8FAFC', position: 'sticky', top: 0 }}>
                            <h2 style={{ margin: 0, color: '#003B70', fontSize: '1.25rem' }}>Participant Details</h2>
                            <button onClick={() => setViewParticipant(null)} style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer', color: '#A0AEC0' }}>&times;</button>
                        </div>
                        <div style={{ padding: '2rem' }}>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: '1rem', marginBottom: '1rem', borderBottom: '1px solid #E2E8F0', paddingBottom: '1rem' }}>
                                <div>
                                    <strong style={{ display: 'block', color: '#4A5568', fontSize: '0.85rem' }}>Full Name:</strong> 
                                    <span style={{ fontWeight: '500', color: '#1A202C' }}>{viewParticipant.full_name}</span>
                                </div>
                                <div>
                                    <strong style={{ display: 'block', color: '#4A5568', fontSize: '0.85rem' }}>Contact:</strong> 
                                    <span style={{ fontWeight: '500', color: '#1A202C' }}>{viewParticipant.contact}</span>
                                </div>
                                <div>
                                    <strong style={{ display: 'block', color: '#4A5568', fontSize: '0.85rem' }}>Email:</strong> 
                                    <span style={{ fontWeight: '500', color: '#1A202C' }}>{viewParticipant.email}</span>
                                </div>
                                <div>
                                    <strong style={{ display: 'block', color: '#4A5568', fontSize: '0.85rem' }}>Registered On:</strong> 
                                    <span style={{ fontWeight: '500', color: '#1A202C' }}>{formatIndianDate(viewParticipant.created_at)}</span>
                                </div>
                            </div>
                            
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 2fr', gap: '1rem', marginBottom: '1rem', borderBottom: '1px solid #E2E8F0', paddingBottom: '1rem' }}>
                                <div>
                                    <strong style={{ display: 'block', color: '#4A5568', fontSize: '0.85rem' }}>Type:</strong> 
                                    <span style={{ padding: '2px 8px', borderRadius: '4px', fontSize: '0.85rem', backgroundColor: viewParticipant.participant_type === 'Company' ? '#E8F2D5' : '#EBF8FF', color: viewParticipant.participant_type === 'Company' ? '#2F855A' : '#2B6CB0', fontWeight: '500' }}>
                                        {viewParticipant.participant_type}
                                    </span>
                                </div>
                                <div>
                                    <strong style={{ display: 'block', color: '#4A5568', fontSize: '0.85rem' }}>Company Name:</strong> 
                                    <span style={{ fontWeight: '500', color: '#1A202C' }}>{viewParticipant.company?.name || '-'}</span>
                                </div>
                                <div>
                                    <strong style={{ display: 'block', color: '#4A5568', fontSize: '0.85rem' }}>Designation:</strong> 
                                    <span style={{ fontWeight: '500', color: '#1A202C' }}>{viewParticipant.designation || '-'}</span>
                                </div>
                            </div>

                            <div>
                                <strong style={{ display: 'block', color: '#4A5568', fontSize: '0.85rem', marginBottom: '0.25rem' }}>Address:</strong> 
                                <span style={{ fontWeight: '500', color: '#1A202C', whiteSpace: 'pre-wrap' }}>{viewParticipant.address}</span>
                            </div>
                        </div>
                        <div style={{ padding: '1.5rem', borderTop: '1px solid #E2E8F0', display: 'flex', justifyContent: 'flex-end', backgroundColor: '#F8FAFC' }}>
                            <button onClick={() => setViewParticipant(null)} style={{ padding: '0.5rem 1.5rem', backgroundColor: '#003B70', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>Close</button>
                        </div>
                    </div>
                </div>
            )}

            {/* EDIT MODAL */}
            {editParticipant && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '1rem' }}>
                    <div style={{ background: 'white', borderRadius: '12px', width: '100%', maxWidth: '600px', maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 10px 25px rgba(0,0,0,0.2)' }}>
                        <div style={{ padding: '1.5rem', borderBottom: '1px solid #E2E8F0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#F8FAFC', position: 'sticky', top: 0 }}>
                            <h2 style={{ margin: 0, color: '#003B70', fontSize: '1.25rem' }}>Edit Participant</h2>
                            <button onClick={() => setEditParticipant(null)} style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer', color: '#A0AEC0' }}>&times;</button>
                        </div>
                        <form onSubmit={submitEdit}>
                            <div style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                
                                <div>
                                    <label style={{ display: 'block', fontSize: '0.85rem', color: '#4A5568', marginBottom: '0.25rem', fontWeight: '600' }}>Participant Type</label>
                                    <select name="participant_type" value={editParticipant.participant_type} onChange={handleEditChange} style={{ width: '100%', padding: '0.6rem 1rem', borderRadius: '6px', border: '1px solid #CBD5E0', boxSizing: 'border-box' }} required>
                                        <option value="Company">Company</option>
                                        <option value="Individual">Individual</option>
                                    </select>
                                </div>

                                <div>
                                    <label style={{ display: 'block', fontSize: '0.85rem', color: '#4A5568', marginBottom: '0.25rem', fontWeight: '600' }}>Full Name</label>
                                    <input type="text" name="full_name" value={editParticipant.full_name} onChange={handleEditChange} style={{ width: '100%', padding: '0.6rem 1rem', borderRadius: '6px', border: '1px solid #CBD5E0', boxSizing: 'border-box' }} required />
                                </div>

                                {editParticipant.participant_type === 'Company' && (
                                    <>
                                        <div>
                                            <label style={{ display: 'block', fontSize: '0.85rem', color: '#4A5568', marginBottom: '0.25rem', fontWeight: '600' }}>Company Name</label>
                                            <input type="text" name="company_name" value={editParticipant.company_name} onChange={handleEditChange} style={{ width: '100%', padding: '0.6rem 1rem', borderRadius: '6px', border: '1px solid #CBD5E0', boxSizing: 'border-box' }} required />
                                        </div>
                                        <div>
                                            <label style={{ display: 'block', fontSize: '0.85rem', color: '#4A5568', marginBottom: '0.25rem', fontWeight: '600' }}>Designation</label>
                                            <input type="text" name="designation" value={editParticipant.designation || ''} onChange={handleEditChange} style={{ width: '100%', padding: '0.6rem 1rem', borderRadius: '6px', border: '1px solid #CBD5E0', boxSizing: 'border-box' }} />
                                        </div>
                                    </>
                                )}

                                <div>
                                    <label style={{ display: 'block', fontSize: '0.85rem', color: '#4A5568', marginBottom: '0.25rem', fontWeight: '600' }}>Contact Number</label>
                                    <input type="text" name="contact" value={editParticipant.contact} onChange={handleEditChange} style={{ width: '100%', padding: '0.6rem 1rem', borderRadius: '6px', border: '1px solid #CBD5E0', boxSizing: 'border-box' }} required />
                                </div>

                                <div>
                                    <label style={{ display: 'block', fontSize: '0.85rem', color: '#4A5568', marginBottom: '0.25rem', fontWeight: '600' }}>Email Address</label>
                                    <input type="email" name="email" value={editParticipant.email} onChange={handleEditChange} style={{ width: '100%', padding: '0.6rem 1rem', borderRadius: '6px', border: '1px solid #CBD5E0', boxSizing: 'border-box' }} required />
                                </div>

                                <div>
                                    <label style={{ display: 'block', fontSize: '0.85rem', color: '#4A5568', marginBottom: '0.25rem', fontWeight: '600' }}>Address</label>
                                    <textarea name="address" value={editParticipant.address} onChange={handleEditChange} style={{ width: '100%', padding: '0.6rem 1rem', borderRadius: '6px', border: '1px solid #CBD5E0', boxSizing: 'border-box', minHeight: '80px' }} required />
                                </div>

                            </div>
                            <div style={{ padding: '1.5rem', borderTop: '1px solid #E2E8F0', display: 'flex', justifyContent: 'flex-end', gap: '1rem', backgroundColor: '#F8FAFC' }}>
                                <button type="button" onClick={() => setEditParticipant(null)} style={{ padding: '0.5rem 1.5rem', backgroundColor: 'white', color: '#4A5568', border: '1px solid #CBD5E0', borderRadius: '6px', cursor: 'pointer' }}>Cancel</button>
                                <button type="submit" disabled={isSaving} style={{ padding: '0.5rem 1.5rem', backgroundColor: '#8CC63F', color: '#002B52', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>
                                    {isSaving ? 'Saving...' : 'Save Changes'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

        </div>
    );
};

export default Participants;
