import { Link } from 'react-router-dom';
import { getStoredUser } from '../api/auth';
import { useLanguage } from '../context/LanguageContext';

/*
  Images: each one sits on top of a sky-blue gradient, so if a photo URL ever
  fails to load the section still looks intentional. Swap the URLs for your own
  photos (or files in /public) at any time.
*/
const IMG = {
    hero: '/images/hero.png',
    heroSmall: '/images/hero-small.png',
    schemes: '/images/schemes.png',
    projects: '/images/projects.png',
    feedback: '/images/feedback.png',
};

const COPY = {
    en: {
        chooseLanguage: 'Choose language:',
        pill: 'Municipal welfare & infrastructure portal',
        h1: 'See what your city is building, and what it owes you.',
        lead: 'NagarDrishti helps citizens find welfare schemes they qualify for, follow local infrastructure projects and their budgets, and tell the municipality what is actually happening on the ground.',
        exploreSchemes: 'Explore schemes',
        trackProjects: 'Track projects',
        submitFeedback: 'Submit feedback',
        createAccount: 'Create citizen account',
        loginContinue: 'Login to continue',
        guestNotice: 'Register and log in with your citizen profile to access welfare schemes, municipal projects and citizen feedback.',
        sampleProgressTitle: 'Ward project progress (sample)',
        sampleProgressVal: '72%',
        sampleProgressSub: 'Road resurfacing, Zone 4',
        eligTitle: 'Eligibility check',
        eligVal: 'Eligible',
        eligSub: 'Matched on age, income and BPL status',
        stripSchemesTitle: 'Welfare schemes',
        stripSchemesLoggedIn: 'Browse and search public schemes',
        stripSchemesLoggedOut: 'Login to view schemes',
        stripProjectsTitle: 'Municipal projects',
        stripProjectsLoggedIn: 'Follow works and budgets by area',
        stripProjectsLoggedOut: 'Login to view projects',
        stripFeedbackTitle: 'Citizen feedback',
        stripFeedbackLoggedIn: 'Report issues and upvote concerns',
        stripFeedbackLoggedOut: 'Login to submit feedback',
        howTitle: 'From sign-up to action in four steps',
        howSub: 'Your profile powers everything. Add it once and the portal does the matching for you.',
        step1Title: 'Register',
        step1Desc: 'Add your age, annual income, BPL status, pincode and ward so results fit your household and your area.',
        step2Title: 'Find your schemes',
        step2Desc: 'Search the directory, or switch to the schemes you are eligible for.',
        step3Title: 'Follow local works',
        step3Desc: 'See ongoing, completed and delayed projects in your pincode or ward, with allocated budgets.',
        step4Title: 'Speak up',
        step4Desc: 'Report whether a benefit reached you, raise an issue, and upvote what others have reported.',
        feat1Title: 'Welfare schemes, matched to you',
        feat1Desc: 'Stop guessing which schemes apply. Search by name or benefit, or let the portal filter the list using the details on your profile.',
        feat1Checks: [
            'Search the full directory by scheme name or benefit',
            'One tap to see only the schemes you are eligible for',
            'Clear income limits, age ranges and BPL requirements on every card',
        ],
        goSchemes: 'Go to schemes',
        loginSchemes: 'Login to view schemes',
        feat2FloatTitle: 'Project status',
        feat2FloatVal: 'In progress',
        feat2FloatSub: 'Budget shown as allocated in ₹',
        feat2Title: 'Know where public money is going',
        feat2Desc: 'Every road, drain and public building has a status and a budget. Filter by pincode or zone, or jump straight to projects in your own area.',
        feat2Checks: [
            'Totals for in-progress, completed and delayed works',
            'Allocated budget for each project and for the whole locality',
            'Keyword search across name, description, status, zone and pincode',
        ],
        goProjects: 'Go to projects',
        loginProjects: 'Login to view projects',
        feat3Title: 'Your experience becomes public record',
        feat3Desc: 'Tell the municipality whether a scheme reached you or a project delivered what it promised. Other citizens can see it and back it with an upvote.',
        feat3Checks: [
            'Share feedback on a scheme, a project or a complaint',
            'See how many people received a benefit and the amount reported',
            'Upvote reports so the most common problems rise to the top',
        ],
        goFeedback: 'Go to feedback',
        loginFeedback: 'Login to submit feedback',
        eligSecTitle: 'Eligibility is checked on three things',
        eligSecDesc: "Your age, your annual income and your BPL status are compared with each scheme's rules, so you only see what you can actually apply for.",
        critAgeTitle: 'Age',
        critAgeDesc: 'Minimum and maximum age set by each scheme',
        critIncomeTitle: 'Annual income',
        critIncomeDesc: "Compared against the scheme's income ceiling",
        critBplTitle: 'BPL status',
        critBplDesc: 'Required by some schemes, ignored by others',
        statusSecTitle: 'Every project has a clear status',
        statusSecSub: 'Works are grouped so you can tell at a glance what is moving, what is done and what is stuck.',
        stProgressTitle: 'In progress',
        stProgressDesc: "Work is underway. Check the allocated budget and your ward's share.",
        stCompletedTitle: 'Completed',
        stCompletedDesc: 'Finished works in your area. Leave feedback on how they turned out.',
        stDelayedTitle: 'Delayed',
        stDelayedDesc: 'Behind schedule. Raise it through feedback so others can upvote.',
        finalWelcomeBack: (name) => `Welcome back, ${name}`,
        finalStartWard: 'Start with your ward',
        finalLoggedInDesc: 'Pick up where you left off: check your eligible schemes or see what is being built near you.',
        finalLoggedOutDesc: 'Create a free citizen account and see the schemes and projects that matter to your household.',
        registerAccount: 'Register citizen account',
        loginBtn: 'Login',
    },
    kn: {
        chooseLanguage: 'ಭಾಷೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ:',
        pill: 'ನಗರ ಕಲ್ಯಾಣ ಮತ್ತು ಮೂಲಸೌಕರ್ಯ ಪೋರ್ಟಲ್',
        h1: 'ನಿಮ್ಮ ನಗರದಲ್ಲಿ ಏನು ನಿರ್ಮಾಣವಾಗುತ್ತಿದೆ ಮತ್ತು ನಿಮಗೇನು ಸಲ್ಲಬೇಕು ಎಂಬುದನ್ನು ತಿಳಿಯಿರಿ.',
        lead: 'ನಗರದೃಷ್ಟಿ ನಾಗರಿಕರಿಗೆ ತಾವು ಅರ್ಹರಾದ ಕಲ್ಯಾಣ ಯೋಜನೆಗಳನ್ನು ಹುಡುಕಲು, ಸ್ಥಳೀಯ ಮೂಲಸೌಕರ್ಯ ಕಾಮಗಾರಿಗಳು ಮತ್ತು ಅವುಗಳ ಬಜೆಟ್ ಗಮನಿಸಲು ಹಾಗೂ ವಾಸ್ತವ ಸ್ಥಿತಿಯನ್ನು ಮಹಾನಗರ ಪಾಲಿಕೆಗೆ ತಿಳಿಸಲು ಸಹಾಯ ಮಾಡುತ್ತದೆ.',
        exploreSchemes: 'ಯೋಜನೆಗಳನ್ನು ನೋಡಿ',
        trackProjects: 'ಕಾಮಗಾರಿಗಳನ್ನು ಗಮನಿಸಿ',
        submitFeedback: 'ಪ್ರತಿಕ್ರಿಯೆ ನೀಡಿ',
        createAccount: 'ನಾಗರಿಕ ಖಾತೆ ತೆರೆಯಿರಿ',
        loginContinue: 'ಮುಂದುವರಿಯಲು ಲಾಗಿನ್ ಮಾಡಿ',
        guestNotice: 'ಕಲ್ಯಾಣ ಯೋಜನೆಗಳು, ನಗರ ಕಾಮಗಾರಿಗಳು ಮತ್ತು ನಾಗರಿಕ ಪ್ರತಿಕ್ರಿಯೆಯನ್ನು ಬಳಸಲು ನಿಮ್ಮ ನಾಗರಿಕ ಪ್ರೊಫೈಲ್ ಮೂಲಕ ನೋಂದಾಯಿಸಿ ಮತ್ತು ಲಾಗಿನ್ ಮಾಡಿ.',
        sampleProgressTitle: 'ವಾರ್ಡ್ ಕಾಮಗಾರಿ ಪ್ರಗತಿ (ಮಾದರಿ)',
        sampleProgressVal: '72%',
        sampleProgressSub: 'ರಸ್ತೆ ಮರುಡಾಂಬರೀಕರಣ, ವಲಯ 4',
        eligTitle: 'ಅರ್ಹತಾ ಪರಿಶೀಲನೆ',
        eligVal: 'ಅರ್ಹರು',
        eligSub: 'ವಯಸ್ಸು, ಆದಾಯ ಮತ್ತು ಬಿಪಿಎಲ್ ಸ್ಥಿತಿ ಆಧರಿಸಿ ಹೊಂದಾಣಿಕೆ',
        stripSchemesTitle: 'ಕಲ್ಯಾಣ ಯೋಜನೆಗಳು',
        stripSchemesLoggedIn: 'ಸಾರ್ವಜನಿಕ ಯೋಜನೆಗಳನ್ನು ಹುಡುಕಿ ಮತ್ತು ವೀಕ್ಷಿಸಿ',
        stripSchemesLoggedOut: 'ಯೋಜನೆಗಳನ್ನು ನೋಡಲು ಲಾಗಿನ್ ಮಾಡಿ',
        stripProjectsTitle: 'ನಗರ ಕಾಮಗಾರಿಗಳು',
        stripProjectsLoggedIn: 'ಪ್ರದೇಶವಾರು ಕಾಮಗಾರಿಗಳು ಮತ್ತು ಬಜೆಟ್ ಗಮನಿಸಿ',
        stripProjectsLoggedOut: 'ಕಾಮಗಾರಿಗಳನ್ನು ನೋಡಲು ಲಾಗಿನ್ ಮಾಡಿ',
        stripFeedbackTitle: 'ನಾಗರಿಕ ಪ್ರತಿಕ್ರಿಯೆ',
        stripFeedbackLoggedIn: 'ಸಮಸ್ಯೆಗಳನ್ನು ವರದಿ ಮಾಡಿ ಮತ್ತು ಬೆಂಬಲಿಸಿ',
        stripFeedbackLoggedOut: 'ಪ್ರತಿಕ್ರಿಯೆ ನೀಡಲು ಲಾಗಿನ್ ಮಾಡಿ',
        howTitle: 'ನೋಂದಣಿಯಿಂದ ಕ್ರಮದವರೆಗೆ ನಾಲ್ಕು ಹಂತಗಳು',
        howSub: 'ನಿಮ್ಮ ಪ್ರೊಫೈಲ್ ಎಲ್ಲವನ್ನೂ ಸುಲಭಗೊಳಿಸುತ್ತದೆ. ಒಮ್ಮೆ ಮಾಹಿತಿ ಸೇರಿಸಿದರೆ ಪೋರ್ಟಲ್ ನಿಮಗಾಗಿ ಹೊಂದಾಣಿಕೆ ಮಾಡುತ್ತದೆ.',
        step1Title: 'ನೋಂದಾಯಿಸಿ',
        step1Desc: 'ನಿಮ್ಮ ಕುಟುಂಬ ಮತ್ತು ಪ್ರದೇಶಕ್ಕೆ ತಕ್ಕ ಫಲಿತಾಂಶ ಪಡೆಯಲು ವಯಸ್ಸು, ವಾರ್ಷಿಕ ಆದಾಯ, ಬಿಪಿಎಲ್ ಸ್ಥಿತಿ, ಪಿನ್‌ಕೋಡ್ ಮತ್ತು ವಾರ್ಡ್ ನಮೂದಿಸಿ.',
        step2Title: 'ನಿಮ್ಮ ಯೋಜನೆಗಳನ್ನು ಹುಡುಕಿ',
        step2Desc: 'ಪಟ್ಟಿಯಲ್ಲಿ ಹುಡುಕಿ ಅಥವಾ ನೀವು ಅರ್ಹರಾದ ಯೋಜನೆಗಳಿಗೆ ಬದಲಾಯಿಸಿ.',
        step3Title: 'ಸ್ಥಳೀಯ ಕಾಮಗಾರಿಗಳನ್ನು ಗಮನಿಸಿ',
        step3Desc: 'ನಿಮ್ಮ ಪಿನ್‌ಕೋಡ್ ಅಥವಾ ವಾರ್ಡ್‌ನಲ್ಲಿ ಚಾಲ್ತಿಯಲ್ಲಿರುವ, ಪೂರ್ಣಗೊಂಡ ಮತ್ತು ವಿಳಂಬವಾದ ಕಾಮಗಾರಿಗಳನ್ನು ಬಜೆಟ್ ಸಹಿತ ನೋಡಿ.',
        step4Title: 'ಧ್ವನಿ ಎತ್ತಿ',
        step4Desc: 'ಸೌಲಭ್ಯ ನಿಮಗೆ ತಲುಪಿದೆಯೇ ಎಂದು ತಿಳಿಸಿ, ಸಮಸ್ಯೆ ದಾಖಲಿಸಿ ಮತ್ತು ಇತರರ ವರದಿಗಳನ್ನು ಬೆಂಬಲಿಸಿ.',
        feat1Title: 'ನಿಮಗೆ ಸರಿಹೊಂದುವ ಕಲ್ಯಾಣ ಯೋಜನೆಗಳು',
        feat1Desc: 'ಯಾವ ಯೋಜನೆ ಅನ್ವಯವಾಗುತ್ತದೆ ಎಂಬ ಗೊಂದಲ ಬೇಡ. ಹೆಸರು ಅಥವಾ ಸೌಲಭ್ಯದಿಂದ ಹುಡುಕಿ, ಅಥವಾ ನಿಮ್ಮ ಪ್ರೊಫೈಲ್ ವಿವರಗಳ ಆಧಾರದ ಮೇಲೆ ಪಟ್ಟಿಯನ್ನು ಶೋಧಿಸಿ.',
        feat1Checks: [
            'ಯೋಜನೆಯ ಹೆಸರು ಅಥವಾ ಸೌಲಭ್ಯದ ಮೂಲಕ ಸಂಪೂರ್ಣ ಪಟ್ಟಿಯಲ್ಲಿ ಹುಡುಕಿ',
            'ಒಂದು ಕ್ಲಿಕ್‌ನಲ್ಲಿ ನೀವು ಅರ್ಹರಾದ ಯೋಜನೆಗಳನ್ನು ಮಾತ್ರ ನೋಡಿ',
            'ಪ್ರತಿ ಕಾರ್ಡ್‌ನಲ್ಲಿಯೂ ಸ್ಪಷ್ಟ ಆದಾಯ ಮಿತಿ, ವಯೋಮಿತಿ ಮತ್ತು ಬಿಪಿಎಲ್ ನಿಯಮಗಳು',
        ],
        goSchemes: 'ಯೋಜನೆಗಳಿಗೆ ಹೋಗಿ',
        loginSchemes: 'ಯೋಜನೆಗಳನ್ನು ನೋಡಲು ಲಾಗಿನ್ ಮಾಡಿ',
        feat2FloatTitle: 'ಕಾಮಗಾರಿ ಸ್ಥಿತಿ',
        feat2FloatVal: 'ಚಾಲ್ತಿಯಲ್ಲಿದೆ',
        feat2FloatSub: 'ಹಂಚಿಕೆಯಾದ ಬಜೆಟ್ ₹ ನಲ್ಲಿ ತೋರಿಸಲಾಗಿದೆ',
        feat2Title: 'ಸಾರ್ವಜನಿಕ ಹಣ ಎಲ್ಲಿಗೆ ಹೋಗುತ್ತಿದೆ ಎಂಬುದನ್ನು ತಿಳಿಯಿರಿ',
        feat2Desc: 'ಪ್ರತಿ ರಸ್ತೆ, ಒಳಚರಂಡಿ ಮತ್ತು ಸಾರ್ವಜನಿಕ ಕಟ್ಟಡಕ್ಕೂ ಒಂದು ಸ್ಥಿತಿ ಮತ್ತು ಬಜೆಟ್ ಇರುತ್ತದೆ. ಪಿನ್‌ಕೋಡ್ ಅಥವಾ ವಲಯದಂತೆ ಶೋಧಿಸಿ ಅಥವಾ ನಿಮ್ಮ ಪ್ರದೇಶದ ಕಾಮಗಾರಿಗಳನ್ನು ನೇರವಾಗಿ ನೋಡಿ.',
        feat2Checks: [
            'ಚಾಲ್ತಿಯಲ್ಲಿರುವ, ಪೂರ್ಣಗೊಂಡ ಮತ್ತು ವಿಳಂಬವಾದ ಕಾಮಗಾರಿಗಳ ಒಟ್ಟು ಲೆಕ್ಕ',
            'ಪ್ರತಿ ಕಾಮಗಾರಿ ಮತ್ತು ಇಡೀ ಪ್ರದೇಶಕ್ಕೆ ಹಂಚಿಕೆಯಾದ ಬಜೆಟ್',
            'ಹೆಸರು, ವಿವರಣೆ, ಸ್ಥಿತಿ, ವಲಯ ಮತ್ತು ಪಿನ್‌ಕೋಡ್ ಮೂಲಕ ಕೀವರ್ಡ್ ಹುಡುಕಾಟ',
        ],
        goProjects: 'ಕಾಮಗಾರಿಗಳಿಗೆ ಹೋಗಿ',
        loginProjects: 'ಕಾಮಗಾರಿಗಳನ್ನು ನೋಡಲು ಲಾಗಿನ್ ಮಾಡಿ',
        feat3Title: 'ನಿಮ್ಮ ಅನುಭವ ಸಾರ್ವಜನಿಕ ದಾಖಲೆಯಾಗುತ್ತದೆ',
        feat3Desc: 'ಯೋಜನೆ ನಿಮಗೆ ತಲುಪಿದೆಯೇ ಅಥವಾ ಕಾಮಗಾರಿ ಭರವಸೆಯಂತೆ ನಡೆದಿದೆಯೇ ಎಂದು ಮಹಾನಗರ ಪಾಲಿಕೆಗೆ ತಿಳಿಸಿ. ಇತರ ನಾಗರಿಕರು ಅದನ್ನು ನೋಡಿ ಬೆಂಬಲಿಸಬಹುದು.',
        feat3Checks: [
            'ಯೋಜನೆ, ಕಾಮಗಾರಿ ಕುರಿತು ಪ್ರತಿಕ್ರಿಯೆ ನೀಡಿ ಅಥವಾ ದೂರು ಸಲ್ಲಿಸಿ',
            'ಎಷ್ಟು ಜನರಿಗೆ ಸೌಲಭ್ಯ ತಲುಪಿದೆ ಮತ್ತು ವರದಿಯಾದ ಮೊತ್ತವನ್ನು ನೋಡಿ',
            'ಸಾಮಾನ್ಯ ಸಮಸ್ಯೆಗಳು ಮುಂಚೂಣಿಗೆ ಬರಲು ವರದಿಗಳನ್ನು ಬೆಂಬಲಿಸಿ',
        ],
        goFeedback: 'ಪ್ರತಿಕ್ರಿಯೆಗೆ ಹೋಗಿ',
        loginFeedback: 'ಪ್ರತಿಕ್ರಿಯೆ ನೀಡಲು ಲಾಗಿನ್ ಮಾಡಿ',
        eligSecTitle: 'ಅರ್ಹತೆಯನ್ನು ಮೂರು ಅಂಶಗಳ ಆಧಾರದ ಮೇಲೆ ಪರಿಶೀಲಿಸಲಾಗುತ್ತದೆ',
        eligSecDesc: 'ನಿಮ್ಮ ವಯಸ್ಸು, ವಾರ್ಷಿಕ ಆದಾಯ ಮತ್ತು ಬಿಪಿಎಲ್ ಸ್ಥಿತಿಯನ್ನು ಪ್ರತಿ ಯೋಜನೆಯ ನಿಯಮಗಳೊಂದಿಗೆ ಹೋಲಿಸಲಾಗುತ್ತದೆ, ಇದರಿಂದ ನೀವು ಅರ್ಜಿ ಸಲ್ಲಿಸಬಹುದಾದ ಯೋಜನೆಗಳಷ್ಟೇ ಕಾಣಿಸುತ್ತವೆ.',
        critAgeTitle: 'ವಯಸ್ಸು',
        critAgeDesc: 'ಪ್ರತಿ ಯೋಜನೆಯಿಂದ ನಿಗದಿಪಡಿಸಲಾದ ಕನಿಷ್ಠ ಮತ್ತು ಗರಿಷ್ಠ ವಯಸ್ಸು',
        critIncomeTitle: 'ವಾರ್ಷಿಕ ಆದಾಯ',
        critIncomeDesc: 'ಯೋಜನೆಯ ಆದಾಯ ಮಿತಿಯೊಂದಿಗೆ ಹೋಲಿಸಲಾಗುತ್ತದೆ',
        critBplTitle: 'ಬಿಪಿಎಲ್ ಸ್ಥಿತಿ',
        critBplDesc: 'ಕೆಲವು ಯೋಜನೆಗಳಿಗೆ ಕಡ್ಡಾಯ, ಇತರವುಗಳಿಗೆ ಅಗತ್ಯವಿಲ್ಲ',
        statusSecTitle: 'ಪ್ರತಿ ಕಾಮಗಾರಿಗೂ ಸ್ಪಷ್ಟ ಸ್ಥಿತಿ ಇರುತ್ತದೆ',
        statusSecSub: 'ಯಾವುದು ಸಾಗುತ್ತಿದೆ, ಯಾವುದು ಮುಗಿದಿದೆ ಮತ್ತು ಯಾವುದು ನಿಂತಿದೆ ಎಂಬುದನ್ನು ಒಂದೇ ನೋಟದಲ್ಲಿ ತಿಳಿಯಲು ಕಾಮಗಾರಿಗಳನ್ನು ವಿಂಗಡಿಸಲಾಗಿದೆ.',
        stProgressTitle: 'ಚಾಲ್ತಿಯಲ್ಲಿದೆ',
        stProgressDesc: 'ಕಾಮಗಾರಿ ಪ್ರಗತಿಯಲ್ಲಿದೆ. ಹಂಚಿಕೆಯಾದ ಬಜೆಟ್ ಮತ್ತು ನಿಮ್ಮ ವಾರ್ಡ್ ಪಾಲನ್ನು ಪರಿಶೀಲಿಸಿ.',
        stCompletedTitle: 'ಪೂರ್ಣಗೊಂಡಿದೆ',
        stCompletedDesc: 'ನಿಮ್ಮ ಪ್ರದೇಶದಲ್ಲಿ ಮುಗಿದ ಕಾಮಗಾರಿಗಳು. ಫಲಿತಾಂಶದ ಬಗ್ಗೆ ಪ್ರತಿಕ್ರಿಯೆ ನೀಡಿ.',
        stDelayedTitle: 'ವಿಳಂಬವಾಗಿದೆ',
        stDelayedDesc: 'ನಿಗದಿತ ಸಮಯಕ್ಕಿಂತ ತಡವಾಗಿದೆ. ಇತರರು ಬೆಂಬಲಿಸಲು ಪ್ರತಿಕ್ರಿಯೆ ಮೂಲಕ ತಿಳಿಸಿ.',
        finalWelcomeBack: (name) => `ಮತ್ತೆ ಸ್ವಾಗತ, ${name}`,
        finalStartWard: 'ನಿಮ್ಮ ವಾರ್ಡ್‌ನಿಂದ ಪ್ರಾರಂಭಿಸಿ',
        finalLoggedInDesc: 'ನೀವು ನಿಲ್ಲಿಸಿದಲ್ಲಿಂದ ಮುಂದುವರಿಸಿ: ನಿಮ್ಮ ಅರ್ಹ ಯೋಜನೆಗಳನ್ನು ಪರಿಶೀಲಿಸಿ ಅಥವಾ ಹತ್ತಿರದಲ್ಲಿ ಏನು ನಿರ್ಮಾಣವಾಗುತ್ತಿದೆ ಎಂಬುದನ್ನು ನೋಡಿ.',
        finalLoggedOutDesc: 'ಉಚಿತ ನಾಗರಿಕ ಖಾತೆ ತೆರೆಯಿರಿ ಮತ್ತು ನಿಮ್ಮ ಕುಟುಂಬಕ್ಕೆ ಮುಖ್ಯವಾದ ಯೋಜನೆಗಳು ಹಾಗೂ ಕಾಮಗಾರಿಗಳನ್ನು ನೋಡಿ.',
        registerAccount: 'ನಾಗರಿಕ ಖಾತೆ ನೋಂದಾಯಿಸಿ',
        loginBtn: 'ಲಾಗಿನ್',
    },
};

const bg = (url) => ({
    backgroundImage: `url(${url}), linear-gradient(135deg, #bae6fd, #38bdf8)`,
});

const Icon = {
    schemes: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 21s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.6-7 10-7 10z" />
        </svg>
    ),
    projects: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 21h18M5 21V9l7-5 7 5v12M9 21v-6h6v6" />
        </svg>
    ),
    feedback: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z" />
        </svg>
    ),
    age: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" />
        </svg>
    ),
    income: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
            <path d="M6 4h12M6 9h12M9 4c5 0 6 5 0 5l6 8" />
        </svg>
    ),
    bpl: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="5" width="18" height="14" rx="2" /><path d="M7 10h6M7 14h3" />
        </svg>
    ),
};

export default function LandingPage() {
    const user = getStoredUser();
    const { lang, setLang } = useLanguage();
    const t = COPY[lang] || COPY.en;

    return (
        <main>
            {/* ───────── Hero ───────── */}
            <section className="lp-hero">
                <div className="container lp-hero-grid">
                    <div>
                        <div
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                gap: '12px',
                                flexWrap: 'wrap',
                                marginBottom: '12px',
                            }}
                        >
                            <span className="lp-pill" style={{ marginBottom: 0 }}>
                                <i />
                                {t.pill}
                            </span>

                            <div
                                style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                                role="group"
                                aria-label="Language choice"
                            >
                                <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>
                                    {t.chooseLanguage}
                                </span>
                                <button
                                    type="button"
                                    className={`btn ${lang === 'en' ? 'btn-primary' : 'btn-secondary'}`}
                                    style={{ padding: '5px 12px', fontSize: '0.85rem' }}
                                    onClick={() => setLang('en')}
                                >
                                    English
                                </button>
                                <button
                                    type="button"
                                    className={`btn ${lang === 'kn' ? 'btn-primary' : 'btn-secondary'}`}
                                    style={{ padding: '5px 12px', fontSize: '0.85rem' }}
                                    onClick={() => setLang('kn')}
                                >
                                    ಕನ್ನಡ
                                </button>
                            </div>
                        </div>

                        <h1 className="lp-h1">{t.h1}</h1>
                        <p className="lp-lead">{t.lead}</p>

                        <div className="lp-cta">
                            {user ? (
                                <>
                                    <Link to="/schemes" className="btn btn-primary btn-lg">{t.exploreSchemes}</Link>
                                    <Link to="/projects" className="btn btn-secondary btn-lg">{t.trackProjects}</Link>
                                    <Link to="/feedback" className="btn btn-ghost btn-lg">{t.submitFeedback}</Link>
                                </>
                            ) : (
                                <>
                                    <Link to="/register" className="btn btn-primary btn-lg">{t.createAccount}</Link>
                                    <Link to="/login" className="btn btn-secondary btn-lg">{t.loginContinue}</Link>
                                </>
                            )}
                        </div>

                        {!user && (
                            <p className="lp-notice">{t.guestNotice}</p>
                        )}
                    </div>

                    <div className="lp-visual" aria-hidden="true">
                        <div className="lp-ring" />
                        <div className="lp-photo" style={bg(IMG.hero)} />
                        <div className="lp-photo-sm" style={bg(IMG.heroSmall)} />
                        <div className="lp-float a">
                            <h4>{t.sampleProgressTitle}</h4>
                            <div className="big">{t.sampleProgressVal}</div>
                            <div className="lp-bar"><span style={{ width: '72%' }} /></div>
                            <small>{t.sampleProgressSub}</small>
                        </div>
                        <div className="lp-float b">
                            <h4>{t.eligTitle}</h4>
                            <div className="big">{t.eligVal}</div>
                            <small>{t.eligSub}</small>
                        </div>
                    </div>
                </div>
            </section>

            {/* ───────── Quick links ───────── */}
            <section className="lp-strip">
                <div className="container">
                    <div className="lp-strip-grid">
                        <Link to={user ? '/schemes' : '/login'} className="lp-strip-item">
                            <span className="lp-ico">{Icon.schemes}</span>
                            <div>
                                <h3>{t.stripSchemesTitle}</h3>
                                <p>{user ? t.stripSchemesLoggedIn : t.stripSchemesLoggedOut}</p>
                            </div>
                        </Link>
                        <Link to={user ? '/projects' : '/login'} className="lp-strip-item">
                            <span className="lp-ico">{Icon.projects}</span>
                            <div>
                                <h3>{t.stripProjectsTitle}</h3>
                                <p>{user ? t.stripProjectsLoggedIn : t.stripProjectsLoggedOut}</p>
                            </div>
                        </Link>
                        <Link to={user ? '/feedback' : '/login'} className="lp-strip-item">
                            <span className="lp-ico">{Icon.feedback}</span>
                            <div>
                                <h3>{t.stripFeedbackTitle}</h3>
                                <p>{user ? t.stripFeedbackLoggedIn : t.stripFeedbackLoggedOut}</p>
                            </div>
                        </Link>
                    </div>
                </div>
            </section>

            {/* ───────── How it works ───────── */}
            <section className="lp-section">
                <div className="container">
                    <div className="lp-head center">
                        <h2 className="lp-h2">{t.howTitle}</h2>
                        <p className="lp-sub">{t.howSub}</p>
                    </div>
                    <div className="lp-steps">
                        <div className="lp-step">
                            <h3>{t.step1Title}</h3>
                            <p>{t.step1Desc}</p>
                        </div>
                        <div className="lp-step">
                            <h3>{t.step2Title}</h3>
                            <p>{t.step2Desc}</p>
                        </div>
                        <div className="lp-step">
                            <h3>{t.step3Title}</h3>
                            <p>{t.step3Desc}</p>
                        </div>
                        <div className="lp-step">
                            <h3>{t.step4Title}</h3>
                            <p>{t.step4Desc}</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* ───────── Feature rows ───────── */}
            <section className="lp-section">
                <div className="container">
                    <div className="lp-feature">
                        <div className="lp-feature-media" style={bg(IMG.schemes)} role="img" aria-label="Community members receiving support" />
                        <div>
                            <h3>{t.feat1Title}</h3>
                            <p>{t.feat1Desc}</p>
                            <ul className="lp-checks">
                                {t.feat1Checks.map((item) => (
                                    <li key={item}>{item}</li>
                                ))}
                            </ul>
                            <Link to={user ? '/schemes' : '/login'} className="btn btn-primary">
                                {user ? t.goSchemes : t.loginSchemes}
                            </Link>
                        </div>
                    </div>

                    <div className="lp-feature reverse">
                        <div className="lp-feature-media" style={bg(IMG.projects)} role="img" aria-label="Infrastructure construction work">
                            <div className="lp-float c" aria-hidden="true">
                                <h4>{t.feat2FloatTitle}</h4>
                                <div className="big">{t.feat2FloatVal}</div>
                                <small>{t.feat2FloatSub}</small>
                            </div>
                        </div>
                        <div>
                            <h3>{t.feat2Title}</h3>
                            <p>{t.feat2Desc}</p>
                            <ul className="lp-checks">
                                {t.feat2Checks.map((item) => (
                                    <li key={item}>{item}</li>
                                ))}
                            </ul>
                            <Link to={user ? '/projects' : '/login'} className="btn btn-primary">
                                {user ? t.goProjects : t.loginProjects}
                            </Link>
                        </div>
                    </div>

                    <div className="lp-feature">
                        <div className="lp-feature-media" style={bg(IMG.feedback)} role="img" aria-label="Citizens discussing local issues" />
                        <div>
                            <h3>{t.feat3Title}</h3>
                            <p>{t.feat3Desc}</p>
                            <ul className="lp-checks">
                                {t.feat3Checks.map((item) => (
                                    <li key={item}>{item}</li>
                                ))}
                            </ul>
                            <Link to={user ? '/feedback' : '/login'} className="btn btn-primary">
                                {user ? t.goFeedback : t.loginFeedback}
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            {/* ───────── Eligibility ───────── */}
            <section className="lp-section" style={{ paddingTop: 0 }}>
                <div className="container">
                    <div className="lp-eligible">
                        <div>
                            <h2>{t.eligSecTitle}</h2>
                            <p>{t.eligSecDesc}</p>
                        </div>
                        <div className="lp-criteria">
                            <div className="lp-criterion">
                                <span className="lp-ico">{Icon.age}</span>
                                <div><b>{t.critAgeTitle}</b><span>{t.critAgeDesc}</span></div>
                            </div>
                            <div className="lp-criterion">
                                <span className="lp-ico">{Icon.income}</span>
                                <div><b>{t.critIncomeTitle}</b><span>{t.critIncomeDesc}</span></div>
                            </div>
                            <div className="lp-criterion">
                                <span className="lp-ico">{Icon.bpl}</span>
                                <div><b>{t.critBplTitle}</b><span>{t.critBplDesc}</span></div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ───────── Project status ───────── */}
            <section className="lp-section">
                <div className="container">
                    <div className="lp-head">
                        <h2 className="lp-h2">{t.statusSecTitle}</h2>
                        <p className="lp-sub">{t.statusSecSub}</p>
                    </div>
                    <div className="lp-status">
                        <div className="card">
                            <h3 className="card-title"><span className="lp-dot" style={{ background: '#0ea5e9' }} />{t.stProgressTitle}</h3>
                            <p className="card-desc" style={{ marginBottom: 0 }}>{t.stProgressDesc}</p>
                        </div>
                        <div className="card">
                            <h3 className="card-title"><span className="lp-dot" style={{ background: '#14b8a6' }} />{t.stCompletedTitle}</h3>
                            <p className="card-desc" style={{ marginBottom: 0 }}>{t.stCompletedDesc}</p>
                        </div>
                        <div className="card">
                            <h3 className="card-title"><span className="lp-dot" style={{ background: '#94a3b8' }} />{t.stDelayedTitle}</h3>
                            <p className="card-desc" style={{ marginBottom: 0 }}>{t.stDelayedDesc}</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* ───────── Final CTA ───────── */}
            <section className="lp-final">
                <div className="container lp-final-inner">
                    <h2>{user ? t.finalWelcomeBack(user.fullName) : t.finalStartWard}</h2>
                    <p>{user ? t.finalLoggedInDesc : t.finalLoggedOutDesc}</p>
                    <div className="lp-cta">
                        {user ? (
                            <>
                                <Link to="/schemes" className="btn btn-primary btn-lg">{t.exploreSchemes}</Link>
                                <Link to="/projects" className="btn btn-secondary btn-lg">{t.trackProjects}</Link>
                            </>
                        ) : (
                            <>
                                <Link to="/register" className="btn btn-primary btn-lg">{t.registerAccount}</Link>
                                <Link to="/login" className="btn btn-secondary btn-lg">{t.loginBtn}</Link>
                            </>
                        )}
                    </div>
                </div>
            </section>
        </main>
    );
}