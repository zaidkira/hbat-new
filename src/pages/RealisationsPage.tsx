import React, { useState, useEffect } from 'react';
import { ImageWithFallback } from '../components/figma/ImageWithFallback';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { SEOHead } from '../components/SEOHead';
import { MapPin, Calendar, ArrowLeftRight, X } from 'lucide-react';

interface RealisationsPageProps {
  onNavigate: (page: string) => void;
}

interface Realization {
  id: string;
  title: string;
  location: string;
  image: string;
  date: string;
}

interface Project {
  title: string;
  location: string;
  date: string;
  category: 'Ravalement' | 'Isolation' | 'Peinture' | 'Échafaudage';
  description: string;
  beforeImage: string;
  afterImage: string;
}

export function RealisationsPage({ onNavigate }: RealisationsPageProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('Tous');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);

  // Load realizations from admin dashboard
  useEffect(() => {
    const loadRealizations = async () => {
      // 1. Load from local storage immediately for speed
      const stored = localStorage.getItem('hbat-realizations');
      let adminRealizations: Realization[] = stored ? JSON.parse(stored) : [];

      // Update UI with stored data first
      updateProjectsList(adminRealizations);

      // 2. Fetch fresh data from server
      try {
        const { fetchRealisations } = await import('../utils/articleStorage');
        const freshData = await fetchRealisations();
        if (freshData && freshData.length > 0) {
          updateProjectsList(freshData);
        }
      } catch (error) {
        console.error('Failed to fetch realisations:', error);
      }
    };

    const updateProjectsList = (adminRealizations: Realization[]) => {
      // Convert admin realizations to Project format
      const adminProjects: Project[] = adminRealizations.map(realization => ({
        title: realization.title || 'Réalisation H-BAT',
        location: realization.location || 'Paris',
        date: realization.date || new Date().toLocaleDateString('fr-FR', { year: 'numeric' }),
        category: 'Ravalement' as const, // Default category, you can extract from title if needed
        description: `Projet réalisé à ${realization.location}`,
        beforeImage: realization.image,
        afterImage: realization.image
      }));

      // Update state with only admin projects
      setProjects(adminProjects);
    };

    loadRealizations();
  }, []);

  return (
    <>
      <SEOHead
        title="Nos Réalisations - H-BAT Rénovation Paris | Projets de Rénovation"
        description="Découvrez nos réalisations : ravalement, isolation, peinture à Paris et Île-de-France. +500 chantiers réussis depuis 2019."
        canonical="https://www.hbatrenovation.com/realisations"
        image="https://lh3.googleusercontent.com/d/1zVzW4QYM7_O9JVlF8tzg6fVE2fCPR1vB=w1000"
      />

      <section className="bg-gradient-to-r from-blue-900 to-blue-700 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-5xl mb-6">Nos Réalisations</h1>
          <p className="text-xl text-blue-100 max-w-3xl mx-auto">
            Découvrez une sélection de nos projets de rénovation à Paris et en Île-de-France.
            Plus de 500 chantiers réalisés depuis 2019.
          </p>
        </div>
      </section>

      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap justify-center gap-4 mb-12">
            <Button
              variant={selectedCategory === 'Tous' ? 'default' : 'outline'}
              onClick={() => setSelectedCategory('Tous')}
              className={selectedCategory === 'Tous' ? 'bg-blue-900' : ''}
            >
              Tous les projets
            </Button>
            <Button
              variant={selectedCategory === 'Ravalement' ? 'default' : 'outline'}
              onClick={() => setSelectedCategory('Ravalement')}
              className={selectedCategory === 'Ravalement' ? 'bg-blue-900' : ''}
            >
              Ravalement
            </Button>
            <Button
              variant={selectedCategory === 'Isolation' ? 'default' : 'outline'}
              onClick={() => setSelectedCategory('Isolation')}
              className={selectedCategory === 'Isolation' ? 'bg-blue-900' : ''}
            >
              Isolation
            </Button>
            <Button
              variant={selectedCategory === 'Peinture' ? 'default' : 'outline'}
              onClick={() => setSelectedCategory('Peinture')}
              className={selectedCategory === 'Peinture' ? 'bg-blue-900' : ''}
            >
              Peinture
            </Button>
            <Button
              variant={selectedCategory === 'Échafaudage' ? 'default' : 'outline'}
              onClick={() => setSelectedCategory('Échafaudage')}
              className={selectedCategory === 'Échafaudage' ? 'bg-blue-900' : ''}
            >
              Échafaudage
            </Button>
          </div>

          {projects.length === 0 ? (
            <div className="text-center py-16">
              <p className="text-gray-600 text-lg mb-4">Aucune réalisation disponible pour le moment.</p>
              <p className="text-gray-500 text-sm">Les projets seront ajoutés prochainement.</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {projects
                .filter(project => selectedCategory === 'Tous' || project.category === selectedCategory)
                .map((project) => (
                  <Card key={project.title} className="overflow-hidden hover:shadow-xl transition-shadow">
                    {/* Before/After Comparison */}
                    <div className="relative">
                      {project.beforeImage === project.afterImage ? (
                        // Combined before/after image (same URL)
                        <div
                          className="relative h-80 cursor-pointer"
                          onClick={() => setSelectedImage(project.beforeImage)}
                        >
                          <ImageWithFallback
                            src={project.beforeImage}
                            alt={`Réalisation ${project.category} - Avant et après rénovation ${project.location} par H-BAT Rénovation`}
                            className="w-full h-full object-cover"
                            width={800}
                            height={600}
                          />
                          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black via-black/60 to-transparent text-white text-center py-3">
                            <div className="flex justify-center gap-4 text-sm font-semibold">
                              <span className="bg-black/70 px-3 py-1 rounded">AVANT</span>
                              <ArrowLeftRight className="w-4 h-4 my-auto" />
                              <span className="bg-green-600/80 px-3 py-1 rounded">APRÈS</span>
                            </div>
                          </div>
                        </div>
                      ) : (
                        // Separate before/after images
                        <div className="grid grid-cols-2 gap-0">
                          <div
                            className="relative h-64 cursor-pointer"
                            onClick={() => setSelectedImage(project.beforeImage)}
                          >
                            <ImageWithFallback
                              src={project.beforeImage}
                              alt={`Avant rénovation ${project.category} ${project.location} - H-BAT Rénovation`}
                              className="w-full h-full object-cover"
                              width={400}
                              height={300}
                            />
                            <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-60 text-white text-center py-2 text-sm font-semibold">
                              AVANT
                            </div>
                          </div>
                          <div
                            className="relative h-64 cursor-pointer"
                            onClick={() => setSelectedImage(project.afterImage)}
                          >
                            <ImageWithFallback
                              src={project.afterImage}
                              alt={`Après rénovation ${project.category} ${project.location} - H-BAT Rénovation`}
                              className="w-full h-full object-cover"
                              width={400}
                              height={300}
                            />
                            <div className="absolute bottom-0 left-0 right-0 bg-green-600 bg-opacity-80 text-white text-center py-2 text-sm font-semibold">
                              APRÈS
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                    <div className="p-6">
                      <h3 className="text-xl mb-3 font-bold text-gray-800">{project.title}</h3>
                      <p className="text-gray-600 mb-4">{project.description}</p>
                      <div className="space-y-2 text-sm text-gray-500">
                        <div className="flex items-center gap-2">
                          <MapPin className="w-4 h-4" />
                          <span>{project.location}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4" />
                          <span>{project.date}</span>
                        </div>
                      </div>
                    </div>
                  </Card>
                ))}
            </div>
          )}

          <div className="text-center mt-12">
            <p className="text-gray-600 mb-6">Vous avez un projet similaire ?</p>
            <Button
              size="lg"
              onClick={() => onNavigate('contact')}
              className="bg-orange-500 hover:bg-orange-600"
            >
              Demander un Devis Gratuit
            </Button>
          </div>
        </div>
      </section>

      {/* Image Modal/Lightbox */}
      {selectedImage && (
        <div
          className="fixed inset-0 bg-black bg-opacity-80 z-50 flex items-center justify-center p-4"
          onClick={() => setSelectedImage(null)}
        >
          <button
            onClick={() => setSelectedImage(null)}
            className="absolute top-4 right-4 text-white hover:text-gray-300 transition-colors z-10 bg-black/50 rounded-full p-2"
            aria-label="Fermer"
          >
            <X className="w-6 h-6" />
          </button>
          <div
            className="max-w-4xl max-h-[80vh] bg-white rounded-lg shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <ImageWithFallback
              src={selectedImage}
              alt="Réalisation H-BAT Rénovation - Image détaillée du projet de rénovation"
              className="w-full h-full object-contain"
              width={1200}
              height={900}
            />
          </div>
        </div>
      )}
    </>
  );
}
