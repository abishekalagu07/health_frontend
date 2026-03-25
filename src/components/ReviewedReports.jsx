import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    LayoutGrid, Search, Bell, Settings, User, CheckCircle, AlertTriangle, ArrowLeft, FileText
} from 'lucide-react';
import { useAuth } from '../auth/AuthContext';
import allpagetop from '../assets/allpagetop.png';
import { useTranslation } from 'react-i18next';

const ReviewedReports = () => {
    const navigate = useNavigate();
    const { user, logout } = useAuth();
    const [showProfileMenu, setShowProfileMenu] = React.useState(false);
    const { t, i18n } = useTranslation();
    const [reports, setReports] = useState([]);

    const changeLanguage = (lng) => {
        i18n.changeLanguage(lng);
    };

    useEffect(() => {
        fetchReports();
    }, []);

    const fetchReports = async () => {
        try {
            // Fetch both Verified and Rejected reports
            const response = await fetch('http://localhost:5000/api/reports?status=Verified,Rejected');
            if (response.ok) {
                const data = await response.json();
                setReports(data);
            }
        } catch (error) {
            console.error('Error fetching reviewed reports:', error);
        }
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
                        <span onClick={() => navigate('/worker-dashboard')} className="cursor-pointer hover:text-white transition-colors">Dashboard</span>
                        <span className="text-white border-b-2 border-white pb-1">Reviewed Reports</span>
                    </nav>
                </div>
                <div className="flex items-center space-x-4">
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
            <div className="bg-white border-b border-gray-200 py-4 px-8">
                <div className="max-w-7xl mx-auto flex items-center justify-between">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-800">
                            Reviewed Reports Archive
                        </h2>
                        <p className="text-gray-500 text-sm mt-1">
                            History of verified and rejected symptom reports.
                        </p>
                    </div>
                    <button
                        onClick={() => navigate('/worker-dashboard')}
                        className="flex items-center space-x-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors text-sm font-bold"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        <span>Back to Dashboard</span>
                    </button>
                </div>
            </div>

            {/* --- CONTENT --- */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="bg-white rounded-xl shadow-sm border border-gray-200">
                    <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                        <h3 className="text-lg font-bold text-gray-800">Processed Reports</h3>
                        <div className="bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-xs font-bold">
                            Total: {reports.length}
                        </div>
                    </div>
                    <div className="divide-y divide-gray-100">
                        {reports.length === 0 ? (
                            <div className="p-12 text-center text-gray-500">
                                <div className="bg-gray-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <CheckCircle className="w-8 h-8 text-gray-300" />
                                </div>
                                <p className="font-medium">No reviewed reports found.</p>
                                <p className="text-sm mt-1">Once you verify or reject reports, they will appear here.</p>
                            </div>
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
                                                <p className="text-xs text-gray-500">Reported: {new Date(report.timestamp).toLocaleDateString()} at {new Date(report.timestamp).toLocaleTimeString()}</p>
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
                                        <p className="text-xs text-gray-600 mb-1">
                                            <span className="font-semibold">Temperature:</span> {report.temperature}°{report.temperatureUnit} | <span className="font-semibold">Start:</span> {report.startDate}
                                        </p>

                                        {/* Display Uploaded Files */}
                                        {report.files && report.files !== '[]' && (
                                            <div className="mb-2 mt-1">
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
                                        {report.contactWithInfected && (
                                            <p className="text-xs text-gray-600">
                                                <span className="font-semibold">Contact with infected:</span> {report.contactWithInfected}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </div >
    );
};

export default ReviewedReports;
