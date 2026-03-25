const fs = require('fs');
const path = require('path');

const files = [
    'c:\\vsdemofile\\health\\frontend\\src\\components\\PublicUserDashboard.jsx',
    'c:\\vsdemofile\\health\\frontend\\src\\components\\WorkerDashboard.jsx',
    'c:\\vsdemofile\\health\\frontend\\src\\components\\OfficialDashboard.jsx',
    'c:\\vsdemofile\\health\\frontend\\src\\components\\HealthTips.jsx',
    'c:\\vsdemofile\\health\\frontend\\src\\components\\ReviewedReports.jsx',
    'c:\\vsdemofile\\health\\frontend\\src\\components\\ReportSymptoms.jsx'
];

files.forEach(file => {
    let content = fs.readFileSync(file, 'utf8');

    // 1. Update useAuth to include logout
    if (content.includes('const { user } = useAuth();')) {
        content = content.replace('const { user } = useAuth();', 'const { user, logout } = useAuth();');
    }

    // 2. Add showProfileMenu state right after useAuth
    if (!content.includes('showProfileMenu')) {
        let replacement = 'const { user, logout } = useAuth();\n    const [showProfileMenu, setShowProfileMenu] = React.useState(false);';
        content = content.replace('const { user, logout } = useAuth();', replacement);
    }

    // 3. Replace User Icon div
    // We will look for <User className="w-5 h-5" /> and its wrapper
    
    // regex pattern to find the div wrapping the User icon
    const divRegex = /<div className="w-[89] h-[89] bg-blue-800\/30 rounded-full flex items-center justify-center text-white cursor-pointer border border-blue-400\/30(?: hover:bg-blue-700\/50 transition-colors)?">\s*(?:\{\/\*.*?\*\/\}\s*)?<User className="w-5 h-5" \/>\s*<\/div>/g;

    const replacementDiv = `<div className="relative">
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
                    </div>`;

    content = content.replace(divRegex, replacementDiv);

    // 4. In OfficialDashboard, remove the explicit Logout button next to it
    const officialLogoutBtnRegex = /\{\/\* Logout Button wrapped to look nice or just nearby \*\/\}\s*<button onClick=\{\(\) => navigate\('\/login'\)\} className="ml-2 bg-red-500\/80 hover:bg-red-600 text-white px-3 py-1 rounded text-xs font-bold transition-colors">\s*Logout\s*<\/button>/g;
    content = content.replace(officialLogoutBtnRegex, '');

    fs.writeFileSync(file, content, 'utf8');
    console.log(`Updated ${path.basename(file)}`);
});
