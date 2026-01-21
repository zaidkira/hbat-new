import React, { useState, useEffect } from 'react';
import { SEOHead } from '../components/SEOHead';
import { Card } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { Calendar, Tag, ArrowRight, Loader2, Phone } from 'lucide-react';
// Admin controls all news articles - no auto-generated articles
import { getAllStoredArticles } from '../utils/articleStorage';

interface NewsPageProps {
  onNavigate: (page: string) => void;
}

interface NewsArticle {
  id: string;
  title: string;
  description: string;
  category: 'ravalement' | 'peinture' | 'isolation' | 'echafaudage';
  date: string;
  imageUrl: string;
  source?: string;
}

export function NewsPage({ onNavigate }: NewsPageProps) {
  const [news, setNews] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  // Fonction pour récupérer les actualités via API
  useEffect(() => {
    const fetchNewsData = async () => {
      setLoading(true);
      console.log('🔄 Chargement des articles News...');

      try {
        // Import dynamically to avoid circular dependencies if any, or just good practice here since we modified the util
        const { fetchNews, getAllStoredArticles } = await import('../utils/articleStorage');

        // 1. First, load from local storage to show something immediately
        const storedArticles = getAllStoredArticles();
        processAndSetArticles(storedArticles);

        // 2. Then fetch from server
        console.log('📡 Récupération depuis le serveur...');
        const freshArticles = await fetchNews();
        processAndSetArticles(freshArticles);

      } catch (error) {
        console.error('Erreur lors du chargement des actualités:', error);
      } finally {
        setLoading(false);
      }
    };

    const processAndSetArticles = (articles: any[]) => {
      // Convert stored articles to NewsArticle format
      const newsArticles: NewsArticle[] = articles.map(stored => ({
        id: stored.id,
        title: stored.title,
        description: stored.description,
        category: stored.category,
        date: stored.date,
        imageUrl: stored.imageUrl,
        source: stored.source
      }));

      // Filtrer strictement pour ne garder QUE les 4 services
      const validServices = ['ravalement', 'peinture', 'isolation', 'echafaudage'];

      // Afficher UNIQUEMENT les articles créés par l'admin
      const adminArticles = newsArticles.filter(article => {
        const isValidService = validServices.includes(article.category);
        const isAdminSource = article.source === 'Admin';
        return isValidService && isAdminSource;
      });

      // Trier par date (plus récent en premier)
      adminArticles.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

      setNews(adminArticles);
    };

    fetchNewsData();

    // Écouter les changements dans localStorage pour recharger automatiquement
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'hbat-articles') {
        fetchNewsData();
      }
    };

    window.addEventListener('storage', handleStorageChange);

    // Vérifier périodiquement les changements (toutes les 5 secondes)
    const interval = setInterval(() => {
      fetchNewsData();
    }, 5000);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      clearInterval(interval);
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const categories = [
    { id: 'all', label: 'Toutes', color: 'bg-gray-100 text-gray-800' },
    { id: 'ravalement', label: 'Ravalement', color: 'bg-blue-100 text-blue-800' },
    { id: 'peinture', label: 'Peinture', color: 'bg-purple-100 text-purple-800' },
    { id: 'isolation', label: 'Isolation', color: 'bg-green-100 text-green-800' },
    { id: 'echafaudage', label: 'Échafaudage', color: 'bg-orange-100 text-orange-800' }
  ];

  const getCategoryColor = (category: string) => {
    const cat = categories.find(c => c.id === category);
    return cat?.color || 'bg-gray-100 text-gray-800';
  };

  const filteredNews = selectedCategory === 'all'
    ? news
    : news.filter(article => article.category === selectedCategory);

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  return (
    <>
      <SEOHead
        title="Actualités Rénovation | H-BAT Rénovation Paris"
        description="Suivez toutes les actualités sur le ravalement de façade, la peinture intérieure, l'isolation thermique et les échafaudages à Paris. Conseils d'experts et nouvelles réglementations."
        canonical="https://www.hbatrenovation.com/news"
      />

      {/* Hero */}
      <section className="bg-gradient-to-r from-blue-900 to-blue-700 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-5xl mb-6">Nos Services & Actualités</h1>
          <p className="text-xl text-blue-100 max-w-3xl mx-auto">
            Actualisations quotidiennes sur nos 4 services : Ravalement de Façade, Peinture Intérieure, Isolation Thermique et Échafaudage
          </p>
        </div>
      </section>

      {/* Filtres par catégorie */}
      <section className="py-8 bg-gray-50 border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap justify-center gap-3">
            {categories.map((category) => (
              <Button
                key={category.id}
                variant={selectedCategory === category.id ? 'default' : 'outline'}
                onClick={() => setSelectedCategory(category.id)}
                className={selectedCategory === category.id ? 'bg-blue-900' : ''}
              >
                {category.label}
              </Button>
            ))}
          </div>
        </div>
      </section>

      {/* Liste des actualités */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20">
              <Loader2 className="w-12 h-12 animate-spin text-blue-900 mb-4" />
              <p className="text-gray-600">Chargement des actualités...</p>
            </div>
          ) : filteredNews.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-gray-600 text-lg">Aucune actualité disponible pour cette catégorie.</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredNews.map((article) => (
                <Card key={article.id} className="overflow-hidden hover:shadow-xl transition-shadow">
                  <div className="relative h-48 overflow-hidden">
                    <img
                      src={article.imageUrl}
                      alt={article.title}
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                    />
                    <Badge className={`absolute top-4 left-4 ${getCategoryColor(article.category)}`}>
                      <Tag className="w-3 h-3 mr-1" />
                      {categories.find(c => c.id === article.category)?.label}
                    </Badge>
                  </div>

                  <div className="p-6">
                    <div className="flex items-center gap-2 text-sm text-gray-500 mb-3 flex-wrap">
                      <Calendar className="w-4 h-4" />
                      <span>{formatDate(article.date)}</span>
                      {article.source === 'Admin' && (
                        <>
                          <span>•</span>
                          <Badge variant="outline" className="text-xs bg-blue-50 text-blue-700 border-blue-200">
                            Admin
                          </Badge>
                        </>
                      )}
                      {article.source && article.source !== 'Admin' && (
                        <>
                          <span>•</span>
                          <span>{article.source}</span>
                        </>
                      )}
                    </div>

                    <h3 className="text-xl mb-3 line-clamp-2">{article.title}</h3>
                    <p className="text-gray-600 mb-4 line-clamp-3">{article.description}</p>

                    <Button
                      variant="link"
                      className="p-0 h-auto text-blue-900 hover:text-blue-700"
                      onClick={() => onNavigate(`service-article-${article.id}`)}
                    >
                      Lire la suite
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Newsletter */}
      <section className="py-16 bg-blue-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl mb-4">Restez informé de nos actualités</h2>
          <p className="text-gray-600 mb-8">
            Inscrivez-vous à notre newsletter pour recevoir les dernières nouveautés et conseils d'experts
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center max-w-md mx-auto">
            <input
              type="email"
              placeholder="Votre email"
              className="px-4 py-3 rounded-lg border border-gray-300 flex-1"
            />
            <Button className="bg-blue-900 hover:bg-blue-800">
              S'abonner
            </Button>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-gradient-to-r from-orange-500 to-orange-600 text-white py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl mb-6">Un Projet de Rénovation ?</h2>
          <p className="text-xl mb-8">
            Contactez nos experts pour un devis gratuit sous 24h
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Button
              size="lg"
              onClick={() => onNavigate('contact')}
              className="bg-white text-orange-600 hover:bg-gray-100"
            >
              Demander un Devis
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="border-white text-white hover:bg-white/10"
              onClick={() => {
                const phone = document.createElement('a');
                phone.href = 'tel:+33177997286';
                phone.click();
              }}
            >
              <Phone className="mr-2 h-5 w-5" />
              01 77 99 72 86
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
