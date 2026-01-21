import React, { useState, useEffect } from 'react';
import { ImageWithFallback } from '../components/figma/ImageWithFallback';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { SEOHead } from '../components/SEOHead';
import { Check, Phone, Home, Building, Briefcase, Star, Loader2, MapPin } from 'lucide-react';

interface ClientsPageProps {
  onNavigate: (page: string) => void;
}

// Clients Overview Page Component
export function ClientsOverviewPage({ onNavigate }: ClientsPageProps) {
  const [avis, setAvis] = useState<any[]>([]);
  const [loadingAvis, setLoadingAvis] = useState(true);

  useEffect(() => {
    const fetchAvis = async () => {
      setLoadingAvis(true);
      try {
        const response = await fetch('/api/avis');
        const result = await response.json();
        
        if (result.success && result.avis) {
          setAvis(result.avis);
          console.log('Avis loaded:', result.avis.length);
        }
      } catch (error) {
        console.error('Error loading avis:', error);
      } finally {
        setLoadingAvis(false);
      }
    };

    fetchAvis();
  }, []);

  // Default avis if none loaded
  const displayAvis = avis.length > 0 ? avis : [
    {
      id: '1',
      name: 'Marie D.',
      location: 'Paris 15ème',
      service: 'Ravalement de façade',
      rating: 5,
      message: 'Excellent travail ! Équipe très professionnelle et respectueuse des délais.',
      date: '2024-01-15'
    },
    {
      id: '2',
      name: 'Pierre L.',
      location: 'Vanves',
      service: 'Peinture intérieure',
      rating: 5,
      message: 'Très satisfait, finitions parfaites. Je recommande vivement H-BAT Rénovation.',
      date: '2024-01-10'
    },
    {
      id: '3',
      name: 'Sophie M.',
      location: 'Paris 13ème',
      service: 'Ravalement + Peinture',
      rating: 5,
      message: 'Transformation impressionnante, je recommande ! Travail soigné et professionnel.',
      date: '2024-01-05'
    },
    {
      id: '4',
      name: 'Jean B.',
      location: 'Paris 11ème',
      service: 'Isolation thermique',
      rating: 5,
      message: 'Isolation très efficace, économies d\'énergie visibles. Équipe à l\'écoute.',
      date: '2024-01-03'
    },
    {
      id: '5',
      name: 'Claire T.',
      location: 'Montreuil',
      service: 'Échafaudage',
      rating: 5,
      message: 'Service rapide et sécurisé. Installation professionnelle.',
      date: '2023-12-28'
    },
    {
      id: '6',
      name: 'Marc R.',
      location: 'Paris 20ème',
      service: 'Rénovation complète',
      rating: 5,
      message: 'Projet complet réalisé dans les temps. Très satisfait du résultat final.',
      date: '2023-12-20'
    }
  ];

  return (
    <>
      <SEOHead
        title="Nos Clients - Témoignages & Réalisations | H-BAT Rénovation"
        description="Découvrez les témoignages de nos clients satisfaits et nos réalisations en ravalement, peinture, isolation à Paris. 4.9/5 ⭐"
        canonical="https://www.hbatrenovation.com/clients"
      />

      {/* Hero Section */}
      <section className="bg-gradient-to-r from-blue-900 to-blue-700 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-5xl md:text-6xl font-bold mb-6">Nos Clients</h1>
          <p className="text-xl md:text-2xl text-blue-100 max-w-3xl mx-auto">
            La satisfaction de nos clients est notre priorité. Découvrez leurs témoignages et nos réalisations.
          </p>
          <div className="flex justify-center items-center gap-2 mt-8">
            {[...Array(5)].map((_, i) => (
              <Star key={i} className="w-8 h-8 text-yellow-400 fill-yellow-400" />
            ))}
            <span className="text-3xl ml-3 font-bold">4.9/5</span>
            <span className="text-lg ml-2 text-blue-200">Basé sur 1000 avis</span>
          </div>
        </div>
      </section>

      {/* Client Reviews Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold mb-4 text-gray-900">Témoignages Clients</h2>
            <p className="text-xl text-gray-600">Ce que nos clients disent de nous</p>
          </div>

          {loadingAvis ? (
            <div className="text-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-blue-900 mx-auto mb-4" />
              <p className="text-gray-600">Chargement des témoignages...</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
              {displayAvis.slice(0, 6).map((review: any) => (
                <Card key={review.id} className="p-6 hover:shadow-lg transition-shadow">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h4 className="font-semibold text-gray-900 text-lg">{review.name}</h4>
                      <div className="flex items-center gap-2 text-sm text-gray-600 mt-1">
                        <MapPin className="w-4 h-4" />
                        <span>{review.location}</span>
                      </div>
                    </div>
                    <div className="flex gap-1">
                      {[...Array(review.rating || 5)].map((_, i) => (
                        <Star key={i} className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                      ))}
                    </div>
                  </div>
                  <p className="text-gray-700 mb-4 italic">"{review.message}"</p>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                      {review.service}
                    </span>
                    <span className="text-xs text-gray-400">{review.date}</span>
                  </div>
                </Card>
              ))}
            </div>
          )}

          <div className="text-center">
            <Button
              onClick={() => onNavigate('contact')}
              size="lg"
              className="bg-orange-500 hover:bg-orange-600 text-white"
            >
              Laissez votre avis
            </Button>
          </div>
        </div>
      </section>

      {/* Client Types Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold mb-4 text-gray-900">Nos Types de Clients</h2>
            <p className="text-xl text-gray-600">Nous accompagnons tous les profils</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <Card className="p-8 text-center hover:shadow-lg transition-shadow">
              <Home className="w-16 h-16 text-blue-600 mx-auto mb-4" />
              <h3 className="text-2xl font-bold mb-4">Particuliers</h3>
              <p className="text-gray-600 mb-6">
                Maisons, appartements, rénovation complète avec aides de l'État
              </p>
              <Button
                onClick={() => onNavigate('particuliers')}
                variant="outline"
                className="w-full"
              >
                En savoir plus
              </Button>
            </Card>

            <Card className="p-8 text-center hover:shadow-lg transition-shadow">
              <Building className="w-16 h-16 text-purple-600 mx-auto mb-4" />
              <h3 className="text-2xl font-bold mb-4">Syndics</h3>
              <p className="text-gray-600 mb-6">
                Copropriétés, AG, ravalement d'immeubles, gestion de projets
              </p>
              <Button
                onClick={() => onNavigate('syndics')}
                variant="outline"
                className="w-full"
              >
                En savoir plus
              </Button>
            </Card>

            <Card className="p-8 text-center hover:shadow-lg transition-shadow">
              <Briefcase className="w-16 h-16 text-gray-700 mx-auto mb-4" />
              <h3 className="text-2xl font-bold mb-4">Professionnels</h3>
              <p className="text-gray-600 mb-6">
                Entreprises, commerces, bureaux, interventions rapides
              </p>
              <Button
                onClick={() => onNavigate('professionnels')}
                variant="outline"
                className="w-full"
              >
                En savoir plus
              </Button>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-gradient-to-r from-orange-500 to-orange-600 text-white py-16">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-4xl mb-6">Rejoignez nos clients satisfaits</h2>
          <p className="text-xl mb-8">Demandez votre devis gratuit sous 24h</p>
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
                window.location.href = 'tel:+33177997286';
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

// Existing client type pages
export function ParticuliersPage({ onNavigate }: ClientsPageProps) {
  return (
    <>
      <SEOHead
        title="Rénovation pour Particuliers Paris | H-BAT"
        description="Services de rénovation pour particuliers : ravalement maison, peinture appartement, isolation. Devis gratuit ☎ 01 77 99 72 86"
        canonical="https://www.hbatrenovation.com/clients/particuliers"
      />

      <section className="bg-gradient-to-r from-blue-900 to-blue-700 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4 mb-4">
            <Home className="w-12 h-12" />
            <span className="text-xl">Particuliers</span>
          </div>
          <h1 className="text-5xl mb-6">Rénovation pour Particuliers</h1>
          <p className="text-xl text-blue-100 max-w-3xl">
            Vous êtes propriétaire d'une maison ou d'un appartement ? 
            Nous vous accompagnons dans tous vos projets de rénovation.
          </p>
        </div>
      </section>

      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12">
            <div>
              <h2 className="text-3xl mb-6">Nos Services pour Vous</h2>
              <div className="space-y-3 mb-8">
                {[
                  'Ravalement façade maison individuelle',
                  'Peinture intérieure appartement',
                  'Isolation thermique (ITE) éligible aides',
                  'Rénovation complète tous corps d\'état',
                  'Devis gratuit et détaillé',
                  'Financement facilité avec MaPrimeRénov\''
                ].map((service) => (
                  <div key={service} className="flex items-start gap-3">
                    <Check className="w-5 h-5 text-green-600 mt-1 flex-shrink-0" />
                    <span>{service}</span>
                  </div>
                ))}
              </div>

              <div className="bg-green-50 p-6 rounded-lg mb-6">
                <h3 className="text-xl mb-3">Profitez des Aides 2025</h3>
                <p className="text-gray-700 mb-4">
                  En tant que particulier, vous pouvez bénéficier de <strong>MaPrimeRénov'</strong>, 
                  des CEE et de l'Éco-PTZ pour financer vos travaux d'isolation.
                </p>
                <Button 
                  onClick={() => onNavigate('isolation-thermique')}
                  variant="outline"
                >
                  En savoir plus sur les aides
                </Button>
              </div>
            </div>

            <div className="relative h-96 lg:h-auto rounded-lg overflow-hidden shadow-xl">
              <ImageWithFallback
                src="https://images.unsplash.com/photo-1731780095089-81ae34389047?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwYXJpcyUyMGJ1aWxkaW5ncyUyMGFyY2hpdGVjdHVyZXxlbnwxfHx8fDE3NjE5MTI2OTZ8MA&ixlib=rb-4.1.0&q=80&w=1080"
                alt="Maison Particulier"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="bg-gradient-to-r from-orange-500 to-orange-600 text-white py-16">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-4xl mb-6">Un Projet de Rénovation ?</h2>
          <p className="text-xl mb-8">Demandez votre devis personnalisé gratuit sous 24h</p>
          <Button 
            size="lg"
            onClick={() => onNavigate('contact')}
            className="bg-white text-orange-600 hover:bg-gray-100"
          >
            Demander un Devis Gratuit
          </Button>
        </div>
      </section>
    </>
  );
}

export function SyndicsPage({ onNavigate }: ClientsPageProps) {
  const foundersExperienceStartYear = 2010;
  const currentYear = new Date().getFullYear();
  const foundersYearsExperience = currentYear - foundersExperienceStartYear;

  return (
    <>
      <SEOHead
        title="Rénovation pour Syndics Paris | Ravalement Copropriété"
        description="Spécialiste ravalement copropriété à Paris. Gestion administrative, planning optimisé, devis syndic. ☎ 01 77 99 72 86"
        canonical="https://www.hbatrenovation.com/clients/syndics"
      />

      <section className="bg-gradient-to-r from-purple-900 to-purple-700 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4 mb-4">
            <Building className="w-12 h-12" />
            <span className="text-xl">Syndics de Copropriété</span>
          </div>
          <h1 className="text-5xl mb-6">Services pour Syndics</h1>
          <p className="text-xl text-purple-100 max-w-3xl">
            Partenaire de confiance des syndics et gestionnaires de copropriété avec {foundersYearsExperience}+ ans d'expérience. 
            Nous gérons vos projets de A à Z.
          </p>
        </div>
      </section>

      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12">
            <div>
              <h2 className="text-3xl mb-6">Nos Services Dédiés</h2>
              <div className="space-y-3 mb-8">
                {[
                  'Ravalement complet d\'immeuble',
                  'Diagnostic et devis détaillé pour AG',
                  'Gestion administrative complète',
                  'Planning adapté aux copropriétaires',
                  'Déclaration préalable en mairie',
                  'Suivi de chantier avec rapports',
                  'Garantie décennale et assurances',
                  'Échafaudage sécurisé conforme'
                ].map((service) => (
                  <div key={service} className="flex items-start gap-3">
                    <Check className="w-5 h-5 text-green-600 mt-1 flex-shrink-0" />
                    <span>{service}</span>
                  </div>
                ))}
              </div>

              <Card className="bg-purple-50 p-6">
                <h3 className="text-xl mb-3">Présentation en AG</h3>
                <p className="text-gray-700">
                  Nous pouvons présenter notre devis en assemblée générale et répondre 
                  aux questions des copropriétaires. Service gratuit.
                </p>
              </Card>
            </div>

            <div>
              <Card className="p-6 mb-6">
                <h3 className="text-xl mb-4">Pourquoi Nous Choisir ?</h3>
                <ul className="space-y-3">
                  <li className="flex items-start gap-2">
                    <Check className="w-5 h-5 text-purple-900 mt-0.5" />
                    <span><strong>{foundersYearsExperience}+ ans d'expérience</strong> avec les syndics parisiens</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-5 h-5 text-purple-900 mt-0.5" />
                    <span><strong>Devis précis</strong> pour faciliter le vote en AG</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-5 h-5 text-purple-900 mt-0.5" />
                    <span><strong>Respect des délais</strong> garantis contractuellement</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-5 h-5 text-purple-900 mt-0.5" />
                    <span><strong>Communication régulière</strong> avec le syndic</span>
                  </li>
                </ul>
              </Card>

              <Card className="p-6">
                <h3 className="text-xl mb-4">Références Syndics</h3>
                <p className="text-gray-600 mb-4">
                  Nous travaillons régulièrement avec les principaux syndics de Paris :
                </p>
                <ul className="text-sm space-y-2 text-gray-600">
                  <li>• +50 copropriétés gérées par an</li>
                  <li>• Immeubles de 10 à 200 lots</li>
                  <li>• Paris et proche banlieue</li>
                </ul>
              </Card>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-gradient-to-r from-orange-500 to-orange-600 text-white py-16">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-4xl mb-6">Un Projet en Copropriété ?</h2>
          <p className="text-xl mb-8">Contactez-nous pour un devis adapté à votre AG</p>
          <Button 
            size="lg"
            onClick={() => onNavigate('contact')}
            className="bg-white text-orange-600 hover:bg-gray-100"
          >
            Demander un Devis Syndic
          </Button>
        </div>
      </section>
    </>
  );
}

export function ProfessionnelsPage({ onNavigate }: ClientsPageProps) {
  return (
    <>
      <SEOHead
        title="Rénovation pour Professionnels Paris | Entreprises & Commerces"
        description="Services de rénovation pour entreprises, commerces, bureaux. Intervention rapide, travaux de nuit possibles. ☎ 01 77 99 72 86"
        canonical="https://www.hbatrenovation.com/clients/professionnels"
      />

      <section className="bg-gradient-to-r from-gray-900 to-gray-700 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4 mb-4">
            <Briefcase className="w-12 h-12" />
            <span className="text-xl">Professionnels</span>
          </div>
          <h1 className="text-5xl mb-6">Services pour Professionnels</h1>
          <p className="text-xl text-gray-300 max-w-3xl">
            Entreprises, commerces, bureaux : nous adaptons nos interventions à vos contraintes professionnelles.
          </p>
        </div>
      </section>

      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12">
            <div>
              <h2 className="text-3xl mb-6">Solutions Pro</h2>
              <div className="space-y-3 mb-8">
                {[
                  'Ravalement locaux commerciaux',
                  'Peinture bureaux et open-spaces',
                  'Isolation thermique bâtiments tertiaires',
                  'Travaux de nuit et week-end possibles',
                  'Planning adapté à votre activité',
                  'Devis express sous 24h',
                  'Facturation adaptée (CB, virement)',
                  'Intervention en urgence'
                ].map((service) => (
                  <div key={service} className="flex items-start gap-3">
                    <Check className="w-5 h-5 text-green-600 mt-1 flex-shrink-0" />
                    <span>{service}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-6">
              <Card className="p-6">
                <h3 className="text-xl mb-4">Secteurs d'Activité</h3>
                <ul className="space-y-2 text-gray-600">
                  <li>• Commerces et boutiques</li>
                  <li>• Bureaux et espaces de coworking</li>
                  <li>• Restaurants et hôtels</li>
                  <li>• Établissements de santé</li>
                  <li>• Bâtiments industriels</li>
                </ul>
              </Card>

              <Card className="p-6 bg-blue-50">
                <h3 className="text-xl mb-3">Intervention Rapide</h3>
                <p className="text-gray-700">
                  Besoin de rénover rapidement entre deux locataires ? Nous pouvons intervenir 
                  en urgence avec des équipes disponibles 7j/7.
                </p>
              </Card>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-gradient-to-r from-orange-500 to-orange-600 text-white py-16">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-4xl mb-6">Un Projet Professionnel ?</h2>
          <p className="text-xl mb-8">Devis express sous 24h • Intervention adaptée à votre activité</p>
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
                window.location.href = 'tel:+33177997286';
              }}
            >
              <Phone className="mr-2 h-5 w-5" />
              Appel Urgent
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
