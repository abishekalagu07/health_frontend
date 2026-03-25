import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    LayoutGrid, Search, Bell, Settings, User, MapPin,
    Users, Send, FileText, AlertTriangle, BarChart2, Plus, Trash2, CheckCircle, PieChart
} from 'lucide-react';
import { useAuth } from '../auth/AuthContext';
import allpagetop from '../assets/allpagetop.png';
import { useTranslation } from 'react-i18next';

const OfficialDashboard = () => {
    const navigate = useNavigate();
    const { user, logout } = useAuth();
    const [showProfileMenu, ReactSetShowProfileMenu] = useState(false);
    const { t, i18n } = useTranslation();

    const [activeTab, setActiveTab] = useState('reports'); // reports, workers, insights, alerts
    const [officialReports, setOfficialReports] = useState([]);
    const [workers, setWorkers] = useState([]);
    const [publicReports, setPublicReports] = useState([]);
    const [alerts, setAlerts] = useState([]);

    // Worker Form State
    const [newWorker, setNewWorker] = useState({ name: '', email: '', phone: '', assignedArea: '' });

    // Alert Form State
    const [newAlert, setNewAlert] = useState({ message: '', target: 'all' });
    const [lastReportId, setLastReportId] = useState(() => {
        return Number(localStorage.getItem('officialLastReportId')) || null;
    });
    const [reportModal, setReportModal] = useState({ show: false, report: null });

    useEffect(() => {
        const fetchData = () => {
            fetchOfficialReports();
            fetchWorkers();
            fetchPublicReports();
            fetchAlerts();
        };
        fetchData();
        const poll = setInterval(fetchData, 10000);
        return () => clearInterval(poll);
    }, []);

    const fetchOfficialReports = async () => {
        try {
            const response = await fetch('http://localhost:5000/api/official-reports');
            if (response.ok) {
                const data = await response.json();
                setOfficialReports(data);
                if (data.length > 0) {
                    const newest = data[0];
                    const currentMax = Number(localStorage.getItem('officialLastReportId')) || 0;
                    if (currentMax > 0 && newest.id > currentMax) {
                        setReportModal({ show: true, report: newest });
                    }
                    if (newest.id > currentMax) {
                        setLastReportId(newest.id);
                        localStorage.setItem('officialLastReportId', newest.id);
                    }
                }
            }
        } catch (error) { console.error('Error fetching official reports:', error); }
    };

    const fetchWorkers = async () => {
        try {
            const response = await fetch('http://localhost:5000/api/workers');
            if (response.ok) setWorkers(await response.json());
        } catch (error) { console.error('Error fetching workers:', error); }
    };

    const fetchPublicReports = async () => {
        try {
            const response = await fetch('http://localhost:5000/api/reports'); // Get all public reports
            if (response.ok) setPublicReports(await response.json());
        } catch (error) { console.error('Error fetching public reports:', error); }
    };

    const fetchAlerts = async () => {
        try {
            const response = await fetch('http://localhost:5000/api/alerts');
            if (response.ok) setAlerts(await response.json());
        } catch (error) { console.error('Error fetching alerts:', error); }
    };

    // Worker Actions
    const handleAddWorker = async (e) => {
        e.preventDefault();
        try {
            const response = await fetch('http://localhost:5000/api/workers', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newWorker)
            });
            if (response.ok) {
                fetchWorkers();
                setNewWorker({ name: '', email: '', phone: '', assignedArea: '' });
                alert('Worker added successfully');
            }
        } catch (error) { console.error('Error adding worker:', error); }
    };

    const handleRemoveWorker = async (id) => {
        if (!window.confirm('Are you sure you want to remove this worker?')) return;
        try {
            const response = await fetch(`http://localhost:5000/api/workers/${id}`, { method: 'DELETE' });
            if (response.ok) {
                fetchWorkers();
                alert('Worker removed successfully');
            }
        } catch (error) { console.error('Error removing worker:', error); }
    };

    // Alert Actions
    const handleSendAlert = async (e) => {
        e.preventDefault();
        try {
            const response = await fetch('http://localhost:5000/api/alerts', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newAlert)
            });
            if (response.ok) {
                fetchAlerts();
                setNewAlert({ message: '', target: 'all' });
                alert('Alert sent successfully');
            }
        } catch (error) { console.error('Error sending alert:', error); }
    };

    const handleVerifyWorkerReport = async (id) => {
        try {
            const response = await fetch(`http://localhost:5000/api/official-reports/${id}/verify`, { method: 'PUT' });
            if (response.ok) {
                fetchOfficialReports();
                alert('Worker report matched and verified against AI Data successfully!');
            } else {
                alert('Failed to verify.');
            }
        } catch (error) { console.error('Error verifying worker report:', error); }
    };

    // Insights Logic
    const getAddressStats = () => {
        const stats = {};
        publicReports.forEach(r => {
            const addr = r.address || 'Unknown';
            stats[addr] = (stats[addr] || 0) + 1;
        });
        return Object.entries(stats).sort((a, b) => b[1] - a[1]);
    };

    // AI Pie Chart Logic
    const getAiDiseaseStats = () => {
        const stats = {};
        const diseaseSymptoms = {};
        publicReports.forEach(r => {
            if (r.ai_disease && r.ai_disease !== 'Unknown' && r.ai_disease !== 'None') {
                stats[r.ai_disease] = (stats[r.ai_disease] || 0) + 1;
                if (!diseaseSymptoms[r.ai_disease]) diseaseSymptoms[r.ai_disease] = new Set();
                
                let sympsStr = r.symptoms || '';
                try {
                    const parsed = JSON.parse(r.symptoms);
                    if (Array.isArray(parsed)) sympsStr = parsed.slice(0, 3).join(', ');
                } catch(e) {
                    sympsStr = sympsStr.replace(/[\[\]"]/g, '').split(',').slice(0, 3).join(', ');
                }
                if (sympsStr.trim()) diseaseSymptoms[r.ai_disease].add(sympsStr.trim());
            }
        });
        return { stats, diseaseSymptoms };
    };

    const renderAiPieChart = () => {
        const { stats, diseaseSymptoms } = getAiDiseaseStats();
        const entries = Object.entries(stats);
        if (entries.length === 0) return <p className="text-gray-500 italic mt-4">No AI disease predictions from user symptoms available yet.</p>;

        const total = entries.reduce((sum, [_, count]) => sum + count, 0);
        const colors = ['#ef4444', '#3b82f6', '#eab308', '#22c55e', '#a855f7', '#ec4899', '#0ea5e9'];

        let cumulativePercent = 0;
        const gradientParts = entries.map(([disease, count], index) => {
            const percent = (count / total) * 100;
            const startStr = `${cumulativePercent}%`;
            cumulativePercent += percent;
            const endStr = `${cumulativePercent}%`;
            const color = colors[index % colors.length];
            return `${color} ${startStr} ${endStr}`;
        });

        const conicGradient = entries.length === 1
            ? colors[0]
            : `conic-gradient(${gradientParts.join(', ')})`;

        return (
            <div className="flex flex-col xl:flex-row items-start space-y-6 xl:space-y-0 xl:space-x-8 mt-4 bg-gray-50 p-6 rounded-xl border border-gray-100">
                <div
                    className="w-56 h-56 rounded-full shadow-lg border-4 border-white transition-transform hover:scale-105 shrink-0 mx-auto"
                    style={{ background: conicGradient }}
                ></div>
                <div className="flex-1 w-full bg-white p-4 rounded-lg shadow-sm border border-gray-100">
                    <h4 className="font-bold text-gray-800 mb-3 flex items-center">
                        <PieChart className="w-5 h-5 mr-2 text-blue-600" />
                        AI Predicted Diseases By Symptoms Breakdown
                    </h4>
                    <div className="space-y-4">
                        {entries.map(([disease, count], index) => {
                            const sympsList = Array.from(diseaseSymptoms[disease] || []).slice(0, 2).join(' | ');
                            const hasMore = (diseaseSymptoms[disease]?.size || 0) > 2;
                            return (
                                <div key={disease} className="border-b border-gray-50 pb-3 last:border-0 last:pb-0">
                                    <div className="flex items-center justify-between mb-1">
                                        <div className="flex items-center">
                                            <div className="w-4 h-4 rounded-sm mr-3 shadow-sm border border-gray-200" style={{ backgroundColor: colors[index % colors.length] }}></div>
                                            <span className="text-gray-800 font-bold capitalize">{disease}</span>
                                        </div>
                                        <span className="font-bold bg-blue-50 text-blue-800 px-3 py-1 rounded-full text-sm shrink-0">
                                            {count} ({((count / total) * 100).toFixed(1)}%)
                                        </span>
                                    </div>
                                    <div className="text-xs text-gray-500 ml-7 italic leading-relaxed">
                                        <span className="font-semibold text-gray-400 block mb-0.5">Predicted from Public Symptoms:</span>
                                        "{sympsList}" {hasMore && ' and more...'}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        );
    };

    return (
        <div className="min-h-screen bg-gray-50 font-sans">
            {/* Report Notification Modal */}
            {reportModal.show && reportModal.report && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-300">
                        <div className="bg-blue-600 p-4 flex items-center justify-between text-white">
                            <div className="flex items-center space-x-2">
                                <FileText className="w-6 h-6" />
                                <h3 className="font-bold">New Official Report Received</h3>
                            </div>
                            <button onClick={() => setReportModal({ show: false, report: null })} className="hover:bg-blue-700 rounded-full p-1">
                                <Trash2 className="w-5 h-5 text-white" />
                            </button>
                        </div>
                        <div className="p-6">
                            <p className="text-gray-500 text-xs mb-1 uppercase font-bold tracking-widest">From: {reportModal.report.workerName}</p>
                            <h4 className="text-xl font-bold text-gray-900 mb-2">{reportModal.report.title}</h4>
                            <p className="text-sm text-gray-600 mb-4 line-clamp-3">{reportModal.report.description}</p>
                            <div className="flex justify-end pt-2">
                                <button 
                                    onClick={() => {
                                        setReportModal({ show: false, report: null });
                                        setActiveTab('reports');
                                    }}
                                    className="bg-blue-600 text-white px-6 py-2 rounded-lg font-bold shadow-lg hover:shadow-xl transition-all"
                                >
                                    Review Now
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
            {/* Header */}
            <img src={allpagetop} alt="Header" className="w-full object-cover" />
            <div className="bg-[#1a73e8] pt-2 pb-4 px-6 flex items-center justify-between shadow-md">
                <div className="flex items-center space-x-4">
                    <LayoutGrid className="w-6 h-6 text-blue-100" />
                    <span className="text-3xl font-bold text-white tracking-tight">HEALTH ORACLE</span>
                    <nav className="hidden md:flex ml-8 space-x-6 text-sm font-medium text-blue-100">
                        <span className="cursor-pointer hover:text-white transition-colors">{t('Home')}</span>
                        <span className="text-white border-b-2 border-white pb-1">{t('Dashboard')}</span>
                        <span className="cursor-pointer hover:text-white transition-colors">{t('Contact')}</span>
                    </nav>
                </div>
                <div className="flex items-center space-x-4">
                    <div className="relative hidden md:block">
                        <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-blue-200" />
                        <input
                            type="text"
                            placeholder={t('Search locations...')}
                            className="pl-9 pr-4 py-1.5 bg-blue-800/30 border border-blue-400/30 text-white placeholder-blue-200 rounded-md text-sm w-48 focus:ring-2 focus:ring-white/50 outline-none transition-all"
                        />
                    </div>
                    {/* Language Switcher */}
                    <div className="flex items-center space-x-2">
                        <select
                            onChange={(e) => i18n.changeLanguage(e.target.value)}
                            className="bg-blue-800/30 border border-blue-400/30 text-white rounded-md text-sm py-1 px-2 focus:ring-2 focus:ring-white/50 outline-none"
                            defaultValue={i18n.language}
                        >
                            <option value="en" className="text-gray-800">English</option>
                            <option value="ta" className="text-gray-800">தமிழ்</option>
                        </select>
                    </div>
                    <Bell className="w-5 h-5 text-blue-100 cursor-pointer hover:text-white transition-colors" />
                    <Settings className="w-5 h-5 text-blue-100 cursor-pointer hover:text-white transition-colors" />
                    <div className="relative">
                        <div
                            className="w-9 h-9 bg-blue-800/30 rounded-full flex items-center justify-center text-white cursor-pointer border border-blue-400/30 hover:bg-blue-700/50 transition-colors"
                            onClick={() => ReactSetShowProfileMenu(!showProfileMenu)}
                        >
                            <User className="w-5 h-5" />
                        </div>

                        {showProfileMenu && (
                            <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-50 border border-gray-200">
                                <button
                                    onClick={() => {
                                        ReactSetShowProfileMenu(false);
                                        if (logout) logout();
                                        navigate('/login');
                                    }}
                                    className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                                >
                                    Logout
                                </button>
                            </div>
                        )}
                    </div>

                </div>
            </div>

            {/* --- WELCOME BANNER --- */}
            <div className="bg-linear-to-b from-[#1a73e8] to-[#1557b0] py-6 px-8 mb-6">
                <div className="max-w-7xl mx-auto">
                    <h2 className="text-3xl font-bold text-white mb-2">
                        {t('Welcome')}, {user?.name || 'Official'}!
                    </h2>
                    <p className="text-blue-100 max-w-2xl text-lg">
                        Manage community health, oversee worker reports, and broadcast public safety alerts.
                    </p>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 py-8">
                {/* Tabs */}
                <div className="flex space-x-4 mb-8 border-b border-gray-200 pb-2">
                    <button onClick={() => setActiveTab('reports')} className={`px-4 py-2 font-bold ${activeTab === 'reports' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500'}`}>
                        Worker Verification
                    </button>
                    <button onClick={() => setActiveTab('insights')} className={`px-4 py-2 font-bold ${activeTab === 'insights' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500'}`}>
                        Public Insights & Reports
                    </button>
                    <button onClick={() => setActiveTab('workers')} className={`px-4 py-2 font-bold ${activeTab === 'workers' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500'}`}>
                        Manage Workers
                    </button>
                    <button onClick={() => setActiveTab('alerts')} className={`px-4 py-2 font-bold ${activeTab === 'alerts' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500'}`}>
                        Community Alerts
                    </button>
                </div>

                {/* Content */}
                {activeTab === 'reports' && (
                    <div className="space-y-4">
                        <div className="flex items-center justify-between mb-2">
                            <h2 className="text-2xl font-bold text-gray-800">Verify Worker Reports Against AI Data</h2>
                            <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded font-bold uppercase tracking-wide">AI Connected</span>
                        </div>
                        {officialReports.length === 0 ? <p>No reports found.</p> : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {officialReports.map(report => (
                                    <div key={report.id} className={`p-6 rounded-xl shadow-sm border ${report.verified ? 'bg-green-50 border-green-200' : 'bg-white border-gray-200 hover:border-blue-300 transition-colors'}`}>
                                        <div className="flex justify-between items-start mb-2">
                                            <h3 className="font-bold text-lg text-gray-900">{report.title}</h3>
                                            <span className={`px-2 py-1 rounded text-xs font-bold ${report.priority === 'Critical' ? 'bg-red-100 text-red-700' : report.priority === 'High' ? 'bg-orange-100 text-orange-700' : 'bg-green-100 text-green-700'}`}>
                                                {report.priority}
                                            </span>
                                        </div>
                                        <p className="text-sm text-gray-500 mb-4">By: {report.workerName} | {new Date(report.timestamp).toLocaleDateString()}</p>
                                        <p className="text-gray-700 mb-4 h-16 overflow-hidden text-ellipsis">{report.description}</p>
                                        {report.files && report.files !== '[]' && (
                                            <div className="text-sm text-blue-600 mb-3 font-medium">
                                                <FileText className="w-4 h-4 inline mr-1" />
                                                {JSON.parse(report.files).length} attachment(s)
                                            </div>
                                        )}

                                        <div className="mt-4 pt-4 border-t border-gray-100">
                                            {report.verified ? (
                                                <div className="flex items-center text-green-700 font-bold justify-center py-2 bg-green-100/50 rounded-lg">
                                                    <CheckCircle className="w-5 h-5 mr-2" /> Verified with AI Data
                                                </div>
                                            ) : (
                                                <button
                                                    onClick={() => handleVerifyWorkerReport(report.id)}
                                                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors text-sm flex items-center justify-center shadow-sm"
                                                >
                                                    <AlertTriangle className="w-4 h-4 mr-2" /> Verify with AI Predictions
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {activeTab === 'workers' && (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* List Workers */}
                        <div className="lg:col-span-2">
                            <h2 className="text-xl font-bold text-gray-800 mb-4">Active Workers</h2>
                            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                                <table className="min-w-full divide-y divide-gray-200">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Area</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                        {workers.map(worker => (
                                            <tr key={worker.id}>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="text-sm font-medium text-gray-900">{worker.name}</div>
                                                    <div className="text-sm text-gray-500">{worker.email}</div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{worker.assignedArea}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                                    <button onClick={() => handleRemoveWorker(worker.id)} className="text-red-600 hover:text-red-900 flex items-center">
                                                        <Trash2 className="w-4 h-4 mr-1" /> Remove
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        {/* Add Worker Form */}
                        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 h-fit">
                            <h2 className="text-xl font-bold text-gray-800 mb-4">Add New Worker</h2>
                            <form onSubmit={handleAddWorker} className="space-y-4">
                                <input type="text" placeholder="Full Name" required className="w-full border p-2 rounded" value={newWorker.name} onChange={e => setNewWorker({ ...newWorker, name: e.target.value })} />
                                <input type="email" placeholder="Email" className="w-full border p-2 rounded" value={newWorker.email} onChange={e => setNewWorker({ ...newWorker, email: e.target.value })} />
                                <input type="text" placeholder="Phone" className="w-full border p-2 rounded" value={newWorker.phone} onChange={e => setNewWorker({ ...newWorker, phone: e.target.value })} />
                                <input type="text" placeholder="Assigned Area" required className="w-full border p-2 rounded" value={newWorker.assignedArea} onChange={e => setNewWorker({ ...newWorker, assignedArea: e.target.value })} />
                                <button type="submit" className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 flex justify-center items-center">
                                    <Plus className="w-4 h-4 mr-2" /> Add Worker
                                </button>
                            </form>
                        </div>
                    </div>
                )}

                {activeTab === 'insights' && (
                    <div className="space-y-8">
                        <div>
                            <h2 className="text-2xl font-bold text-gray-800 mb-2">Disease Spread Analysis & AI Predictions</h2>
                            <p className="text-gray-600 mb-6">Review realtime statistics from public reports and AI predictions</p>

                            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 mb-6">
                                <h3 className="font-bold text-lg mb-2">AI Diagnostic Results Overview</h3>
                                <p className="text-sm text-gray-500 mb-4">This pie chart visually represents the proportion of diseases predicted by AI based on public symptom reports.</p>
                                {renderAiPieChart()}
                            </div>

                            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                                <h3 className="font-bold text-lg mb-4">Reports by Location</h3>
                                <div className="space-y-4">
                                    {getAddressStats().map(([address, count], idx) => (
                                        <div key={idx} className="flex items-center">
                                            <div className="w-32 text-sm text-gray-600 truncate mr-4" title={address}>{address}</div>
                                            <div className="flex-1 h-4 bg-gray-100 rounded-full overflow-hidden">
                                                <div
                                                    className="h-full bg-blue-500 rounded-full"
                                                    style={{ width: `${Math.min((count / Math.max(...getAddressStats().map(s => s[1]))) * 100, 100)}%` }}
                                                ></div>
                                            </div>
                                            <div className="w-12 text-right text-sm font-bold text-gray-800 ml-4">{count}</div>
                                        </div>
                                    ))}
                                    {getAddressStats().length === 0 && <p className="text-gray-500">No public reports available for analysis.</p>}
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'alerts' && (
                    <div className="max-w-2xl mx-auto">
                        <h2 className="text-2xl font-bold text-gray-800 mb-6">Community Alerts</h2>
                        <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-200 mb-8">
                            <h3 className="text-lg font-bold mb-4 flex items-center text-orange-600">
                                <AlertTriangle className="w-5 h-5 mr-2" />
                                Send Emergency Alert
                            </h3>
                            <form onSubmit={handleSendAlert} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Target Audience</label>
                                    <select className="w-full border p-2 rounded" value={newAlert.target} onChange={e => setNewAlert({ ...newAlert, target: e.target.value })}>
                                        <option value="all">Everyone (Public & Workers)</option>
                                        <option value="worker">Workers Only</option>
                                        <option value="public">Public Only</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Alert Message</label>
                                    <textarea
                                        required
                                        rows="4"
                                        className="w-full border p-2 rounded"
                                        placeholder="Enter alert message regarding disease outbreak or precautions..."
                                        value={newAlert.message}
                                        onChange={e => setNewAlert({ ...newAlert, message: e.target.value })}
                                    ></textarea>
                                </div>
                                <button type="submit" className="w-full bg-orange-600 text-white py-3 rounded font-bold hover:bg-orange-700">
                                    Broadcast Alert
                                </button>
                            </form>
                        </div>

                        <div>
                            <h3 className="font-bold text-gray-700 mb-2">Recent Alerts</h3>
                            <div className="space-y-2">
                                {alerts.map(alert => (
                                    <div key={alert.id} className="bg-white p-4 rounded border border-gray-200 flex flex-col space-y-2">
                                        <div className="flex justify-between items-start">
                                            <span className="text-gray-800 font-medium">{alert.message}</span>
                                            <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded h-fit">{new Date(alert.timestamp).toLocaleDateString()}</span>
                                        </div>
                                        <div className="flex items-center space-x-2">
                                            <span className={`text-[10px] font-bold uppercase py-0.5 px-2 rounded-full ${
                                                alert.target === 'all' ? 'bg-blue-100 text-blue-700' : 
                                                alert.target === 'worker' ? 'bg-orange-100 text-orange-700' : 'bg-pink-100 text-pink-700'
                                            }`}>
                                                To: {alert.target === 'all' ? 'Everyone' : alert.target}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default OfficialDashboard;
