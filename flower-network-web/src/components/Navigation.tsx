"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { getToken, clearToken } from "@/shared/api/auth";
import { getCartItemsCount } from "@/shared/cart";
import { getMyNotifications } from "@/shared/api";
import { useLanguage } from "@/shared/i18n";

export function Navigation() {
  const router = useRouter();
  const { language, setLanguage, t } = useLanguage();
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    if (typeof window !== "undefined") {
      return !!getToken();
    }
    return false;
  });
  const [cartCount, setCartCount] = useState(() => {
    if (typeof window !== "undefined") {
      return getCartItemsCount();
    }
    return 0;
  });
  const [unreadCount, setUnreadCount] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const updateCartCount = () => {
    setCartCount(getCartItemsCount());
  };

  const updateUnreadCount = async () => {
    const token = getToken();
    if (token) {
      try {
        const notifications = await getMyNotifications();
        const unread = notifications.filter((n) => !n.isRead).length;
        setUnreadCount(unread);
      } catch (err) {
        console.error("Failed to fetch notifications:", err);
        // If error, set to 0 to avoid showing stale count
        setUnreadCount(0);
      }
    } else {
      setUnreadCount(0);
    }
  };

  const handleLogout = () => {
    clearToken();
    setIsAuthenticated(false);
    router.push("/login");
  };

  const toggleLanguage = () => {
    setLanguage(language === "en" ? "uk" : "en");
  };

  // Initialize and update unread count on mount and when auth changes
  useEffect(() => {
    // eslint-disable-next-line react-hooks/exhaustive-deps
    updateUnreadCount(); // Async data fetching - setState in callback is correct pattern
  }, [isAuthenticated]);

  // Setup event listeners and intervals
  useEffect(() => {
    const checkAuth = () => {
      const token = getToken();
      const authenticated = !!token;
      setIsAuthenticated(authenticated);
      return authenticated;
    };

    // Sync auth state on mount
    checkAuth();
    updateCartCount();

    // Update cart count on custom cart event
    const handleCartUpdate = () => {
      updateCartCount();
    };

    const handleFocus = () => {
      updateCartCount();
      checkAuth();
      updateUnreadCount();
    };

    const handleNotificationsUpdate = () => {
      checkAuth();
      updateUnreadCount();
    };

    // Handle auth state changes (login/logout/register)
    const handleAuthStateChange = () => {
      checkAuth();
      updateUnreadCount();
    };

    // Handle storage changes (for cross-tab updates)
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === "auth_token" || e.key === null) {
        checkAuth();
        updateUnreadCount();
      }
      updateCartCount();
    };

    window.addEventListener("cartUpdated", handleCartUpdate);
    window.addEventListener("storage", handleStorageChange);
    window.addEventListener("focus", handleFocus);
    window.addEventListener("notificationsUpdated", handleNotificationsUpdate);
    window.addEventListener("authStateChanged", handleAuthStateChange);

    // Update unread count every 30 seconds if authenticated
    const interval = setInterval(() => {
      if (getToken()) {
        updateUnreadCount();
      }
    }, 30000);

    return () => {
      window.removeEventListener("cartUpdated", handleCartUpdate);
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("focus", handleFocus);
      window.removeEventListener(
        "notificationsUpdated",
        handleNotificationsUpdate
      );
      window.removeEventListener("authStateChanged", handleAuthStateChange);
      clearInterval(interval);
    };
  }, []);

  return (
    <nav className="bg-gradient-to-r from-pink-600 via-purple-600 to-pink-600 text-white shadow-2xl sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center py-4">
          {/* Logo/Brand */}
          <Link href="/" className="flex items-center space-x-2 group">
            <div className="bg-white p-2 rounded-xl shadow-lg group-hover:scale-110 transition-transform">
              <svg
                className="w-8 h-8 text-pink-600"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path d="M10 3.5a1.5 1.5 0 013 0V4a1 1 0 001 1h3a1 1 0 011 1v3a1 1 0 01-1 1h-.5a1.5 1.5 0 000 3h.5a1 1 0 011 1v3a1 1 0 01-1 1h-3a1 1 0 01-1-1v-.5a1.5 1.5 0 00-3 0v.5a1 1 0 01-1 1H6a1 1 0 01-1-1v-3a1 1 0 00-1-1h-.5a1.5 1.5 0 010-3H4a1 1 0 001-1V6a1 1 0 011-1h3a1 1 0 001-1v-.5z" />
              </svg>
            </div>
            <span className="text-2xl font-bold tracking-tight">
              Flower Network
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex space-x-1 items-center">
            <Link
              href="/"
              className="px-4 py-2 hover:bg-pink-700/50 rounded-lg transition font-medium flex items-center space-x-2"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z" />
              </svg>
              <span>{t.nav.home}</span>
            </Link>
            <Link
              href="/bouquets"
              className="px-4 py-2 hover:bg-pink-700/50 rounded-lg transition font-medium flex items-center space-x-2"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path d="M10 3.5a1.5 1.5 0 013 0V4a1 1 0 001 1h3a1 1 0 011 1v3a1 1 0 01-1 1h-.5a1.5 1.5 0 000 3h.5a1 1 0 011 1v3a1 1 0 01-1 1h-3a1 1 0 01-1-1v-.5a1.5 1.5 0 00-3 0v.5a1 1 0 01-1 1H6a1 1 0 01-1-1v-3a1 1 0 00-1-1h-.5a1.5 1.5 0 010-3H4a1 1 0 001-1V6a1 1 0 011-1h3a1 1 0 001-1v-.5z" />
              </svg>
              <span>{t.nav.bouquets}</span>
            </Link>
            <Link
              href="/flowers"
              className="px-4 py-2 hover:bg-pink-700/50 rounded-lg transition font-medium flex items-center space-x-2"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M5 2a1 1 0 011 1v1h1a1 1 0 010 2H6v1a1 1 0 01-2 0V6H3a1 1 0 010-2h1V3a1 1 0 011-1zm0 10a1 1 0 011 1v1h1a1 1 0 110 2H6v1a1 1 0 11-2 0v-1H3a1 1 0 110-2h1v-1a1 1 0 011-1zM12 2a1 1 0 01.967.744L14.146 7.2 17.5 9.134a1 1 0 010 1.732l-3.354 1.935-1.18 4.455a1 1 0 01-1.933 0L9.854 12.8 6.5 10.866a1 1 0 010-1.732l3.354-1.935 1.18-4.455A1 1 0 0112 2z"
                  clipRule="evenodd"
                />
              </svg>
              <span>{t.nav.flowers}</span>
            </Link>
            <Link
              href="/cart"
              className="px-4 py-2 hover:bg-pink-700/50 rounded-lg transition font-medium flex items-center space-x-2 relative"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path d="M3 1a1 1 0 000 2h1.22l.305 1.222a.997.997 0 00.01.042l1.358 5.43-.893.892C3.74 11.846 4.632 14 6.414 14H15a1 1 0 000-2H6.414l1-1H14a1 1 0 00.894-.553l3-6A1 1 0 0017 3H6.28l-.31-1.243A1 1 0 005 1H3zM16 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM6.5 18a1.5 1.5 0 100-3 1.5 1.5 0 000 3z" />
              </svg>
              <span>{t.nav.cart}</span>
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-yellow-400 text-gray-900 text-xs font-bold rounded-full w-6 h-6 flex items-center justify-center shadow-lg animate-bounce">
                  {cartCount}
                </span>
              )}
            </Link>
            {isAuthenticated && (
              <>
                <Link
                  href="/profile"
                  className="px-4 py-2 hover:bg-pink-700/50 rounded-lg transition font-medium flex items-center space-x-2"
                >
                  <svg
                    className="w-5 h-5"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z"
                      clipRule="evenodd"
                    />
                  </svg>
                  <span>{t.nav.profile}</span>
                </Link>
                <Link
                  href="/orders"
                  className="px-4 py-2 hover:bg-pink-700/50 rounded-lg transition font-medium flex items-center space-x-2"
                >
                  <svg
                    className="w-5 h-5"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z" />
                    <path
                      fillRule="evenodd"
                      d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm3 4a1 1 0 000 2h.01a1 1 0 100-2H7zm3 0a1 1 0 000 2h3a1 1 0 100-2h-3zm-3 4a1 1 0 100 2h.01a1 1 0 100-2H7zm3 0a1 1 0 100 2h3a1 1 0 100-2h-3z"
                      clipRule="evenodd"
                    />
                  </svg>
                  <span>{t.nav.orders}</span>
                </Link>
                <Link
                  href="/notifications"
                  className="px-4 py-2 hover:bg-pink-700/50 rounded-lg transition font-medium flex items-center space-x-2 relative"
                >
                  <svg
                    className="w-5 h-5"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path d="M10 2a6 6 0 00-6 6v3.586l-.707.707A1 1 0 004 14h12a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6zM10 18a3 3 0 01-3-3h6a3 3 0 01-3 3z" />
                  </svg>
                  <span>{t.nav.notifications}</span>
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full w-6 h-6 flex items-center justify-center shadow-lg">
                      {unreadCount}
                    </span>
                  )}
                </Link>
              </>
            )}
          </div>

          {/* Right Side Actions */}
          <div className="hidden md:flex space-x-3 items-center">
            {/* Language Switcher */}
            <button
              onClick={toggleLanguage}
              className="bg-white bg-opacity-20 hover:bg-opacity-30 px-4 py-2 rounded-lg transition flex items-center space-x-2 font-medium shadow-lg text-pink-600"
              title="Change language"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M7 2a1 1 0 011 1v1h3a1 1 0 110 2H9.578a18.87 18.87 0 01-1.724 4.78c.29.354.596.696.914 1.026a1 1 0 11-1.44 1.389c-.188-.196-.373-.396-.554-.6a19.098 19.098 0 01-3.107 3.567 1 1 0 01-1.334-1.49 17.087 17.087 0 003.13-3.733 18.992 18.992 0 01-1.487-2.494 1 1 0 111.79-.89c.234.47.489.928.764 1.372.417-.934.752-1.913.997-2.927H3a1 1 0 110-2h3V3a1 1 0 011-1zm6 6a1 1 0 01.894.553l2.991 5.982a.869.869 0 01.02.037l.99 1.98a1 1 0 11-1.79.895L15.383 16h-4.764l-.724 1.447a1 1 0 11-1.788-.894l.99-1.98.019-.038 2.99-5.982A1 1 0 0113 8zm-1.382 6h2.764L13 11.236 11.618 14z"
                  clipRule="evenodd"
                />
              </svg>
              <span className="font-bold">{language.toUpperCase()}</span>
            </button>

            {isAuthenticated ? (
              <button
                onClick={handleLogout}
                className="bg-white text-pink-600 hover:bg-pink-50 px-5 py-2 rounded-lg transition font-bold shadow-lg flex items-center space-x-2"
              >
                <svg
                  className="w-5 h-5"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M3 3a1 1 0 00-1 1v12a1 1 0 102 0V4a1 1 0 00-1-1zm10.293 9.293a1 1 0 001.414 1.414l3-3a1 1 0 000-1.414l-3-3a1 1 0 10-1.414 1.414L14.586 9H7a1 1 0 100 2h7.586l-1.293 1.293z"
                    clipRule="evenodd"
                  />
                </svg>
                <span>{t.nav.logout}</span>
              </button>
            ) : (
              <>
                <Link
                  href="/login"
                  className="bg-white text-pink-600 hover:bg-pink-50 px-5 py-2 rounded-lg transition font-bold shadow-lg"
                >
                  {t.nav.login}
                </Link>
                <Link
                  href="/register"
                  className="bg-white text-pink-600 hover:bg-pink-50 px-5 py-2 rounded-lg transition font-bold shadow-lg"
                >
                  {t.nav.register}
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-lg hover:bg-pink-700/50 transition"
          >
            <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
              {mobileMenuOpen ? (
                <path
                  fillRule="evenodd"
                  d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                  clipRule="evenodd"
                />
              ) : (
                <path
                  fillRule="evenodd"
                  d="M3 5a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM3 10a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM3 15a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z"
                  clipRule="evenodd"
                />
              )}
            </svg>
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden pb-4 space-y-2">
            <Link
              href="/"
              className="block px-4 py-2 hover:bg-pink-700/50 rounded-lg transition"
            >
              {t.nav.home}
            </Link>
            <Link
              href="/bouquets"
              className="block px-4 py-2 hover:bg-pink-700/50 rounded-lg transition"
            >
              {t.nav.bouquets}
            </Link>
            <Link
              href="/flowers"
              className="block px-4 py-2 hover:bg-pink-700/50 rounded-lg transition"
            >
              {t.nav.flowers}
            </Link>
            <Link
              href="/cart"
              className="block px-4 py-2 hover:bg-pink-700/50 rounded-lg transition"
            >
              {t.nav.cart} {cartCount > 0 && `(${cartCount})`}
            </Link>
            {isAuthenticated && (
              <>
                <Link
                  href="/profile"
                  className="block px-4 py-2 hover:bg-pink-700/50 rounded-lg transition"
                >
                  {t.nav.profile}
                </Link>
                <Link
                  href="/orders"
                  className="block px-4 py-2 hover:bg-pink-700/50 rounded-lg transition"
                >
                  {t.nav.orders}
                </Link>
                <Link
                  href="/notifications"
                  className="block px-4 py-2 hover:bg-pink-700/50 rounded-lg transition"
                >
                  {t.nav.notifications} {unreadCount > 0 && `(${unreadCount})`}
                </Link>
              </>
            )}
            <div className="pt-4 border-t border-white border-opacity-20 space-y-2">
              <button
                onClick={toggleLanguage}
                className="w-full px-4 py-2 bg-white bg-opacity-20 hover:bg-opacity-30 rounded-lg transition text-left"
              >
                {language.toUpperCase()}
              </button>
              {isAuthenticated ? (
                <button
                  onClick={handleLogout}
                  className="w-full px-4 py-2 bg-white text-pink-600 hover:bg-pink-50 rounded-lg transition font-bold"
                >
                  {t.nav.logout}
                </button>
              ) : (
                <>
                  <Link
                    href="/login"
                    className="block px-4 py-2 bg-white text-pink-600 bg-opacity-20 hover:bg-opacity-30 rounded-lg transition"
                  >
                    {t.nav.login}
                  </Link>
                  <Link
                    href="/register"
                    className="block px-4 py-2 text-pink-600 hover:bg-pink-50 rounded-lg transition font-bold"
                  >
                    {t.nav.register}
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
