import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { FaBars } from "react-icons/fa";
import { CgMenuGridR } from "react-icons/cg";
import { IoPersonAddSharp, IoLogInSharp } from "react-icons/io5";
import LogoImage from "../../assets/Logo.svg";
import { useUi } from "../Context/UiContext";
import { useAuth } from "../Context/AuthContext";

const PROTECTED_PREFIXES = [
    '/dashboard', '/profile', '/users', '/assets',
    '/approvals', '/maintenance', '/valuation',
    '/reports', '/audit', '/gis', '/roles',
];

const Header = () => {
    const { toggleMenu } = useUi();
    const { user } = useAuth();
    const location = useLocation();

    const [authMenuOpen, setAuthMenuOpen] = useState(false);
    const authMenuRef = useRef(null);

    const isProtectedRoute = PROTECTED_PREFIXES.some((p) =>
        location.pathname.startsWith(p)
    );
    const showHamburger = Boolean(user) && isProtectedRoute;
    const showAuthButtons = !user;

    /* Close the auth dropdown on outside click / Escape / route change */
    useEffect(() => {
        if (!authMenuOpen) return;

        const onClick = (e) => {
            if (authMenuRef.current && !authMenuRef.current.contains(e.target)) {
                setAuthMenuOpen(false);
            }
        };
        const onKey = (e) => {
            if (e.key === 'Escape') setAuthMenuOpen(false);
        };

        document.addEventListener('mousedown', onClick);
        document.addEventListener('keydown', onKey);
        return () => {
            document.removeEventListener('mousedown', onClick);
            document.removeEventListener('keydown', onKey);
        };
    }, [authMenuOpen]);

    useEffect(() => {
        setAuthMenuOpen(false);
    }, [location.pathname]);

    return (
        <div className="sticky top-0 z-2000">
            <div className="flex h-20 items-center justify-between px-4 sm:px-6 lg:px-8">
                <div className="flex items-center gap-3">
                    {showHamburger && (
                        <button
                            type="button"
                            onClick={toggleMenu}
                            className="lg:hidden flex items-center justify-center w-10 h-10 rounded-lg text-white hover:bg-white/10 transition-colors"
                            aria-label="Toggle menu"
                        >
                            <FaBars className="w-5 h-5" />
                        </button>
                    )}

                    <Link to="/" className="flex gap-3 items-center">
                        <img src={LogoImage} alt="Logo" className="w-12 h-12" />
                        <div className="hidden sm:flex flex-col leading-tight">
                            <span className="font-bold text-xl text-[#0021b2]">PMS</span>
                            <p className="text-black text-lg font-semibold">Asset Management System</p>
                        </div>
                    </Link>
                </div>

                {showAuthButtons && (
                    <div className="flex items-center gap-2 sm:gap-3">
                        {/* ---------- Desktop: two buttons ---------- */}
                        <div className="hidden sm:flex items-center gap-3">
                            <Link to="/login">
                                <button className="flex items-center justify-center bg-[#0021b2] text-white px-6 py-3 font-semibold text-base hover:bg-[#0020ad] transition-colors cursor-pointer">
                                    Log In
                                </button>
                            </Link>
                            <Link to="/register">
                                <button className="flex items-center justify-center bg-[#0021b2] text-white px-6 py-3 font-semibold text-base hover:bg-[#0020ad] transition-colors cursor-pointer">
                                    Register
                                </button>
                            </Link>
                        </div>

                        {/* ---------- Mobile: grid menu + dropdown ---------- */}
                        <div ref={authMenuRef} className="relative sm:hidden">
                            <button
                                type="button"
                                onClick={() => setAuthMenuOpen((v) => !v)}
                                className="w-10 h-10 flex items-center justify-center rounded-lg text-[#0021b2] hover:bg-[#0021b2]/10 transition-colors"
                                aria-label="Open account menu"
                                aria-expanded={authMenuOpen}
                                aria-haspopup="menu"
                            >
                                <CgMenuGridR className="w-7 h-7 text-black" />
                            </button>

                            {authMenuOpen && (
                                <div
                                    role="menu"
                                    aria-label="Account menu"
                                    className="fade-slide-in absolute top-full right-0 mt-2 w-48 bg-[#d7d7d7] shadow-2xl z-2000 overflow-hidden rounded-2xl"
                                >
                                    <Link
                                        to="/login"
                                        role="menuitem"
                                        onClick={() => setAuthMenuOpen(false)}
                                        className="flex items-center gap-3 px-4 py-3 text-sm font-semibold text-black"
                                    >
                                        <IoLogInSharp className="w-5 h-5 text-[#0021b2]" />
                                        Log In
                                    </Link>
                                    <Link
                                        to="/register"
                                        role="menuitem"
                                        onClick={() => setAuthMenuOpen(false)}
                                        className="flex items-center gap-3 px-4 py-3 text-sm font-semibold text-black border-t border-[#313131]"
                                    >
                                        <IoPersonAddSharp  className="w-4 h-4 text-[#0021b2]" />
                                        Register
                                    </Link>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Header;