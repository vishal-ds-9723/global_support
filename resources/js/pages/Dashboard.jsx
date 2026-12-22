import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import {
    AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer,
    PieChart, Pie, Cell, Legend
} from 'recharts';
import { Users, Building2, User, Clock } from 'lucide-react';
import { useAuthUser, getTenant, can } from '../auth';
import OrgDashboard from './OrgDashboard';
import SuperDashboard from './SuperDashboard';

// Simple CountUp hook for the digital clock effect
const useCountUp = (end, duration = 1500) => {
    const [count, setCount] = useState(0);

    useEffect(() => {
        if (end === undefined || end === null) return;
        let startTimestamp = null;
        const step = (timestamp) => {
            if (!startTimestamp) startTimestamp = timestamp;
            const progress = Math.min((timestamp - startTimestamp) / duration, 1);
            
            // easeOutExpo function for smooth deceleration
            const easeOutExpo = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
            
            setCount(Math.floor(easeOutExpo * end));
            if (progress < 1) {
                window.requestAnimationFrame(step);
            } else {
                setCount(end);
            }
        };
        window.requestAnimationFrame(step);
    }, [end, duration]);

    return count;
};

// Component wrapper to avoid Rule of Hooks violations from early returns
const AnimatedNumber = ({ value }) => {
    const count = useCountUp(value);
    return <>{count}</>;
};

// Main registration form ("/") ka dashboard
export const MainDashboard = () => {
    const authUser = useAuthUser();
    const [stats, setStats] = useState(null);
    const [analytics, setAnalytics] = useState(null);
    const [loading, setLoading] = useState(true);
    const [chartFilter, setChartFilter] = useState('hours');
    const navigate = useNavigate();

    useEffect(() => {
        let isMounted = true;

        const fetchDashboardData = async (showLoading = true) => {
            try {
                if (showLoading) setLoading(true);
                const [statsRes, analyticsRes] = await Promise.all([
                    axios.get('/api/dashboard/statistics'),
                    axios.get(`/api/dashboard/analytics?filter=${chartFilter}`)
                ]);
                
                if (isMounted) {
                    setStats(statsRes.data.data);
                    setAnalytics(analyticsRes.data.data);
                }
            } catch (error) {
                console.error("Error fetching dashboard data", error);
                if (error.response?.status === 401 && isMounted) {
                    localStorage.removeItem('admin_token');
                    navigate('/login');
                }
            } finally {
                if (isMounted) setLoading(false);
            }
        };

        // Initial fetch with loading screen
        fetchDashboardData(true);

        // Polling every 10 seconds for live updates (no loading screen)
        const intervalId = setInterval(() => {
            fetchDashboardData(false);
        }, 10000);

        return () => {
            isMounted = false;
            clearInterval(intervalId);
        };
    }, [navigate, chartFilter]);

    // Format Data for PieChart
    const typeData = analytics ? [
        { name: 'Company', value: analytics.type_distribution.Company },
        { name: 'Individual', value: analytics.type_distribution.Individual }
    ] : [];

    const pieColors = ['#059669', '#2563eb']; // Rich Emerald & Royal Blue

    const chartData = analytics?.chart_data || [];

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[50vh]">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-12 h-12 border-4 border-slate-200 border-t-indigo-600 rounded-full animate-spin"></div>
                    <span className="text-slate-500 font-medium tracking-wide uppercase text-sm">Initializing Workspace...</span>
                </div>
            </div>
        );
    }

    return (
        <div style={{ fontFamily: "'Inter', sans-serif" }}>
            
            {/* Professional KPI Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 mb-6 sm:mb-8">
                
                {can('dashboard.cards.participants', authUser) && (
                    <div onClick={() => navigate('/participants?source=main')} className="bg-white border border-slate-200 rounded-xl shadow-sm p-3.5 sm:p-5 hover:shadow-md transition-shadow cursor-pointer flex flex-col justify-between min-w-0">
                        <div className="flex items-start justify-between mb-2 gap-2">
                            <h3 className="text-slate-500 text-xs sm:text-sm font-semibold truncate">Total Audience</h3>
                            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                                <Users size={16} />
                            </div>
                        </div>
                        <div className="flex items-baseline gap-2">
                            <p className="text-2xl sm:text-3xl font-bold text-slate-800" style={{ fontVariantNumeric: 'tabular-nums' }}>
                                <AnimatedNumber value={stats?.total_participants} />
                            </p>
                        </div>
                    </div>
                )}

                {can('dashboard.cards.organizations', authUser) && (
                    <div onClick={() => navigate('/participants?source=main')} className="bg-white border border-slate-200 rounded-xl shadow-sm p-3.5 sm:p-5 hover:shadow-md transition-shadow cursor-pointer flex flex-col justify-between min-w-0">
                        <div className="flex items-start justify-between mb-2 gap-2">
                            <h3 className="text-slate-500 text-xs sm:text-sm font-semibold truncate">Corporate</h3>
                            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                                <Building2 size={16} />
                            </div>
                        </div>
                        <div className="flex items-baseline gap-2">
                            <p className="text-2xl sm:text-3xl font-bold text-slate-800" style={{ fontVariantNumeric: 'tabular-nums' }}>
                                <AnimatedNumber value={stats?.total_companies} />
                            </p>
                        </div>
                    </div>
                )}

                {can('dashboard.cards.users', authUser) && (
                    <div onClick={() => navigate('/participants?source=main')} className="bg-white border border-slate-200 rounded-xl shadow-sm p-3.5 sm:p-5 hover:shadow-md transition-shadow cursor-pointer flex flex-col justify-between min-w-0">
                        <div className="flex items-start justify-between mb-2 gap-2">
                            <h3 className="text-slate-500 text-xs sm:text-sm font-semibold truncate">Individual</h3>
                            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                                <User size={16} />
                            </div>
                        </div>
                        <div className="flex items-baseline gap-2">
                            <p className="text-2xl sm:text-3xl font-bold text-slate-800" style={{ fontVariantNumeric: 'tabular-nums' }}>
                                <AnimatedNumber value={stats?.total_individuals} />
                            </p>
                        </div>
                    </div>
                )}

                {can('dashboard.cards.reports', authUser) && (
                    <div onClick={() => navigate('/participants?source=main')} className="bg-white border border-slate-200 rounded-xl shadow-sm p-3.5 sm:p-5 hover:shadow-md transition-shadow cursor-pointer flex flex-col justify-between min-w-0">
                        <div className="flex items-start justify-between mb-2 gap-2">
                            <h3 className="text-slate-500 text-xs sm:text-sm font-semibold truncate">Today's Influx</h3>
                            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                                <Clock size={16} />
                            </div>
                        </div>
                        <div className="flex items-baseline gap-2">
                            <p className="text-2xl sm:text-3xl font-bold text-slate-800" style={{ fontVariantNumeric: 'tabular-nums' }}>
                                <AnimatedNumber value={stats?.today_total} />
                            </p>
                        </div>
                    </div>
                )}

            </div>

            <div style={{ maxWidth: '1440px', margin: '0 auto' }}>
                {/* Complex Data Visualization Section */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 lg:gap-8">
                    
                    {/* Hourly Flow Chart */}
                    <div className="bg-white border border-slate-200 rounded-xl shadow-sm col-span-1 lg:col-span-2 p-4 sm:p-6 min-w-0 overflow-hidden">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
                            <div>
                                <h2 className="text-lg sm:text-xl font-semibold text-slate-800">Registration Velocity</h2>
                                <p className="text-xs sm:text-sm text-slate-400 mt-0.5 sm:mt-1">Footprint of inbound registrations.</p>
                            </div>
                            <div className="flex items-center gap-2 sm:gap-3">
                                <select 
                                    value={chartFilter}
                                    onChange={(e) => setChartFilter(e.target.value)}
                                    className="px-3 py-1.5 sm:px-4 sm:py-2 bg-slate-50 border border-slate-200 text-slate-700 text-xs sm:text-sm font-semibold rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
                                >
                                    <option value="hours">Past 48 Hours</option>
                                    <option value="days">Last 7 Days</option>
                                    <option value="weeks">Last 4 Weeks</option>
                                </select>
                                <div className="px-2.5 py-1 bg-indigo-50 text-indigo-700 text-xs font-bold rounded-full uppercase tracking-wider">
                                    Live
                                </div>
                            </div>
                        </div>
                        
                        <div className="w-full h-[250px] sm:h-[350px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                                    <defs>
                                        <linearGradient id="gradientFlow" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="0%" stopColor="#4f46e5" stopOpacity={0.4}/>
                                            <stop offset="100%" stopColor="#4f46e5" stopOpacity={0}/>
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                    <XAxis 
                                        dataKey="time" 
                                        stroke="#cbd5e1" 
                                        tick={{fill: '#64748b', fontSize: 11, fontWeight: 500}} 
                                        tickFormatter={(val) => {
                                            const parts = val.split(' ');
                                            return parts[1] || val; // Extract just the time
                                        }}
                                        minTickGap={35}
                                        axisLine={false}
                                        tickLine={false}
                                    />
                                    <YAxis stroke="#cbd5e1" tick={{fill: '#64748b', fontSize: 11}} allowDecimals={false} axisLine={false} tickLine={false} />
                                    <RechartsTooltip 
                                        cursor={{ stroke: '#cbd5e1', strokeWidth: 1, strokeDasharray: '4 4' }}
                                        contentStyle={{ borderRadius: '16px', border: '1px solid #e2e8f0', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)', padding: '12px 16px', backgroundColor: 'rgba(255, 255, 255, 0.95)', backdropFilter: 'blur(8px)' }}
                                        labelStyle={{ color: '#0f172a', fontWeight: '700', fontSize: '12px', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.05em' }}
                                        itemStyle={{ color: '#4f46e5', fontWeight: '800', fontSize: '15px' }}
                                    />
                                    <Area type="monotone" dataKey="count" name="Total Influx" stroke="#4f46e5" strokeWidth={3} fill="url(#gradientFlow)" activeDot={{ r: 6, strokeWidth: 2, stroke: '#fff', fill: '#4f46e5', style: {filter: 'drop-shadow(0px 4px 6px rgba(79,70,229,0.5))'} }} />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Aesthetic Split Chart Redesign */}
                    <div className="bg-white border border-slate-200 rounded-xl shadow-sm col-span-1 p-4 sm:p-6 flex flex-col justify-between items-center min-w-0 overflow-hidden">
                        
                        <div className="w-full text-center mb-4 sm:mb-6">
                            <h2 className="text-lg sm:text-xl font-semibold text-slate-800 tracking-tight">Demographics</h2>
                            <p className="text-xs sm:text-sm text-slate-500 mt-0.5 sm:mt-1 font-medium">Audience Composition</p>
                        </div>
                        
                        <div className="h-[200px] sm:h-[220px] w-full flex items-center justify-center relative">
                            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Total</span>
                                <span className="text-2xl sm:text-3xl font-semibold text-slate-800">{stats?.total_participants || 0}</span>
                            </div>
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={typeData}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={60}
                                        outerRadius={85}
                                        paddingAngle={4}
                                        dataKey="value"
                                        stroke="none"
                                        cornerRadius={4}
                                    >
                                        {typeData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={pieColors[index % pieColors.length]} />
                                        ))}
                                    </Pie>
                                    <RechartsTooltip 
                                        contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)', padding: '10px 14px', backgroundColor: 'rgba(15, 23, 42, 0.95)', color: 'white' }}
                                        itemStyle={{ fontWeight: '700', color: 'white', fontSize: '13px' }}
                                    />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>

                        {/* Custom Legend */}
                        <div className="w-full flex justify-around mt-4 sm:mt-6 bg-slate-50/50 p-3 sm:p-4 rounded-xl border border-slate-100">
                            <div className="flex flex-col items-center gap-1">
                                <div className="flex items-center gap-1.5 sm:gap-2">
                                    <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-[#059669]"></div>
                                    <span className="text-xs sm:text-sm font-semibold text-slate-700">Corporate</span>
                                </div>
                                <span className="text-lg sm:text-xl font-semibold text-[#059669]">{stats?.total_companies || 0}</span>
                            </div>
                            <div className="w-[1px] h-8 sm:h-10 bg-slate-200"></div>
                            <div className="flex flex-col items-center gap-1">
                                <div className="flex items-center gap-1.5 sm:gap-2">
                                    <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-[#2563eb]"></div>
                                    <span className="text-xs sm:text-sm font-semibold text-slate-700">Individual</span>
                                </div>
                                <span className="text-lg sm:text-xl font-semibold text-[#2563eb]">{stats?.total_individuals || 0}</span>
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
};

// Super Admin aur un admins ko jinke paas 'dashboard.view' permission hai, unhe command center dikhao
const Dashboard = () => {
    const authUser = useAuthUser();
    return can('dashboard.view', authUser) && !getTenant() ? <SuperDashboard mainView={<MainDashboard />} /> : <OrgDashboard />;
};

export default Dashboard;
