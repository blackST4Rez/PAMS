import { createContext, useContext, useEffect, useState } from 'react';

const ThemeContext = createContext(null);
const LS_KEY = 'pms_theme';   // 'light' | 'dark' | 'system'

const getInitialTheme = () => {
    try {
        const stored = localStorage.getItem(LS_KEY);
        if (stored === 'light' || stored === 'dark' || stored === 'system') {
            return stored;
        }
    } catch { /* ignore */ }
    return 'system';
};

const resolveTheme = (theme) => {
    if (theme === 'light' || theme === 'dark') return theme;
    // 'system' → follow OS
    return window.matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light';
};

export const ThemeProvider = ({ children }) => {
    const [theme, setThemeState] = useState(getInitialTheme);
    const [resolved, setResolved] = useState(() => resolveTheme(getInitialTheme()));

    /* Apply the resolved theme to <html> */
    useEffect(() => {
        const next = resolveTheme(theme);
        setResolved(next);

        const html = document.documentElement;
        html.classList.remove('light', 'dark');
        html.classList.add(next);
    }, [theme]);

    /* Follow OS changes when theme === 'system' */
    useEffect(() => {
        if (theme !== 'system') return;
        const mq = window.matchMedia('(prefers-color-scheme: dark)');
        const onChange = () => {
            const next = mq.matches ? 'dark' : 'light';
            setResolved(next);
            document.documentElement.classList.remove('light', 'dark');
            document.documentElement.classList.add(next);
        };
        mq.addEventListener('change', onChange);
        return () => mq.removeEventListener('change', onChange);
    }, [theme]);

    const setTheme = (next) => {
        setThemeState(next);
        try { localStorage.setItem(LS_KEY, next); } catch { /* ignore */ }
    };

    const toggle = () => setTheme(resolved === 'dark' ? 'light' : 'dark');

    return (
        <ThemeContext.Provider value={{ theme, resolved, setTheme, toggle }}>
            {children}
        </ThemeContext.Provider>
    );
};

export const useTheme = () => {
    const ctx = useContext(ThemeContext);
    if (!ctx) throw new Error('useTheme must be used inside <ThemeProvider>');
    return ctx;
};