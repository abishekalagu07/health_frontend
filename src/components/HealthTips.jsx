import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Home, Lightbulb, Droplet, Search, Bell, Settings, User, LayoutGrid, FileText } from 'lucide-react';
import { useAuth } from '../auth/AuthContext';
import allpagetop from '../assets/allpagetop.png';
import { useTranslation } from 'react-i18next';

const HealthTips = () => {
    const navigate = useNavigate();
    const { user, logout } = useAuth();
    const [showProfileMenu, setShowProfileMenu] = React.useState(false);
    const { t, i18n } = useTranslation();

    const changeLanguage = (lng) => {
        i18n.changeLanguage(lng);
    };

    const getTamilName = (name) => {
        if (!name) return 'பயனர்';
        const lowerName = name.toLowerCase();
        const dictionary = {
            'user': 'பயனர்',
        };
        return dictionary[lowerName] || name;
    };

    const waterBorneTips = [
        {
            id: 1,
            title: "Boil Your Water",
            desc: "Always boil tap water or water from unknown sources for at least 1 minute before drinking to kill harmful bacteria and viruses."
        },
        {
            id: 2,
            title: "Wash Hands Frequently",
            desc: "Wash your hands with soap and clean water for at least 20 seconds, especially before eating and after using the restroom."
        },
        {
            id: 3,
            title: "Avoid Raw Foods",
            desc: "Peel fruits yourself and avoid eating raw vegetables and salads in places where water quality is questionable."
        },
        {
            id: 4,
            title: "Use Safe Ice",
            desc: "Do not use ice in your drinks unless you are certain it was made from purified or boiled water."
        }
    ];

    return (
        <div className="min-h-screen bg-gray-50 pb-20">
            {/* Top Image */}
            <img src={allpagetop} alt="Government of India Header" className="w-full object-cover" />

            {/* Dashboard-Style Blue Header Box */}
            <div className="bg-[#1a73e8]">
                <div className="pt-2 pb-4 px-6 flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                        <LayoutGrid className="w-5 h-5 text-blue-100" />
                        <span className="text-3xl font-bold text-white tracking-tight">HEALTH ORACLE</span>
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

                {/* Welcome Banner */}
                <div className="relative overflow-hidden pt-0 pb-2 px-8">
                    <div className="relative z-10 flex items-center justify-between">
                        <div>
                            <h2 className="text-3xl font-bold text-white mb-2">
                                {t('Welcome')}, {i18n.language === 'ta' ? getTamilName(user?.name || 'User') : (user?.name || 'User')}!
                            </h2>
                            <p className="text-blue-100 max-w-xl">
                                Stay healthy and informed with our essential health tips.
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Form Card */}
                <div className="bg-white rounded-xl shadow-lg p-8">
                    {/* Header */}
                    <div className="text-center mb-8">
                        <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-4">
                            <Droplet className="w-8 h-8 text-blue-600" />
                        </div>
                        <h2 className="text-3xl font-bold text-gray-800 mb-2">Waterborne Diseases</h2>
                        <p className="text-gray-600">Essential health tips to prevent illnesses caused by contaminated water.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {waterBorneTips.map(tip => (
                            <div key={tip.id} className="bg-blue-50 bg-opacity-50 border border-blue-100 p-6 rounded-lg transition-all hover:shadow-md">
                                <div className="flex items-center space-x-3 mb-3">
                                    <Lightbulb className="w-6 h-6 text-yellow-500" />
                                    <h3 className="text-lg font-bold text-blue-900">{tip.title}</h3>
                                </div>
                                <p className="text-gray-700 leading-relaxed text-sm">
                                    {tip.desc}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </main>

            {/* Bottom Navigation */}
            <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-lg z-50">
                <div className="max-w-7xl mx-auto px-4">
                    <div className="flex justify-center space-x-8 py-3">
                        <button
                            onClick={() => navigate('/dashboard')}
                            className="flex flex-col items-center px-6 py-2 text-gray-600 hover:bg-gray-50 rounded-lg transition-colors"
                        >
                            <Home className="w-6 h-6 mb-1" />
                            <span className="text-xs font-medium">Home</span>
                        </button>
                        <button
                            onClick={() => navigate('/my-reports')}
                            className="flex flex-col items-center px-6 py-2 text-gray-600 hover:bg-gray-50 rounded-lg transition-colors"
                        >
                            <FileText className="w-6 h-6 mb-1" />
                            <span className="text-xs font-medium">My Reports</span>
                        </button>
                        <button
                            className="flex flex-col items-center px-6 py-2 text-blue-600 bg-blue-50 rounded-lg transition-colors"
                        >
                            <Lightbulb className="w-6 h-6 mb-1" />
                            <span className="text-xs font-medium">Health Tips</span>
                        </button>
                    </div>
                </div>
            </nav>
        </div>
    );
};

export default HealthTips;
