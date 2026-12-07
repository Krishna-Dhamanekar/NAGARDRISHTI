import { createContext, useCallback, useContext, useEffect, useState } from 'react';

const STORAGE_KEY = 'nagardrishti_lang';

const LanguageContext = createContext({
    lang: 'en',
    setLang: () => {},
    toggleLang: () => {},
});

export function LanguageProvider({ children }) {
    const [lang, setLangState] = useState(() => {
        try {
            return localStorage.getItem(STORAGE_KEY) === 'kn' ? 'kn' : 'en';
        } catch {
            return 'en';
        }
    });

    useEffect(() => {
        try {
            localStorage.setItem(STORAGE_KEY, lang);
        } catch {
            // ignore storage errors
        }
        document.documentElement.lang = lang === 'kn' ? 'kn' : 'en';
    }, [lang]);

    const setLang = useCallback((nextLang) => {
        setLangState(nextLang === 'kn' ? 'kn' : 'en');
    }, []);

    const toggleLang = useCallback(() => {
        setLangState((prev) => (prev === 'en' ? 'kn' : 'en'));
    }, []);

    return (
        <LanguageContext.Provider value={{ lang, setLang, toggleLang }}>
            {children}
        </LanguageContext.Provider>
    );
}

export function useLanguage() {
    return useContext(LanguageContext);
}
