import React, { useState, useEffect } from 'react';
import { HelmetProvider } from 'react-helmet-async';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { Chatbot } from './components/Chatbot';
import { HomePage } from './pages/HomePage';
import { ServicesPage } from './pages/ServicesPage';
import { RavalementFacadePage } from './pages/RavalementFacadePage';
import { PeintureInterieurePage } from './pages/PeintureInterieurePage';
import { IsolationThermiquePage } from './pages/IsolationThermiquePage';
import { EchafaudagePage } from './pages/EchafaudagePage';
import { ContactPage } from './pages/ContactPage';
import { EstimationPage } from './pages/EstimationPage';
import { RealisationsPage } from './pages/RealisationsPage';
import { ActualitesPage } from './pages/ActualitesPage';
import { NewsPage } from './pages/NewsPage';
import { ServiceArticlePage } from './pages/ServiceArticlePage';
import { ParticuliersPage, SyndicsPage, ProfessionnelsPage, ClientsOverviewPage } from './pages/ClientsPages';
import { AdminDashboard } from './pages/AdminDashboard';

// Importer les fonctions de démonstration (disponibles dans la console)
// Temporarily disabled to debug white screen
// import './utils/globalDemo';

export default function App() {
  // Initialize from URL hash if present
  const getInitialPage = () => {
    if (typeof window !== 'undefined') {
      const hash = window.location.hash.replace('#', '');
      if (hash) {
        return hash;
      }
    }
    return 'home';
  };

  const [currentPage, setCurrentPage] = useState(getInitialPage());

  const navigate = (page: string) => {
    setCurrentPage(page);
    // Update URL hash
    if (typeof window !== 'undefined') {
      window.location.hash = page;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Listen for hash changes (for direct navigation)
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace('#', '');
      if (hash && hash !== currentPage) {
        setCurrentPage(hash);
      }
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [currentPage]);

  // Scroll to top on page change
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [currentPage]);

  const renderPage = () => {
    // Handle service article pages (service-article-{articleId})
    if (currentPage.startsWith('service-article-')) {
      const articleId = currentPage.replace('service-article-', '');
      return <ServiceArticlePage onNavigate={navigate} articleId={articleId} />;
    }

    switch (currentPage) {
      case 'home':
        return <HomePage onNavigate={navigate} />;
      case 'services':
        return <ServicesPage onNavigate={navigate} />;
      case 'ravalement-facade':
        return <RavalementFacadePage onNavigate={navigate} />;
      case 'peinture-interieure':
        return <PeintureInterieurePage onNavigate={navigate} />;
      case 'isolation-thermique':
        return <IsolationThermiquePage onNavigate={navigate} />;
      case 'echafaudage':
        return <EchafaudagePage onNavigate={navigate} />;
      case 'particuliers':
        return <ParticuliersPage onNavigate={navigate} />;
      case 'syndics':
        return <SyndicsPage onNavigate={navigate} />;
      case 'professionnels':
        return <ProfessionnelsPage onNavigate={navigate} />;
      case 'realisations':
        return <RealisationsPage onNavigate={navigate} />;
      case 'news':
        return <NewsPage onNavigate={navigate} />;
      case 'actualites':
        return <ActualitesPage onNavigate={navigate} />;
      case 'contact':
        return <ContactPage onNavigate={navigate} />;
      case 'estimation':
        return <EstimationPage onNavigate={navigate} />;
      case 'clients':
        return <ClientsOverviewPage onNavigate={navigate} />;
      case 'habib':
      case 'admin':
        return <AdminDashboard onNavigate={navigate} />;
      default:
        return <HomePage onNavigate={navigate} />;
    }
  };

  // Don't show header/footer/chatbot on admin page
  const isAdminPage = currentPage === 'habib' || currentPage === 'admin';

  return (
    <HelmetProvider>
      <div className="min-h-screen bg-white">
        {!isAdminPage && <Header currentPage={currentPage} onNavigate={navigate} />}
        <main>
          {renderPage()}
        </main>
        {!isAdminPage && <Footer onNavigate={navigate} />}
        {!isAdminPage && <Chatbot />}
      </div>
    </HelmetProvider>
  );
}

// Placeholder page for services/clients overview
function ComingSoonPage({ title, onNavigate }: { title: string; onNavigate: (page: string) => void }) {
  const titles = {
    'services': 'Nos Services',
    'clients': 'Nos Clients'
  };

  return (
    <div className="py-20 px-4 text-center">
      <h1 className="text-4xl mb-4">{titles[title as keyof typeof titles] || title}</h1>
      <p className="text-xl text-gray-600 mb-8">Page en construction</p>
      <button onClick={() => onNavigate('home')} className="text-blue-900 hover:underline">
        Retour à l'accueil
      </button>
    </div>
  );

}
