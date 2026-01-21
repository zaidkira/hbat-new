import React, { useState, useEffect } from 'react';
import { ImageWithFallback } from '../components/figma/ImageWithFallback';
import { Card } from '../components/ui/card';
import { SEOHead } from '../components/SEOHead';
import { Calendar, MapPin } from 'lucide-react';

interface ActualitesPageProps {
  onNavigate: (page: string) => void;
}

interface Actualite {
  id: string;
  title: string;
  excerpt?: string; // Optional for backward compatibility
  description?: string; // New field from admin
  date: string;
  author?: string; // Optional for backward compatibility
  location?: string; // New field from admin
  category?: string; // Optional
  image: string;
}

export function ActualitesPage({ onNavigate }: ActualitesPageProps) {
  const [articles, setArticles] = useState<Actualite[]>([]);

  useEffect(() => {
    const loadActualites = async () => {
      // 1. Load from local storage immediately for speed
      const stored = localStorage.getItem('hbat-actualites');
      let loadedArticles = stored ? JSON.parse(stored) : [];

      // If no local data, fallback to defaults initially
      if (loadedArticles.length === 0) {
        loadedArticles = getDefaultArticles();
      }

      updateArticlesList(loadedArticles);

      // 2. Fetch fresh data from server
      try {
        const { fetchActualites } = await import('../utils/articleStorage');
        const freshData = await fetchActualites();

        if (freshData && freshData.length > 0) {
          updateArticlesList(freshData);
        }
      } catch (error) {
        console.error('Failed to fetch actualites:', error);
      }
    };

    const updateArticlesList = (rawArticles: any[]) => {
      // Convert admin format to display format
      // Admin format: title, description, location, image, date
      const convertedArticles = rawArticles.map((article: any) => ({
        ...article,
        description: article.description || article.excerpt || '',
        location: article.location || 'Paris'
      }));
      setArticles(convertedArticles);
    };

    loadActualites();
  }, []);

  const getDefaultArticles = (): Actualite[] => {
    return [
      {
        id: '1',
        title: 'MaPrimeRénov\' 2025 : Les Nouveautés à Connaître',
        excerpt: 'Découvrez les changements majeurs de MaPrimeRénov\' en 2025 et comment en bénéficier pour vos travaux d\'isolation.',
        date: '1 Novembre 2025',
        author: 'Équipe H-BAT',
        category: 'Aides Financières',
        image: 'https://lh3.googleusercontent.com/d/1UzaDFph0QkCFZb8nHAwsGSffhUxyIZmf=w1000'
      },
      {
        id: '2',
        title: 'Ravalement Obligatoire à Paris : Ce Que Dit la Loi en 2025',
        excerpt: 'L\'obligation de ravalement tous les 10 ans à Paris : démarches, sanctions et conseils pour être en règle.',
        date: '25 Octobre 2025',
        author: 'Équipe H-BAT',
        category: 'Réglementation',
        image: 'https://lh3.googleusercontent.com/d/1PjU7ZY3i3SRyzFV9UtQB9wtSSi2W9fCu=w1080'
      },
      {
        id: '3',
        title: 'Isolation Thermique : ROI et Économies d\'Énergie',
        excerpt: 'Combien pouvez-vous économiser avec une ITE ? Analyse chiffrée du retour sur investissement.',
        date: '18 Octobre 2025',
        author: 'Expert Énergie',
        category: 'Conseils',
        image: 'https://images.unsplash.com/photo-1607400201889-565b1ee75f8e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx0aGVybWFsJTIwaW5zdWxhdGlvbiUyMGNvbnN0cnVjdGlvbnxlbnwxfHx8fDE3NjE5NjUzMDF8MA&ixlib=rb-4.1.0&q=80&w=1080'
      },
      {
        id: '4',
        title: 'Guide : Choisir la Bonne Peinture Intérieure',
        excerpt: 'Mat, satiné ou brillant ? Découvrez quelle finition choisir pour chaque pièce de votre logement.',
        date: '10 Octobre 2025',
        author: 'Équipe H-BAT',
        category: 'Guide Pratique',
        image: 'https://lh3.googleusercontent.com/d/1a7IkoN-_IcmO5x_hH1jKmlZYwZWub1MN=w1000'
      },
      {
        id: '5',
        title: 'Ravalement ou Nettoyage de Façade : Comment Choisir ?',
        excerpt: 'Les critères pour déterminer si votre façade nécessite un simple nettoyage ou un ravalement complet.',
        date: '2 Octobre 2025',
        author: 'Expert Façades',
        category: 'Conseils',
        image: 'https://lh3.googleusercontent.com/d/1a5jLnjFXaYcj203iC-l1Z_VMsKN5t3fF=w1080'
      },
      {
        id: '6',
        title: 'Copropriété : Organiser un Vote pour des Travaux',
        excerpt: 'Syndics : comment présenter et faire voter un projet de ravalement en assemblée générale.',
        date: '20 Septembre 2025',
        author: 'Conseiller Copropriété',
        category: 'Syndics',
        image: 'https://images.unsplash.com/photo-1758518730384-be3d205838e8?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxidXNpbmVzcyUyMHByb2Zlc3Npb25hbCUyMGhhbmRzaGFrZXxlbnwxfHx8fDE3NjE5NjcxMTF8MA&ixlib=rb-4.1.0&q=80&w=1080'
      }
    ];
  };

  return (
    <>
      <SEOHead
        title="Blog Rénovation H-BAT | Conseils & Actualités Paris"
        description="Actualités, conseils et guides pratiques sur la rénovation : ravalement, isolation, aides MaPrimeRénov', réglementation à Paris."
        canonical="https://www.hbatrenovation.com/actualites"
      />

      <section className="bg-gradient-to-r from-blue-900 to-blue-700 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-5xl mb-6">Nos Travaux au Quotidien</h1>
          <p className="text-xl text-blue-100 max-w-3xl mx-auto">
            Découvrez nos réalisations et travaux de rénovation en cours à Paris et en Île-de-France
          </p>
        </div>
      </section>

      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {articles.length > 0 ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {articles.map((article) => (
                <Card key={article.id || article.title} className="overflow-hidden hover:shadow-xl transition-shadow">
                  <div className="relative h-64">
                    <ImageWithFallback
                      src={article.image}
                      alt={article.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-6">
                    <h3 className="text-xl font-bold mb-3 line-clamp-2 text-gray-900">{article.title}</h3>
                    <p className="text-gray-600 mb-4 line-clamp-4 text-sm leading-relaxed">
                      {article.description || article.excerpt}
                    </p>
                    <div className="flex items-center gap-4 text-xs text-gray-500 pt-4 border-t">
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4" />
                        <span className="font-medium">{article.location || 'Paris'}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4" />
                        <span>{article.date}</span>
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-gray-500 text-lg">Aucune actualité disponible pour le moment.</p>
              <p className="text-gray-400 text-sm mt-2">Les travaux en cours seront ajoutés prochainement.</p>
            </div>
          )}
        </div>
      </section>

    </>
  );
}
