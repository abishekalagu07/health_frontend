import React from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle } from 'lucide-react';
import allpagetop from '../assets/allpagetop.png';

const SubmitSuccess = () => {
    const navigate = useNavigate();

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
            <img src={allpagetop} alt="Government of India Header" className="w-full object-cover" />
            <div className="flex-1 flex items-center justify-center p-4">
                <div className="bg-white p-8 rounded-xl shadow-lg text-center max-w-md w-full animate-fade-in-up">
                    <div className="inline-flex items-center justify-center w-20 h-20 bg-green-100 rounded-full mb-6">
                        <CheckCircle className="w-10 h-10 text-green-600" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-800 mb-2">Report Submitted Successfully</h2>
                    <p className="text-gray-600 mb-8">Thank you for reporting your symptoms. Your data helps us track community health.</p>
                    <button
                        onClick={() => navigate('/dashboard')}
                        className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg shadow transition-colors"
                    >
                        Return to Dashboard
                    </button>
                </div>
            </div>
        </div>
    );
};

export default SubmitSuccess;
