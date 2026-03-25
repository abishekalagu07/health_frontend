import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    LayoutGrid, Search, Bell, Settings, User, MapPin,
    Thermometer, Activity, FileText, CheckCircle, AlertTriangle,
    Droplet, Clipboard, Calendar, Users, Send, Upload
} from 'lucide-react';
import { useAuth } from '../auth/AuthContext';
import allpagetop from '../assets/allpagetop.png';
import { useTranslation } from 'react-i18next';

const WorkerDashboard = () => {
    const navigate = useNavigate();
    const { user, logout } = useAuth();
    const [showProfileMenu, setShowProfileMenu] = React.useState(false);
    const { t, i18n } = useTranslation();

    const changeLanguage = (lng) => {
        i18n.changeLanguage(lng);
    };

    const [stats, setStats] = useState({
        verifiedToday: 0,
        totalReports: 0
    });

    const [reports, setReports] = useState([]);
    const [alerts, setAlerts] = useState([]);

    const [showModal, setShowModal] = useState(false);
    const [latestAlert, setLatestAlert] = useState(null);
    const [seenAlertIds, setSeenAlertIds] = useState(() => {
        try {
            return JSON.parse(localStorage.getItem('seenAlertIds') || '[]');
        } catch (e) { return []; }
    });
    const [workerSubmissions, setWorkerSubmissions] = useState([]);

    useEffect(() => {
        const fetchData = () => {
            fetchReports();
            fetchStats();
            fetchAlerts();
            fetchMyOfficialReports();
        };
        fetchData();
        const interval = setInterval(fetchData, 10000);
        return () => clearInterval(interval);
    }, []);

    const fetchAlerts = async () => {
        try {
            const response = await fetch('http://localhost:5000/api/alerts?target=worker');
            if (response.ok) {
                const data = await response.json();
                const workerAlerts = data.filter(a => a.target === 'worker' || a.target === 'all');
                workerAlerts.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
                setAlerts(workerAlerts.slice(0, 3));

                if (workerAlerts.length > 0) {
                    const newest = workerAlerts[0];
                    // Check localStorage directly to avoid stale state in setInterval
                    const currentlySeen = JSON.parse(localStorage.getItem('seenAlertIds') || '[]');
                    if (!currentlySeen.includes(newest.id)) {
                        setLatestAlert(newest);
                        setShowModal(true);
                    }
                }
            }
        } catch (error) {
            console.error('Error fetching alerts:', error);
        }
    };

    const fetchMyOfficialReports = async () => {
        try {
            const response = await fetch('http://localhost:5000/api/official-reports');
            if (response.ok) {
                const data = await response.json();
                // Filter by current worker
                const myReports = data.filter(r => r.workerName === user?.name);
                setWorkerSubmissions(myReports);
            }
        } catch (error) {
            console.error('Error fetching official reports:', error);
        }
    };

    const fetchStats = async () => {
        try {
            const response = await fetch('http://localhost:5000/api/reports'); // Get all reports
            if (response.ok) {
                const data = await response.json();
                const total = data.length;

                const today = new Date().toDateString();
                const verified = data.filter(r =>
                    r.status === 'Verified' &&
                    new Date(r.timestamp).toDateString() === today
                ).length;

                setStats({ verifiedToday: verified, totalReports: total });
            }
        } catch (error) {
            console.error('Error fetching stats:', error);
        }
    };

    const fetchReports = async () => {
        try {
            // Only fetch pending reports for the list
            const response = await fetch('http://localhost:5000/api/reports?status=Pending');
            if (response.ok) {
                const data = await response.json();
                setReports(data);
            }
        } catch (error) {
            console.error('Error fetching reports:', error);
        }
    };

    const updateStatus = async (id, status) => {
        try {
            const response = await fetch(`http://localhost:5000/api/reports/${id}/status`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status })
            });
            if (response.ok) {
                fetchReports(); // Refresh list
                fetchStats(); // Update stats
            }
        } catch (error) {
            console.error('Error updating status:', error);
        }
    };

    const acknowledgeAlert = () => {
        if (latestAlert) {
            const updatedSeen = [...seenAlertIds, latestAlert.id];
            setSeenAlertIds(updatedSeen);
            localStorage.setItem('seenAlertIds', JSON.stringify(updatedSeen));
        }
        setShowModal(false);
    };

    const [officialReport, setOfficialReport] = useState({
        title: '',
        description: '',
        priority: 'Normal',
        files: []
    });

    const handleOfficialSubmit = async (e) => {
        e.preventDefault();
        try {
            const formData = new FormData();
            formData.append('workerId', user?.id || 'worker-temp');
            formData.append('workerName', user?.name || 'Worker');
            formData.append('title', officialReport.title);
            formData.append('description', officialReport.description);
            formData.append('priority', officialReport.priority);

            officialReport.files.forEach(file => {
                formData.append('files', file);
            });

            const response = await fetch('http://localhost:5000/api/official-reports', {
                method: 'POST',
                body: formData
            });

            if (response.ok) {
                alert(`Report "${officialReport.title}" submitted successfully to officials!`);
                setOfficialReport({ title: '', description: '', priority: 'Normal', files: [] });
                fetchMyOfficialReports();
            } else {
                const data = await response.json();
                alert('Failed to submit report: ' + (data.error || 'Unknown error'));
            }
        } catch (error) {
            console.error('Error submitting report:', error);
            alert('Error submitting report');
        }
    };

    const handleFileChange = (e) => {
        const files = Array.from(e.target.files);
        setOfficialReport(prev => ({
            ...prev,
            files: [...prev.files, ...files]
        }));
    };

    return (
        <div className="min-h-screen bg-gray-50 font-sans">
            {/* --- TOP IMAGE --- */}
            <img src={allpagetop} alt="Government of India Header" className="w-full object-cover" />

            {/* --- BLUE HEADER --- */}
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
                            onChange={(e) => changeLanguage(e.target.value)}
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
                            onClick={() => setShowProfileMenu(!showProfileMenu)}
                        >
                            <User className="w-5 h-5" />
                        </div>

                        {showProfileMenu && (
                            <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-50 border border-gray-200">
                                <button
                                    onClick={() => {
                                        setShowProfileMenu(false);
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
            <div className="bg-linear-to-b from-[#1a73e8] to-[#1557b0] py-6 px-8">
                <div className="max-w-7xl mx-auto">
                    <h2 className="text-3xl font-bold text-white mb-2">
                        {t('Welcome')}, {user?.name || 'Sita Devi'}!
                    </h2>
                    <p className="text-blue-100 max-w-2xl text-lg">
                        Monitor community health and manage sample collection tasks in Coimbatore, Tamil Nadu.
                    </p>
                </div>
            </div>

            {/* --- ALERT MODAL --- */}
            {showModal && latestAlert && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-60 backdrop-blur-sm p-4">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden transform transition-all scale-100 animate-fade-in-up">
                        <div className="bg-red-600 p-4 flex items-center justify-between">
                            <div className="flex items-center space-x-2 text-white">
                                <AlertTriangle className="w-6 h-6" />
                                <h3 className="text-lg font-bold">New Alert Notification</h3>
                            </div>
                            <button
                                onClick={acknowledgeAlert}
                                className="text-white hover:bg-red-700 rounded-full p-1 transition-colors"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>
                        <div className="p-6">
                            <h4 className="text-xl font-bold text-gray-900 mb-2">{latestAlert.message}</h4>
                            <p className="text-sm text-gray-500 mb-4">{new Date(latestAlert.timestamp).toLocaleString()}</p>
                            <div className="bg-red-50 border border-red-100 rounded-lg p-4 text-red-800 text-sm">
                                Please take immediate note of this alert. It is displayed here for your urgent attention.
                            </div>
                            <div className="mt-6 flex justify-end">
                                <button
                                    onClick={acknowledgeAlert}
                                    className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg shadow transition-colors"
                                >
                                    Acknowledge & Close
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="flex flex-col lg:flex-row gap-6">

                    {/* --- LEFT SIDEBAR (30%) --- */}
                    <div className="w-full lg:w-1/3 space-y-6">

                        {/* Location / Scenario Builder */}
                        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
                            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4">Scenario Builder</h3>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 mb-1">Target State</label>
                                    <select className="w-full bg-gray-50 border border-gray-200 rounded-lg py-2.5 px-3 text-sm font-medium focus:ring-2 focus:ring-blue-500 outline-none text-gray-700">
                                        <option>Tamil Nadu</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 mb-1">District Node</label>
                                    <select className="w-full bg-gray-50 border border-gray-200 rounded-lg py-2.5 px-3 text-sm font-medium focus:ring-2 focus:ring-blue-500 outline-none text-gray-700">
                                        <option>Coimbatore</option>
                                    </select>
                                </div>
                                <div className="pt-2">
                                    <button className="w-full bg-[#0d2a4a] hover:bg-blue-900 text-white font-bold py-2.5 rounded-lg transition-colors flex items-center justify-center space-x-2">
                                        <Search className="w-4 h-4" />
                                        <span>Search</span>
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Official Alerts Section */}
                        {alerts.length > 0 && (
                            <div className="bg-red-50 rounded-xl border border-red-200 p-5 animate-pulse-slow">
                                <div className="flex items-center space-x-2 mb-4">
                                    <AlertTriangle className="w-5 h-5 text-red-600" />
                                    <h3 className="font-bold text-red-800">Official Alerts</h3>
                                </div>
                                <div className="space-y-3">
                                    {alerts.map(alert => (
                                        <div key={alert.id} className="bg-white p-3 rounded border-l-4 border-red-500 shadow-sm">
                                            <p className="text-sm font-bold text-gray-800">{alert.message}</p>
                                            <p className="text-xs text-gray-500 mt-1">{new Date(alert.timestamp).toLocaleDateString()}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Stats Cards */}
                        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-sm font-bold text-gray-800">Pending Samples</h3>
                                <div className="bg-yellow-100 p-1.5 rounded-full">
                                    <Clipboard className="w-4 h-4 text-yellow-600" />
                                </div>
                            </div>
                            <div className="space-y-4">
                                <div className="p-1">
                                    <button
                                        className="w-full bg-yellow-50 hover:bg-yellow-100 text-yellow-700 font-bold py-2 px-4 rounded-lg border border-yellow-200 transition-colors text-sm flex items-center justify-center space-x-2"
                                        onClick={() => alert('Sample management interface opening...')}
                                    >
                                        <Droplet className="w-4 h-4" />
                                        <span>Check & Edit Samples</span>
                                    </button>
                                </div>
                                <div className="text-xs text-gray-500 flex items-center justify-center">
                                    <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                                    System Active
                                </div>
                            </div>
                        </div>

                        <div className="bg-blue-50 rounded-xl border border-blue-100 p-5">
                            <div className="flex items-center justify-between mb-2">
                                <div className="flex items-center space-x-2">
                                    <div className="bg-blue-100 p-1.5 rounded-full">
                                        <Users className="w-4 h-4 text-blue-600" />
                                    </div>
                                    <span className="font-bold text-gray-800">Today's Visits</span>
                                </div>
                                <span className="text-2xl font-bold text-blue-700">{stats.verifiedToday}</span>
                            </div>
                        </div>

                        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
                            <div className="flex items-center space-x-2 mb-4">
                                <div className="bg-indigo-100 p-1.5 rounded-full">
                                    <FileText className="w-4 h-4 text-indigo-600" />
                                </div>
                                <span className="font-bold text-gray-800">Reports Uploaded</span>
                            </div>
                            <div className="flex items-end space-x-2">
                                <span className="text-3xl font-bold text-gray-900">{stats.totalReports}</span>
                                <span className="text-gray-500 text-xs font-medium mb-1.5">Total System Reports</span>
                            </div>
                        </div>

                        {/* Health Guidelines */}
                        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
                            <div className="flex items-center space-x-2 mb-4">
                                <div className="bg-orange-100 p-1.5 rounded-full">
                                    <Activity className="w-4 h-4 text-orange-600" />
                                </div>
                                <h3 className="font-bold text-gray-800">Health Guidelines</h3>
                            </div>

                            <div className="space-y-4">
                                <div className="pl-3 border-l-2 border-red-500">
                                    <h4 className="text-sm font-bold text-red-600">Dengue Alert</h4>
                                    <p className="text-xs text-gray-500 mt-0.5">Use mosquito repellents and clear stagnant water.</p>
                                </div>
                                <div className="pl-3 border-l-2 border-blue-500">
                                    <h4 className="text-sm font-bold text-blue-600">Covid-19</h4>
                                    <p className="text-xs text-gray-500 mt-0.5">Wear masks and maintain social distancing.</p>
                                </div>
                            </div>
                        </div>

                    </div>

                    {/* --- MAIN CONTENT (70%) --- */}
                    <div className="w-full lg:w-2/3 space-y-6">

                        {/* Submit to Official Form */}
                        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                            <div className="flex items-center space-x-3 mb-6">
                                <div className="bg-blue-100 p-2 rounded-full">
                                    <Send className="w-5 h-5 text-blue-600" />
                                </div>
                                <h2 className="text-xl font-bold text-gray-800">Report Submission</h2>
                            </div>

                            <form onSubmit={handleOfficialSubmit} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Report Title</label>
                                    <input
                                        type="text"
                                        required
                                        placeholder="Enter report title (e.g., Monthly Dengue Summary)"
                                        value={officialReport.title}
                                        onChange={(e) => setOfficialReport({ ...officialReport, title: e.target.value })}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                                    />
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Priority Level</label>
                                        <select
                                            value={officialReport.priority}
                                            onChange={(e) => setOfficialReport({ ...officialReport, priority: e.target.value })}
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all bg-white"
                                        >
                                            <option value="Normal">Normal</option>
                                            <option value="High">High</option>
                                            <option value="Critical">Critical</option>
                                        </select>
                                    </div>
                                    <div className="flex items-end">
                                        <div className="text-xs text-gray-500 mb-3">
                                            Priority determines how quickly officials are notified.
                                        </div>
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Detailed Observation / Summary</label>
                                    <textarea
                                        required
                                        rows="4"
                                        placeholder="Describe the key findings, actions taken, and recommendations..."
                                        value={officialReport.description}
                                        onChange={(e) => setOfficialReport({ ...officialReport, description: e.target.value })}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all resize-none"
                                    ></textarea>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Attach Documents (Optional)</label>
                                    <div className="border border-dashed border-gray-300 rounded-lg p-4 bg-gray-50 hover:bg-gray-100 transition-colors cursor-pointer text-center relative">
                                        <input
                                            type="file"
                                            multiple
                                            onChange={handleFileChange}
                                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                        />
                                        <div className="flex flex-col items-center justify-center space-y-2">
                                            <Upload className="w-8 h-8 text-gray-400" />
                                            <span className="text-sm text-gray-500 font-medium">Click to upload or drag and drop</span>
                                            <span className="text-xs text-gray-400">PDF, DOC, JPG supported</span>
                                        </div>
                                    </div>
                                    {officialReport.files.length > 0 && (
                                        <div className="mt-2 space-y-1">
                                            {officialReport.files.map((file, index) => (
                                                <div key={index} className="text-xs text-gray-600 flex items-center bg-blue-50 px-2 py-1 rounded w-max">
                                                    <FileText className="w-3 h-3 mr-1 text-blue-500" />
                                                    {file.name}
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                <div className="pt-2 flex justify-end">
                                    <button
                                        type="submit"
                                        className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg shadow-md transition-colors flex items-center space-x-2"
                                    >
                                        <Send className="w-4 h-4" />
                                        <span>Submit Report</span>
                                    </button>
                                </div>
                            </form>

                            {workerSubmissions.length > 0 && (
                                <div className="mt-6 border-t pt-4">
                                    <h4 className="text-sm font-bold text-gray-600 uppercase tracking-tight mb-3">Outgoing Official Communications</h4>
                                    <div className="space-y-3">
                                        {workerSubmissions.map(r => (
                                            <div key={r.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg border border-gray-100 shadow-sm">
                                                <div className="flex flex-col">
                                                    <span className="text-sm font-bold text-gray-800">{r.title}</span>
                                                    <span className="text-[10px] text-gray-500 uppercase">{new Date(r.timestamp).toLocaleDateString()}</span>
                                                </div>
                                                <span className={`px-2 py-1 rounded-md text-[10px] font-black uppercase tracking-tighter ${r.verified ? 'bg-green-100 text-green-700 border border-green-200' : 'bg-blue-50 text-blue-600 border border-blue-100'}`}>
                                                    {r.verified ? '✓ Verified by Official' : '• Sent'}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Recent Symptom Reports List */}
                        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
                            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                                <h3 className="text-lg font-bold text-gray-800">Recent Symptom Reports</h3>
                                <button
                                    onClick={() => navigate('/reviewed-reports')}
                                    className="px-3 py-1.5 bg-blue-50 text-blue-600 text-xs font-bold rounded-lg border border-blue-200 hover:bg-blue-100 transition-colors"
                                >
                                    View Reviewed Reports
                                </button>
                            </div>
                            <div className="divide-y divide-gray-100">
                                {reports.length === 0 ? (
                                    <div className="p-6 text-center text-gray-500 text-sm">No new reports</div>
                                ) : (
                                    reports.map((report) => (
                                        <div key={report.id} className="px-6 py-4 hover:bg-gray-50 transition-colors">
                                            <div className="flex items-center justify-between mb-2">
                                                <div className="flex items-center space-x-3">
                                                    <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-xs uppercase">
                                                        {report.userName ? report.userName.charAt(0) : '?'}
                                                    </div>
                                                    <div>
                                                        <h4 className="text-sm font-bold text-gray-900">{report.userName}</h4>
                                                        <p className="text-xs text-gray-500">Reported: {new Date(report.timestamp).toLocaleDateString()}</p>
                                                    </div>
                                                </div>
                                                <span className={`px-2 py-1 rounded text-xs font-bold ${report.status === 'Verified' ? 'bg-green-100 text-green-700' :
                                                    report.status === 'Rejected' ? 'bg-red-100 text-red-700' :
                                                        'bg-yellow-100 text-yellow-700'
                                                    }`}>
                                                    {report.status}
                                                </span>
                                            </div>
                                            <div className="ml-11">
                                                <p className="text-xs text-gray-600 mb-1">
                                                    <span className="font-semibold">Address:</span> {report.address || 'N/A'}
                                                </p>
                                                <p className="text-xs text-gray-600 mb-1">
                                                    <span className="font-semibold">Symptoms:</span> {
                                                        (() => {
                                                            try {
                                                                return JSON.parse(report.symptoms).join(', ');
                                                            } catch (e) {
                                                                return report.symptoms;
                                                            }
                                                        })()
                                                    }
                                                    {report.otherSymptom && `, ${report.otherSymptom}`}
                                                </p>
                                                <p className="text-xs text-gray-600 mb-3">
                                                    <span className="font-semibold">Temperature:</span> {report.temperature}°{report.temperatureUnit} | <span className="font-semibold">Start:</span> {report.startDate}
                                                </p>

                                                {/* Display Uploaded Files */}
                                                {report.files && report.files !== '[]' && (
                                                    <div className="mb-3">
                                                        <p className="text-xs font-semibold text-gray-700 mb-1">Attachments:</p>
                                                        <div className="flex flex-wrap gap-2">
                                                            {(() => {
                                                                try {
                                                                    const files = JSON.parse(report.files);
                                                                    return files.map((file, index) => (
                                                                        <a
                                                                            key={index}
                                                                            href={`http://localhost:5000/uploads/${file}`}
                                                                            target="_blank"
                                                                            rel="noopener noreferrer"
                                                                            className="flex items-center space-x-1 px-2 py-1 bg-blue-50 text-blue-600 rounded-md text-xs hover:bg-blue-100 transition-colors border border-blue-200"
                                                                        >
                                                                            <FileText className="w-3 h-3" />
                                                                            <span className="truncate max-w-[150px]">{file}</span>
                                                                        </a>
                                                                    ));
                                                                } catch (e) {
                                                                    return null;
                                                                }
                                                            })()}
                                                        </div>
                                                    </div>
                                                )}

                                                {report.status === 'Pending' && (
                                                    <div className="flex space-x-2">
                                                        <button
                                                            onClick={() => updateStatus(report.id, 'Verified')}
                                                            className="flex items-center space-x-1 px-3 py-1.5 bg-green-50 text-green-700 text-xs font-bold rounded-md border border-green-200 hover:bg-green-100 transition-colors"
                                                        >
                                                            <CheckCircle className="w-3 h-3" />
                                                            <span>Verify</span>
                                                        </button>
                                                        <button
                                                            onClick={() => updateStatus(report.id, 'Rejected')}
                                                            className="flex items-center space-x-1 px-3 py-1.5 bg-red-50 text-red-700 text-xs font-bold rounded-md border border-red-200 hover:bg-red-100 transition-colors"
                                                        >
                                                            <AlertTriangle className="w-3 h-3" />
                                                            <span>Reject</span>
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default WorkerDashboard;
