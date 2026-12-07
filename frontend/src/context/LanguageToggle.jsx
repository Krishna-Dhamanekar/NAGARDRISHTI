import { useLanguage } from '../context/LanguageContext';

export default function LanguageToggle() {
    const { lang, setLang } = useLanguage();

    return (
        <div style={{ display: 'inline-flex', gap: '8px' }} role="group" aria-label="Language choice">
            <button
                type="button"
                className={`btn ${lang === 'en' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setLang('en')}
            >
                English
            </button>
            <button
                type="button"
                className={`btn ${lang === 'kn' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setLang('kn')}
            >
                ಕನ್ನಡ
            </button>
        </div>
    );
}