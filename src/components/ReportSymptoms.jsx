import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Home, Search, Menu, MessageSquare, Calendar, Upload, Thermometer, CheckCircle, LayoutGrid, Bell, Settings, User, MapPin } from 'lucide-react';
import { useAuth } from '../auth/AuthContext';
import allpagetop from '../assets/allpagetop.png';
import { useTranslation } from 'react-i18next';
import SubmitSuccess from './SubmitSuccess';

const ReportSymptoms = () => {
    const navigate = useNavigate();
    const { user, logout } = useAuth();
    const [showProfileMenu, setShowProfileMenu] = React.useState(false);
    const { t, i18n } = useTranslation();

    const changeLanguage = (lng) => {
        i18n.changeLanguage(lng);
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
        return name;
    };

    const [formData, setFormData] = useState({
        address: '',
        symptoms: [],
        otherSymptom: '',
        startDate: '',
        temperature: '',
        temperatureUnit: 'F',
        contactWithInfected: '',
        uploadedFiles: []
    });

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);

    const symptomsList = [
        { id: 'fever', label: 'Fever', icon: '🌡️', color: 'bg-red-50 border-red-200 text-red-700' },
        { id: 'cough', label: 'Cough', icon: '🗣️', color: 'bg-orange-50 border-orange-200 text-orange-700' },
        { id: 'soreThroat', label: 'Sore Throat', icon: '⚠️', color: 'bg-red-50 border-red-200 text-red-700' },
        { id: 'headache', label: 'Headache', icon: '🧠', color: 'bg-pink-50 border-pink-200 text-pink-700' },
        { id: 'fatigue', label: 'Fatigue', icon: '🔋', color: 'bg-yellow-50 border-yellow-200 text-yellow-700' },
        { id: 'bodyAches', label: 'Body Aches', icon: '💪', color: 'bg-red-50 border-red-200 text-red-700' },
        { id: 'shortnessOfBreath', label: 'Shortness of Breath', icon: '🫁', color: 'bg-blue-50 border-blue-200 text-blue-700' },
        { id: 'lossOfTaste', label: 'Loss of Taste or Smell', icon: '👃', color: 'bg-green-50 border-green-200 text-green-700' },
        { id: 'runnyNose', label: 'Runny Nose', icon: '💧', color: 'bg-blue-50 border-blue-200 text-blue-700' },
        { id: 'diarrhea', label: 'Diarrhea', icon: '🚽', color: 'bg-yellow-50 border-yellow-200 text-yellow-700' },
        { id: 'nausea', label: 'Nausea/ Vomiting', icon: '🤢', color: 'bg-green-50 border-green-200 text-green-700' },
        { id: 'rash', label: 'Rash', icon: '🔴', color: 'bg-red-50 border-red-200 text-red-700' }
    ];

    const toggleSymptom = (symptomId) => {
        setFormData(prev => ({
            ...prev,
            symptoms: prev.symptoms.includes(symptomId)
                ? prev.symptoms.filter(s => s !== symptomId)
                : [...prev.symptoms, symptomId]
        }));
    };

    const handleFileUpload = (e) => {
        const files = Array.from(e.target.files);
        setFormData(prev => ({
            ...prev,
            uploadedFiles: [...prev.uploadedFiles, ...files]
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);

        try {
            // Create form data for file upload
            const submitData = new FormData();
            submitData.append('userId', user?.id || 'guest');
            submitData.append('userName', user?.name || 'Anonymous User');
            submitData.append('address', formData.address);
            submitData.append('symptoms', JSON.stringify(formData.symptoms));
            submitData.append('otherSymptom', formData.otherSymptom);
            submitData.append('startDate', formData.startDate);
            submitData.append('temperature', formData.temperature);
            submitData.append('temperatureUnit', formData.temperatureUnit);
            submitData.append('contactWithInfected', formData.contactWithInfected);

            formData.uploadedFiles.forEach((file) => {
                submitData.append('files', file);
            });

            // Send request to backend
            const response = await fetch('http://localhost:5000/api/submit-report', {
                method: 'POST',
                body: submitData,
            });

            if (!response.ok) {
                throw new Error('Failed to submit report');
            }

            // Success
            setIsSuccess(true);
        } catch (error) {
            console.error('Error submitting symptoms:', error);
            alert('An error occurred. Please ensure the backend server is running.');
        } finally {
            setIsSubmitting(false);
        }
    };

    if (isSuccess) {
        return <SubmitSuccess />;
    }

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Top Image */}
            <img src={allpagetop} alt="Government of India Header" className="w-full object-cover" />

            {/* Dashboard-Style Blue Header Box */}
            <div className="bg-[#1a73e8]">
                {/* Header Line */}
                <div className="pt-2 pb-4 px-6 flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                        <LayoutGrid className="w-5 h-5 text-blue-100" />
                        <span className="text-3xl font-bold text-white tracking-tight">HEALTH ORACLE</span>
                        <nav className="hidden md:flex ml-8 space-x-6 text-sm font-medium text-blue-100">
                            <span onClick={() => navigate('/dashboard')} className="hover:text-white cursor-pointer transition-colors">Dashboard</span>
                            <span className="text-white border-b-2 border-white pb-3 -mb-3.5">Report Symptoms</span>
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
                                {t('Dashboard Welcome Subtitle', { defaultValue: "Public Health Monitoring and Early Warning System." })}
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
                        <div className="inline-flex items-center justify-center w-16 h-16 bg-red-100 rounded-full mb-4">
                            <Thermometer className="w-8 h-8 text-red-600" />
                        </div>
                        <h2 className="text-3xl font-bold text-gray-800 mb-2">Report Symptoms</h2>
                        <p className="text-gray-600">Please describe your symptoms by filling out the form below:</p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-8">
                        {/* Address */}
                        <div>
                            <label className="flex items-center text-lg font-semibold text-gray-800 mb-4">
                                <span className="w-3 h-3 bg-gray-400 rounded-full mr-3"></span>
                                Current Address <span className="text-red-500 ml-1">*</span>
                            </label>
                            <div className="relative">
                                <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                                <input
                                    type="text"
                                    required
                                    placeholder="Enter your current address"
                                    value={formData.address}
                                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                                    className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all"
                                />
                            </div>
                        </div>

                        {/* Symptoms Selection */}
                        <div>
                            <label className="flex items-center text-lg font-semibold text-gray-800 mb-4">
                                <span className="w-3 h-3 bg-gray-400 rounded-full mr-3"></span>
                                What symptoms are you experiencing?
                            </label>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                                {symptomsList.map((symptom) => (
                                    <button
                                        key={symptom.id}
                                        type="button"
                                        onClick={() => toggleSymptom(symptom.id)}
                                        className={`flex items-center space-x-3 p-3 rounded-lg border-2 transition-all ${formData.symptoms.includes(symptom.id)
                                            ? symptom.color + ' border-current shadow-md'
                                            : 'bg-white border-gray-200 hover:border-gray-300'
                                            }`}
                                    >
                                        <span className="text-2xl">{symptom.icon}</span>
                                        <span className="text-sm font-medium">{symptom.label}</span>
                                    </button>
                                ))}
                            </div>

                            {/* Other Symptom */}
                            <div className="mt-3">
                                <input
                                    type="text"
                                    placeholder="Other:"
                                    value={formData.otherSymptom}
                                    onChange={(e) => setFormData({ ...formData, otherSymptom: e.target.value })}
                                    className="w-full sm:w-64 px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all"
                                />
                            </div>
                        </div>

                        {/* Start Date */}
                        <div>
                            <label className="flex items-center text-lg font-semibold text-gray-800 mb-4">
                                <span className="w-3 h-3 bg-gray-400 rounded-full mr-3"></span>
                                When did the symptoms start? <span className="text-red-500 ml-1">*</span>
                            </label>
                            <div className="relative max-w-xs">
                                <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                                <input
                                    type="date"
                                    required
                                    value={formData.startDate}
                                    onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                                    className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all"
                                />
                            </div>
                        </div>

                        {/* Temperature */}
                        <div>
                            <label className="flex items-center text-lg font-semibold text-gray-800 mb-4">
                                <span className="w-3 h-3 bg-gray-400 rounded-full mr-3"></span>
                                What is your current temperature?
                            </label>
                            <div className="flex items-center space-x-3 max-w-xs">
                                <div className="relative flex-1">
                                    <Thermometer className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-red-500" />
                                    <input
                                        type="number"
                                        step="0.1"
                                        placeholder="101.2"
                                        value={formData.temperature}
                                        onChange={(e) => setFormData({ ...formData, temperature: e.target.value })}
                                        className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all"
                                    />
                                </div>
                                <div className="flex bg-gray-100 rounded-lg p-1">
                                    <button
                                        type="button"
                                        onClick={() => setFormData({ ...formData, temperatureUnit: 'F' })}
                                        className={`px-4 py-2 rounded-md font-medium transition-all ${formData.temperatureUnit === 'F'
                                            ? 'bg-white text-blue-600 shadow-sm'
                                            : 'text-gray-600'
                                            }`}
                                    >
                                        °F
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setFormData({ ...formData, temperatureUnit: 'C' })}
                                        className={`px-4 py-2 rounded-md font-medium transition-all ${formData.temperatureUnit === 'C'
                                            ? 'bg-white text-blue-600 shadow-sm'
                                            : 'text-gray-600'
                                            }`}
                                    >
                                        °C
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Contact with Infected */}
                        <div>
                            <label className="flex items-center text-lg font-semibold text-gray-800 mb-4">
                                <span className="w-3 h-3 bg-gray-400 rounded-full mr-3"></span>
                                Have you been in contact with any confirmed cases of infectious disease?
                            </label>
                            <select
                                value={formData.contactWithInfected}
                                onChange={(e) => setFormData({ ...formData, contactWithInfected: e.target.value })}
                                className="w-full max-w-xs px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all appearance-none bg-white cursor-pointer"
                            >
                                <option value="">Please select</option>
                                <option value="yes">Yes</option>
                                <option value="no">No</option>
                                <option value="unsure">Not sure</option>
                            </select>
                        </div>

                        {/* File Upload */}
                        <div>
                            <label className="flex items-center text-lg font-semibold text-gray-800 mb-4">
                                <span className="w-3 h-3 bg-blue-400 rounded-full mr-3"></span>
                                Upload any relevant photos or documents (e.g., test results, prescriptions):
                            </label>
                            <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-400 transition-colors">
                                <input
                                    type="file"
                                    multiple
                                    onChange={handleFileUpload}
                                    className="hidden"
                                    id="file-upload"
                                    accept="image/*,.pdf,.doc,.docx"
                                />
                                <label htmlFor="file-upload" className="cursor-pointer">
                                    <Upload className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                                    <p className="text-blue-600 font-medium mb-1">Upload File</p>
                                    <p className="text-gray-500 text-sm">Or drag and drop here</p>
                                </label>
                                {formData.uploadedFiles.length > 0 && (
                                    <div className="mt-4 text-left">
                                        <p className="text-sm font-medium text-gray-700 mb-2">Uploaded files:</p>
                                        <ul className="space-y-1">
                                            {formData.uploadedFiles.map((file, index) => (
                                                <li key={index} className="text-sm text-gray-600">
                                                    📄 {file.name}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Submit Button */}
                        <div className="flex justify-center pt-4">
                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="px-12 py-4 bg-blue-600 hover:bg-blue-700 text-white font-bold text-lg rounded-lg shadow-lg transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                            >
                                {isSubmitting ? 'Submitting...' : 'Submit'}
                            </button>
                        </div>
                    </form>
                </div>
            </main>

            {/* Bottom Navigation */}
            <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-lg">
                <div className="max-w-7xl mx-auto px-4">
                    <div className="flex justify-center space-x-8 py-3">
                        <button
                            onClick={() => navigate('/dashboard')}
                            className="flex flex-col items-center px-6 py-2 text-blue-600 bg-blue-50 rounded-lg"
                        >
                            <Home className="w-6 h-6 mb-1" />
                            <span className="text-xs font-medium">Home</span>
                        </button>
                        <button
                            onClick={() => navigate('/my-reports')}
                            className="flex flex-col items-center px-6 py-2 text-gray-600 hover:bg-gray-50 rounded-lg transition-colors"
                        >
                            <svg className="w-6 h-6 mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                            <span className="text-xs font-medium">My Reports</span>
                        </button>
                        <button
                            onClick={() => navigate('/health-tips')}
                            className="flex flex-col items-center px-6 py-2 text-gray-600 hover:bg-gray-50 rounded-lg transition-colors"
                        >
                            <svg className="w-6 h-6 mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                            </svg>
                            <span className="text-xs font-medium">Health Tips</span>
                        </button>
                    </div>
                </div>
            </nav>
        </div>
    );
};

export default ReportSymptoms;
