import React, { useState, useEffect } from 'react';
import { Cookie, Settings, X, Check, Shield, Info, ExternalLink } from 'lucide-react';
import { Button } from './ui/button';
import { Switch } from './ui/switch';
import {
    getCookiePreferences,
    saveCookiePreferences,
    acceptAllCookies,
    rejectAllCookies,
    type CookiePreferences,
} from '../utils/cookieConsent';
import { reinitializeAnalytics } from '../utils/analytics';

interface CookieConsentProps {
    googleAnalyticsId?: string;
    facebookPixelId?: string;
    inline?: boolean;
}

export function CookieConsent({ googleAnalyticsId, facebookPixelId, inline = false }: CookieConsentProps) {
    const [showBanner, setShowBanner] = useState(false);
    const [showSettings, setShowSettings] = useState(false);
    const [showFloatingButton, setShowFloatingButton] = useState(false);
    const [isClosing, setIsClosing] = useState(false);

    const [preferences, setPreferences] = useState<CookiePreferences>({
        essential: true,
        analytics: false,
        marketing: false,
        functional: false,
        timestamp: Date.now(),
    });

    useEffect(() => {
        // Check if user has already given consent
        const stored = getCookiePreferences();
        if (!stored) {
            // Show details after a short delay for better UX
            const timer = setTimeout(() => setShowBanner(true), 1000);
            return () => clearTimeout(timer);
        } else {
            setPreferences(stored);
            setShowFloatingButton(true);

            // Initialize analytics if consent was already given
            initAnalytics(stored);
        }

        // Listen for custom event to reopen cookie settings
        const handleOpenSettings = () => {
            setShowSettings(true);
            setShowBanner(false);
        };

        window.addEventListener('openCookieSettings', handleOpenSettings);
        return () => {
            window.removeEventListener('openCookieSettings', handleOpenSettings);
        };
    }, [googleAnalyticsId, facebookPixelId]);

    const initAnalytics = (prefs: CookiePreferences) => {
        if (googleAnalyticsId && prefs.analytics) {
            import('../utils/analytics').then(({ initializeGoogleAnalytics }) => {
                initializeGoogleAnalytics(googleAnalyticsId);
            });
        }
        if (facebookPixelId && prefs.marketing) {
            import('../utils/analytics').then(({ initializeFacebookPixel }) => {
                initializeFacebookPixel(facebookPixelId);
            });
        }
    };

    const closeBanner = () => {
        setIsClosing(true);
        setTimeout(() => {
            setShowBanner(false);
            setIsClosing(false);
            setShowFloatingButton(true);
        }, 300); // Match transition duration
    };

    const handleAcceptAll = () => {
        acceptAllCookies();
        const newPrefs = {
            essential: true,
            analytics: true,
            marketing: true,
            functional: true,
            timestamp: Date.now(),
        };
        setPreferences(newPrefs);
        closeBanner();
        setShowSettings(false);

        reinitializeAnalytics(googleAnalyticsId, facebookPixelId);
    };

    const handleRejectAll = () => {
        rejectAllCookies();
        const newPrefs = {
            essential: true,
            analytics: false,
            marketing: false,
            functional: false,
            timestamp: Date.now(),
        };
        setPreferences(newPrefs);
        closeBanner();
        setShowSettings(false);

        reinitializeAnalytics(googleAnalyticsId, facebookPixelId);
    };

    const handleSaveSettings = () => {
        saveCookiePreferences(preferences);
        closeBanner();
        setShowSettings(false);

        reinitializeAnalytics(googleAnalyticsId, facebookPixelId);
    };

    const handleToggleCategory = (category: keyof CookiePreferences) => {
        if (category === 'essential' || category === 'timestamp') return;

        setPreferences((prev) => ({
            ...prev,
            [category]: !prev[category],
        }));
    };

    // If inline (e.g., in footer/privacy page), always show simplified view
    if (inline) {
        return (
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-6">
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <Cookie className="w-5 h-5 text-blue-900" />
                    Paramètres des cookies
                </h3>
                <p className="text-sm text-gray-600 mb-4">
                    Vous pouvez modifier vos préférences à tout moment ci-dessous.
                </p>
                <div className="flex flex-wrap gap-3">
                    <Button onClick={handleAcceptAll} className="bg-blue-900 hover:bg-blue-800 text-white">
                        Tout accepter
                    </Button>
                    <Button onClick={() => setShowSettings(true)} variant="outline">
                        Gérer mes préférences
                    </Button>
                </div>
            </div>
        );
    }

    return (
        <>
            {/* Floating Re-open Button */}
            {showFloatingButton && !showBanner && !showSettings && (
                <button
                    onClick={() => setShowSettings(true)}
                    className="fixed bottom-4 left-4 z-[9990] bg-white p-3 rounded-full shadow-lg border border-gray-100 hover:shadow-xl hover:scale-105 transition-all duration-300 group"
                    title="Paramètres des cookies"
                >
                    <Cookie className="w-6 h-6 text-blue-900 group-hover:rotate-12 transition-transform" />
                </button>
            )}

            {/* Main Banner */}
            {(showBanner || isClosing) && !showSettings && (
                <div
                    className={`fixed bottom-0 left-0 right-0 z-[9999] p-4 md:p-6 transition-all duration-500 ease-in-out ${isClosing ? 'translate-y-full opacity-0' : 'translate-y-0 opacity-100'
                        }`}
                >
                    <div className="max-w-5xl mx-auto">
                        <div className="bg-white/95 backdrop-blur-md border border-gray-200/50 shadow-2xl rounded-2xl p-6 md:p-8 flex flex-col lg:flex-row gap-6 items-center lg:items-start text-center lg:text-left">

                            <div className="flex-shrink-0 bg-blue-50 p-3 rounded-full">
                                <Shield className="w-8 h-8 text-blue-900" />
                            </div>

                            <div className="flex-1 space-y-3">
                                <h3 className="text-xl font-bold text-gray-900">
                                    Nous respectons votre vie privée
                                </h3>
                                <p className="text-gray-600 leading-relaxed max-w-3xl">
                                    Nous utilisons des cookies pour améliorer votre expérience, analyser le trafic et personnaliser le contenu.
                                    En cliquant sur "Tout accepter", vous consentez à notre utilisation des cookies.
                                    Vous pouvez gérer vos préférences à tout moment via le bouton de paramètres.
                                </p>
                                <div className="text-sm">
                                    <a href="/legal" className="text-blue-900 hover:text-blue-700 underline underline-offset-4 flex items-center justify-center lg:justify-start gap-1 inline-flex">
                                        Voir notre politique de confidentialité
                                        <ExternalLink className="w-3 h-3" />
                                    </a>
                                </div>
                            </div>

                            <div className="flex flex-wrap justify-center gap-3 min-w-[300px]">
                                <Button
                                    onClick={handleAcceptAll}
                                    className="bg-blue-900 hover:bg-blue-800 text-white px-8 h-12 rounded-xl text-base shadow-lg hover:shadow-blue-900/20 transition-all font-semibold"
                                >
                                    Tout accepter
                                </Button>
                                <Button
                                    onClick={() => setShowSettings(true)}
                                    variant="outline"
                                    className="border-gray-300 hover:bg-gray-50 px-6 h-12 rounded-xl text-base font-medium"
                                >
                                    <Settings className="w-4 h-4 mr-2" />
                                    Paramétrer
                                </Button>
                                <button
                                    onClick={handleRejectAll}
                                    className="text-gray-500 hover:text-gray-700 text-sm font-medium px-4 py-2 hover:bg-gray-100 rounded-lg transition-colors"
                                >
                                    Continuer sans accepter
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Detailed Settings Modal */}
            {showSettings && (
                <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
                    {/* Backdrop */}
                    <div
                        className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
                        onClick={() => setShowSettings(false)}
                    />

                    {/* Modal Content */}
                    <div className="bg-white relative w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col animate-in fade-in zoom-in-95 duration-200">
                        {/* Header */}
                        <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
                            <div className="flex items-center gap-3">
                                <div className="bg-blue-100 p-2 rounded-lg">
                                    <Settings className="w-5 h-5 text-blue-900" />
                                </div>
                                <h2 className="text-xl font-bold text-gray-900">Préférences des cookies</h2>
                            </div>
                            <button
                                onClick={() => setShowSettings(false)}
                                className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-400 hover:text-gray-600"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Scrollable Content */}
                        <div className="flex-1 overflow-y-auto p-6 space-y-6">
                            <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 flex gap-3">
                                <Info className="w-5 h-5 text-blue-900 flex-shrink-0 mt-0.5" />
                                <p className="text-sm text-blue-900 leading-relaxed">
                                    Personnalisez vos préférences de consentement pour chaque catégorie de cookie.
                                    Les cookies essentiels sont nécessaires au bon fonctionnement du site et ne peuvent pas être désactivés.
                                </p>
                            </div>

                            {/* Categories */}
                            <div className="space-y-4">
                                {/* Essential */}
                                <div className="group border border-gray-200 rounded-xl p-5 hover:border-blue-200 transition-colors bg-white">
                                    <div className="flex items-start justify-between gap-4">
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2 mb-1">
                                                <h3 className="font-bold text-gray-900">Cookies Essentiels</h3>
                                                <span className="bg-blue-100 text-blue-800 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">Requis</span>
                                            </div>
                                            <p className="text-sm text-gray-500 leading-relaxed">
                                                Nécessaires pour la sécurité, la navigation et les fonctionnalités de base du site (exemple : mémorisation de votre session de connexion).
                                            </p>
                                        </div>
                                        <Switch checked={true} disabled className="mt-1" />
                                    </div>
                                </div>

                                {/* Functional */}
                                <div className="group border border-gray-200 rounded-xl p-5 hover:border-blue-200 transition-colors bg-white">
                                    <div className="flex items-start justify-between gap-4">
                                        <div className="flex-1">
                                            <h3 className="font-bold text-gray-900 mb-1">Cookies Fonctionnels</h3>
                                            <p className="text-sm text-gray-500 leading-relaxed">
                                                Permettent au site de se souvenir de vos choix (comme votre nom d'utilisateur, la langue ou la région) pour offrir des fonctionnalités améliorées.
                                            </p>
                                        </div>
                                        <Switch
                                            checked={preferences.functional}
                                            onCheckedChange={() => handleToggleCategory('functional')}
                                            className="mt-1"
                                        />
                                    </div>
                                </div>

                                {/* Analytics */}
                                <div className="group border border-gray-200 rounded-xl p-5 hover:border-blue-200 transition-colors bg-white">
                                    <div className="flex items-start justify-between gap-4">
                                        <div className="flex-1">
                                            <h3 className="font-bold text-gray-900 mb-1">Cookies Analytiques</h3>
                                            <p className="text-sm text-gray-500 leading-relaxed">
                                                Nous aident à comprendre comment les visiteurs interagissent avec le site, le nombre de visites, etc., pour améliorer nos services.
                                            </p>
                                        </div>
                                        <Switch
                                            checked={preferences.analytics}
                                            onCheckedChange={() => handleToggleCategory('analytics')}
                                            className="mt-1"
                                        />
                                    </div>
                                </div>

                                {/* Marketing */}
                                <div className="group border border-gray-200 rounded-xl p-5 hover:border-blue-200 transition-colors bg-white">
                                    <div className="flex items-start justify-between gap-4">
                                        <div className="flex-1">
                                            <h3 className="font-bold text-gray-900 mb-1">Cookies Marketing</h3>
                                            <p className="text-sm text-gray-500 leading-relaxed">
                                                Utilisés pour suivre les visiteurs sur les sites web afin d'afficher des publicités pertinentes et engageantes pour l'utilisateur individuel.
                                            </p>
                                        </div>
                                        <Switch
                                            checked={preferences.marketing}
                                            onCheckedChange={() => handleToggleCategory('marketing')}
                                            className="mt-1"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Footer */}
                        <div className="p-6 border-t border-gray-100 bg-gray-50/50 flex flex-col sm:flex-row gap-3 justify-end">
                            <Button
                                onClick={handleRejectAll}
                                variant="outline"
                                className="w-full sm:w-auto font-medium"
                            >
                                Tout refuser
                            </Button>
                            <Button
                                onClick={handleAcceptAll}
                                variant="outline"
                                className="w-full sm:w-auto font-medium"
                            >
                                Tout accepter
                            </Button>
                            <Button
                                onClick={handleSaveSettings}
                                className="w-full sm:w-auto bg-blue-900 hover:bg-blue-800 text-white font-semibold shadow-md"
                            >
                                <Check className="w-4 h-4 mr-2" />
                                Enregistrer mes choix
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
