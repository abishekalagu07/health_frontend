import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

i18n
    .use(initReactI18next)
    .init({
        resources: {
            en: {
                translation: {
                    "Government of India": "GOVERNMENT OF INDIA",
                    "Skip to main content": "SKIP TO MAIN CONTENT",
                    "Language": "Language",
                    "Ministry": "MINISTRY OF HEALTH & FAMILY WELFARE",
                    "Department": "DEPARTMENT OF HEALTH & FAMILY WELFARE",
                    "Home": "HOME",
                    "About": "ABOUT",
                    "Dashboard": "DASHBOARD",
                    "Contact": "CONTACT",
                    "Health Oracle": "HEALTH ORACLE",
                    "Search districts": "Search districts...",
                    "Scenario Builder": "SCENARIO BUILDER",
                    "Target State": "TARGET STATE",
                    "District Node": "DISTRICT NODE",
                    "Variable Controls": "Variable Controls",
                    "Report Frequency": "REPORT FREQUENCY",
                    "System Efficiency": "SYSTEM EFFICIENCY",
                    "Report Symptoms": "REPORT SYMPTOMS",
                    "Health Tips": "HEALTH TIPS",
                    "Policy Intelligence": "POLICY INTELLIGENCE",
                    "Health Overview": "HEALTH OVERVIEW",
                    "District Model": "Coimbatore: District Health Monitoring Model",
                    "Subtitle": "Real-time impact projection based on community health reports",
                    "Simulation Insight": "Simulation Insight",
                    "Insight Text": "High volume of Dengue Alerts (Status: High) indicates immediate need for fumigation in Sector A. Redirecting 20% of resources could improve containment efficiency metrics without increasing the current budget ceiling.",
                    "Current Status": "CURRENT STATUS (BASELINE)",
                    "Latest Data": "Latest Aggregated Data",
                    "Your Reports": "Your Reports",
                    "System Load": "System Load",
                    "High": "High",
                    "Community Alerts": "COMMUNITY ALERTS",
                    "Live Updates": "Live Updates",
                    "Welcome": "Welcome",
                    "Dashboard Welcome Subtitle": "Public Health Monitoring and Early Warning System."
                }
            },
            ta: {
                translation: {
                    "Government of India": "இந்திய அரசு",
                    "Skip to main content": "முக்கிய உள்ளடக்கத்திற்குச் செல்லவும்",
                    "Language": "மொழி",
                    "Ministry": "சுகாதாரம் மற்றும் குடும்ப நல அமைச்சகம்",
                    "Department": "சுகாதாரம் மற்றும் குடும்ப நலத் துறை",
                    "Home": "முகப்பு",
                    "About": "பற்றி",
                    "Dashboard": "டாஷ்போர்டு",
                    "Contact": "தொடர்பு",
                    "Health Oracle": "சுகாதார ஆரக்கிள்",
                    "Search districts": "மாவட்டங்களைத் தேடுங்கள்...",
                    "Scenario Builder": "சினாரியோ பில்டர்",
                    "Target State": "இலக்கு மாநிலம்",
                    "District Node": "மாவட்ட கணு",
                    "Variable Controls": "மாறி கட்டுப்பாடுகள்",
                    "Report Frequency": "அறிக்கை அதிர்வெண்",
                    "System Efficiency": "அமைப்பு செயல்திறன்",
                    "Report Symptoms": "அறிகுறிகளைப் புகாரளிக்கவும்",
                    "Health Tips": "சுகாதார குறிப்புகள்",
                    "Policy Intelligence": "கொள்கை நுண்ணறிவு",
                    "Health Overview": "சுகாதார கண்ணோட்டம்",
                    "District Model": "கோவை: மாவட்ட சுகாதார கண்காணிப்பு மாதிரி",
                    "Subtitle": "சமூக சுகாதார அறிக்கைகளின் அடிப்படையில் நிகழ்நேர தாக்கத் திட்டம்",
                    "Simulation Insight": "உருவகப்படுத்துதல் நுண்ணறிவு",
                    "Insight Text": "டெங்கு எச்சரிக்கைகளின் அதிக அளவு (நிலை: உயர்) செக்டர் A இல் உடனடியாக புகைபிடித்தல் தேவை என்பதைக் குறிக்கிறது. வளங்களில் 20% ஐத் திருப்பிவிடுவது தற்போதைய பட்ஜெட் வரம்பை அதிகரிக்காமல் கட்டுப்பாட்டுத் திறனை மேம்படுத்தக்கூடும்.",
                    "Current Status": "தற்போதைய நிலை (அடிப்படை)",
                    "Latest Data": "சமீபத்திய திரட்டப்பட்ட தரவு",
                    "Your Reports": "உங்கள் அறிக்கைகள்",
                    "System Load": "அமைப்பு சுமை",
                    "High": "அதிகம்",
                    "Community Alerts": "சமூக எச்சரிக்கைகள்",
                    "Live Updates": "நிகழ்நேர புதுப்பிப்புகள்",
                    "Welcome": "வணக்கம்",
                    "Dashboard Welcome Subtitle": "பொது சுகாதார கண்காணிப்பு மற்றும் முன்கூட்டிய எச்சரிக்கை அமைப்பு."
                }
            }
        },
        lng: "ta", // Set default language to Tamil
        fallbackLng: "en",
        interpolation: {
            escapeValue: false
        }
    });

export default i18n;
