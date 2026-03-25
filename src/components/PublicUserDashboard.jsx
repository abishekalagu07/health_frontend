import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    FileText, Heart, ChevronRight, MoreVertical, AlertTriangle, Droplet,
    Bell, MessageSquare, Settings, Menu, Search, User, Sliders,
    LayoutGrid, Download, RefreshCw, MapPin, X
} from 'lucide-react';
import { useAuth } from '../auth/AuthContext';
import allpagetop from '../assets/allpagetop.png';
import { useTranslation } from 'react-i18next';

const PublicUserDashboard = () => {
    const navigate = useNavigate();
    const { user, logout } = useAuth();
    const [showProfileMenu, setShowProfileMenu] = React.useState(false);
    const { t, i18n } = useTranslation();

    const changeLanguage = (lng) => {
        i18n.changeLanguage(lng);
    };

    const [reports, setReports] = useState([]);

    const [alerts, setAlerts] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [latestAlert, setLatestAlert] = useState(null);
    const [seenAlertIds, setSeenAlertIds] = useState(() => {
        try {
            return JSON.parse(localStorage.getItem('publicSeenAlertIds') || '[]');
        } catch (e) { return []; }
    });

    useEffect(() => {
        const fetchData = () => {
             if (user?.id) fetchUserReports();
             fetchAlerts();
        };
        fetchData();
        const interval = setInterval(fetchData, 10000);
        return () => clearInterval(interval);
    }, [user?.id]);

    const acknowledgeAlert = () => {
        if (latestAlert) {
            const updatedSeen = [...seenAlertIds, latestAlert.id];
            setSeenAlertIds(updatedSeen);
            localStorage.setItem('publicSeenAlertIds', JSON.stringify(updatedSeen));
        }
        setShowModal(false);
    };

    const fetchUserReports = async () => {
        try {
            const response = await fetch(`http://localhost:5000/api/reports?userId=${user.id}`);
            if (response.ok) {
                const data = await response.json();
                const formattedReports = data.map(rep => {
                    let filesArray = [];
                    try {
                        filesArray = JSON.parse(rep.files || '[]');
                    } catch (e) {
                        filesArray = [];
                    }
                    
                    const hasTestResult = filesArray.length > 0;
                    const typeLabel = hasTestResult ? 'Test Report Uploaded' : 'Symptom Report';
                    let displayStatus = rep.status; 

                    let statusColor = 'text-blue-600';
                    if (rep.status === 'Verified') statusColor = 'text-green-600';
                    else if (rep.status === 'Rejected') statusColor = 'text-red-600';
                    
                    return {
                        id: rep.id,
                        type: typeLabel,
                        status: displayStatus,
                        statusColor: statusColor,
                        date: new Date(rep.timestamp).toLocaleDateString(),
                        icon: hasTestResult ? FileText : Heart,
                        originalRecord: rep
                    };
                });
                setReports(formattedReports);
            }
        } catch (error) {
            console.error('Error fetching user reports:', error);
        }
    };

    const fetchAlerts = async () => {
        try {
            const response = await fetch('http://localhost:5000/api/alerts?target=public');
            if (response.ok) {
                const data = await response.json();
                const publicAlerts = data.filter(a => a.target === 'public' || a.target === 'all').map(a => ({
                    ...a,
                    type: 'Official Alert',
                    severity: 'high', // Defaulting to high for official alerts
                    icon: AlertTriangle,
                    bgColor: 'bg-red-50',
                    textColor: 'text-red-700'
                }));

                publicAlerts.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

                const limitedPublicAlerts = publicAlerts.slice(0, 3);
                setAlerts(limitedPublicAlerts);

                if (publicAlerts.length > 0) {
                    const newest = publicAlerts[0];
                    // Check localStorage directly for latest seen state
                    const currentlySeen = JSON.parse(localStorage.getItem('publicSeenAlertIds') || '[]');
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

    const handleReportSymptoms = () => {
        navigate('/report-symptoms');
    };

    const handleViewHealthTips = () => {
        navigate('/health-tips');
    };

    const getTamilName = (name) => {
        if (!name) return 'பயனர்'; // Default to 'User' in Tamil
        const lowerName = name.toLowerCase();
        const dictionary = {
            'user': 'பயனர்',
            'alagu': 'அழகு',
            'admin': 'நிர்வாகி',
            'guest': 'விருந்தினர்',
            'kumar': 'குமார்',
            'ravi': 'ரவி',
            'anand': 'ஆனந்த்',
            'priya': 'பிரியா',
            'suresh': 'சுரேஷ்',
            'ramesh': 'ரமேஷ்',
            'sethupathi': 'சேதுபதி'
        };

        if (dictionary[lowerName]) return dictionary[lowerName];

        // Fallback to English name to avoid irrelevant Tamil letters
        return name;
    };

    return (
        <div className="min-h-screen bg-gray-50 font-sans">
            {/* --- TOP SECTION: Government of India Header Style --- */}

            <img src={allpagetop} alt="Government of India Header" className="w-full object-cover" />

            {/* Pink Navigation Strip - REMOVED -> Now Blue */}
            <div className="h-12 bg-[#1a73e8] w-full shadow-md flex items-center px-8 justify-end">
                {/* Nav items could go here */}
                <div className="flex space-x-6 text-white text-sm font-semibold">
                    <span className="cursor-pointer hover:text-gray-200">{t('Home')}</span>
                    <span className="cursor-pointer hover:text-gray-200">{t('About')}</span>
                    <span className="cursor-pointer hover:text-gray-200">{t('Dashboard')}</span>
                    <span className="cursor-pointer hover:text-gray-200">{t('Contact')}</span>
                </div>
            </div>


            {/* --- UI SECTION: Resemble Aadhaar Oracle Dashboard --- */}

            {/* Second Header Line (App specific) - Merged to Blue */}
            <div className="bg-[#1a73e8] pt-2 pb-4 px-6 flex items-center justify-between">
                <div className="flex items-center space-x-4">
                    <LayoutGrid className="w-5 h-5 text-blue-100" />
                    <span className="text-3xl font-bold text-white tracking-tight">HEALTH ORACLE</span>
                    <nav className="hidden md:flex ml-8 space-x-6 text-sm font-medium text-blue-100">
                        {/*<span className="text-white border-b-2 border-white pb-3 -mb-3.5">Dashboard</span>
                        <span className="hover:text-white cursor-pointer transition-colors">District Explorer</span>
                           <span className="hover:text-white cursor-pointer transition-colors">Simulation</span>
                          <span className="hover:text-white cursor-pointer transition-colors">Methodology</span>*/}
                    </nav>
                </div>
                <div className="flex items-center space-x-4">
                    <div className="relative">
                        <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-blue-200" />
                        <input
                            type="text"
                            placeholder={t('Search districts')}
                            className="pl-9 pr-4 py-1.5 bg-blue-800/30 border border-blue-400/30 text-white placeholder-blue-200 rounded-md text-sm w-48 focus:ring-2 focus:ring-white/50 outline-none"
                        />
                    </div>
                    {/* Language Switcher */}
                    <div className="flex items-center space-x-2">
                        <select
                            onChange={(e) => changeLanguage(e.target.value)}
                            className="bg-blue-800/30 border border-blue-400/30 text-white rounded-md text-sm py-1 px-2 focus:ring-2 focus:ring-white/50 outline-none"
                            defaultValue="ta"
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

            {/* Welcome Banner - Health Status Removed */}
            <div className="relative bg-[#1a73e8] overflow-hidden pt-0 pb-2 px-8">
                <div className="relative z-10 flex items-center justify-between">
                    <div>
                        <h2 className="text-3xl font-bold text-white mb-2">
                            {t('Welcome')}, {user?.name || 'User'}!
                        </h2>
                        <p className="text-blue-100 max-w-xl">
                            {t('Dashboard Welcome Subtitle', { defaultValue: "Public Health Monitoring and Early Warning System." })}
                        </p>
                    </div>
                </div>
            </div>

            {/* --- ALERT MODAL --- */}
            {showModal && latestAlert && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-60 backdrop-blur-sm p-4">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden transform transition-all scale-100 animate-fade-in-up">
                        <div className="bg-red-600 p-4 flex items-center justify-between">
                            <div className="flex items-center space-x-2 text-white">
                                <AlertTriangle className="w-6 h-6" />
                                <h3 className="font-semibold">{t('Critical Health Alert')}</h3>
                            </div>
                            <button
                                onClick={acknowledgeAlert}
                                className="text-white hover:bg-red-700 rounded-full p-1 transition-colors"
                            >
                                <X className="w-6 h-6" />
                            </button>
                        </div>
                        <div className="p-6">
                            <h4 className="text-xl font-bold text-gray-900 mb-2">{latestAlert.message}</h4>
                            <p className="text-sm text-gray-500 mb-4">{new Date(latestAlert.timestamp).toLocaleString()}</p>
                            <div className="bg-red-50 border border-red-100 rounded-lg p-4 text-red-800 text-sm">
                                {t('Please take immediate note of this alert.')}
                            </div>
                            <div className="mt-6 flex justify-end">
                                <button
                                    onClick={acknowledgeAlert}
                                    className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-lg shadow transition-colors"
                                >
                                    {t('Acknowledge & Close')}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Main Dashboard Layout */}
            <div className="flex flex-col lg:flex-row h-[calc(100vh-180px)] overflow-hidden">

                {/* SIDEBAR: Scenario Builder Style */}
                <div className="w-full lg:w-80 bg-white border-r border-gray-200 p-6 overflow-y-auto shrink-0">
                    <div className="mb-6">
                        <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">{t('Scenario Builder')}</h3>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-gray-500 mb-1">{t('Target State')}</label>
                                <select className="w-full bg-gray-50 border border-gray-200 rounded-md py-2 px-3 text-sm font-medium focus:ring-2 focus:ring-blue-500 outline-none">
                                    <option>Tamil Nadu</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-gray-500 mb-1">{t('District Node')}</label>
                                <select className="w-full bg-gray-50 border border-gray-200 rounded-md py-2 px-3 text-sm font-medium focus:ring-2 focus:ring-blue-500 outline-none">
                                    <option>Coimbatore</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    <div className="mb-8">
                        {/* Actions */}
                        <div className="space-y-3">
                            <button
                                onClick={handleReportSymptoms}
                                className="w-full py-3 bg-[#0d2a4a] hover:bg-blue-900 text-white rounded-md font-bold text-sm shadow-md transition-colors flex items-center justify-center space-x-2"
                            >
                                <FileText className="w-4 h-4" />
                                <span>{t('Report Symptoms')}</span>
                            </button>
                            <button
                                onClick={handleViewHealthTips}
                                className="w-full py-3 bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 rounded-md font-bold text-sm transition-colors flex items-center justify-center space-x-2"
                            >
                                <Heart className="w-4 h-4" />
                                <span>{t('Health Tips')}</span>
                            </button>
                        </div>
                    </div>
                </div>

                {/* MAIN CONTENT AREA */}
                <div className="flex-1 bg-gray-50 p-8 overflow-y-auto">

                    {/* Breadcrumb & Title */}
                    <div className="mb-6">
                        <div className="flex items-center space-x-2 text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">
                            <span>{t('Policy Intelligence')}</span>
                            <ChevronRight className="w-3 h-3" />
                            <span>{t('Health Overview')}</span>
                        </div>
                        <h1 className="text-2xl font-bold text-gray-900">
                            {t('District Model')}
                        </h1>
                        <p className="text-sm text-gray-500 mt-1">
                            {t('Subtitle')}
                        </p>
                    </div>

                    {/* Insight Box */}
                    <div className="bg-[#eef6ff] border border-blue-100 rounded-lg p-6 mb-8 relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-1 h-full bg-blue-500"></div>
                        <div className="flex items-start space-x-3">
                            <div className="mt-1">
                                <RefreshCw className="w-5 h-5 text-blue-600" />
                            </div>
                            <div>
                                <h4 className="text-sm font-bold text-blue-800 mb-1 uppercase tracking-wide">{t('Simulation Insight')}</h4>
                                <p className="text-sm text-blue-900 leading-relaxed">
                                    {t('Insight Text')}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Dashboard Cards Grid (Current vs Simulated/Others) */}
                    <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

                        {/* Left Card: Current Status (My Reports) */}
                        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 min-h-[300px]">
                            <div className="flex items-center justify-between mb-6">
                                <div>
                                    <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">{t('Current Status')}</h3>
                                </div>
                                <span className="text-[10px] bg-gray-100 text-gray-500 py-1 px-2 rounded">{t('Latest Data')}</span>
                            </div>

                            <div className="space-y-6">
                                <div>
                                    <div className="flex justify-between items-center mb-2">
                                        <span className="text-sm text-gray-500 font-medium">{t('Your Reports')}</span>
                                        <span className="text-xl font-bold text-gray-900">{reports.length}</span>
                                    </div>
                                    {/* Mini list of reports */}
                                    <div className="space-y-3 mt-4">
                                        {reports.map((report) => (
                                            <div key={report.id} className="flex items-center justify-between p-3 bg-gray-50 rounded border border-gray-100">
                                                <div className="flex items-center space-x-3">
                                                    <report.icon className="w-4 h-4 text-blue-600" />
                                                    <span className="text-sm font-medium text-gray-700">{report.type}</span>
                                                </div>
                                                <span className={`text-xs font-bold ${report.statusColor}`}>{report.status}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div className="pt-4 border-t border-gray-100">
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm text-gray-500 font-medium">{t('System Load')}</span>
                                        <span className="text-sm font-bold text-red-500">{t('High')}</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Right Card: Alerts / Outcome */}
                        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 relative overflow-hidden min-h-[300px]">
                            <div className="flex items-center justify-between mb-6">
                                <div>
                                    <h3 className="text-xs font-bold text-blue-600 uppercase tracking-wider">{t('Community Alerts')}</h3>
                                </div>
                                <span className="text-[10px] bg-blue-600 text-white py-1 px-2 rounded">{t('Live Updates')}</span>
                            </div>

                            <div className="space-y-4">
                                {alerts.map((alert) => (
                                    <div
                                        key={alert.id}
                                        className={`${alert.bgColor} rounded-lg p-4 border-l-4 ${alert.severity === 'high' ? 'border-red-500' : 'border-orange-500'
                                            }`}
                                    >
                                        <div className="flex items-start space-x-3">
                                            <alert.icon className="w-5 h-5 mt-1 opacity-70" />
                                            <div className="flex-1">
                                                <p className={`text-sm font-semibold ${alert.textColor}`}>
                                                    {alert.type}
                                                </p>
                                                <p className="text-xs text-gray-600 mt-0.5">
                                                    {alert.message}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* Decorative graph lines background */}
                            <div className="absolute bottom-0 left-0 right-0 h-12 opacity-5 pointer-events-none">
                                <svg viewBox="0 0 100 20" className="w-full h-full text-blue-600 fill-current">
                                    <path d="M0,20 L0,10 C10,10 10,15 20,15 C30,15 30,5 40,5 C50,5 50,12 60,12 C70,12 70,8 80,8 C90,8 90,14 100,14 L100,20 Z" />
                                </svg>
                            </div>
                        </div>

                    </div>

                </div>
            </div>
        </div>
    );
};

export default PublicUserDashboard;
