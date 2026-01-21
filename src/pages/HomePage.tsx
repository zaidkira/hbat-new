import React from 'react';
import { ImageWithFallback } from '../components/figma/ImageWithFallback';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { SEOHead } from '../components/SEOHead';
import { CookieConsent } from '../components/CookieConsent';
import { Phone, Check, Award, Users, Clock, Euro, Star, MapPin } from 'lucide-react';

interface HomePageProps {
  onNavigate: (page: string) => void;
}

export function HomePage({ onNavigate }: HomePageProps) {
  // Calculer l'expérience des fondateurs (depuis 2010 pour avoir 15+ ans en 2025)
  const foundersExperienceStartYear = 2010;
  const currentYear = new Date().getFullYear();
  const foundersYearsExperience = currentYear - foundersExperienceStartYear;

  // Calculer les chantiers réalisés (base 485, compteur démarre en 2026)
  const baseProjects = 485;
  const projectCountStartYear = 2026;
  let totalProjects = baseProjects;
  
  // Ajouter 5 chantiers par mois seulement à partir de 2026
  if (currentYear >= projectCountStartYear) {
    const monthsSinceCountStart = (currentYear - projectCountStartYear) * 12 + new Date().getMonth() + 1;
    totalProjects = baseProjects + (monthsSinceCountStart * 5);
  }

  const localBusinessSchema = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "name": "H-BAT Rénovation",
    "image": "https://www.hbatrenovation.com/logo.png",
    "url": "https://www.hbatrenovation.com",
    "telephone": "+33123456789",
    "address": {
      "@type": "PostalAddress",
      "streetAddress": "18 rue Brillat-Savarin",
      "postalCode": "75013",
      "addressLocality": "Paris",
      "addressCountry": "FR"
    },
    "geo": {
      "@type": "GeoCoordinates",
      "latitude": 48.8324,
      "longitude": 2.3565
    },
    "openingHoursSpecification": {
      "@type": "OpeningHoursSpecification",
      "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
      "opens": "08:00",
      "closes": "18:00"
    },
    "priceRange": "€€",
    "aggregateRating": {
      "@type": "AggregateRating",
      "ratingValue": "4.9",
      "reviewCount": "127"
    }
  };

  const services = [
    {
      title: 'Ravalement de Façade',
      description: 'Rénovation complète de vos façades avec garantie décennale',
      icon: '🏢',
      page: 'ravalement-facade'
    },
    {
      title: 'Peinture Intérieure',
      description: 'Peinture professionnelle pour tous types de bâtiments',
      icon: '🎨',
      page: 'peinture-interieure'
    },
    {
      title: 'Isolation Thermique',
      description: 'ITE certifiée RGE, éligible MaPrimeRénov\'',
      icon: '🏠',
      page: 'isolation-thermique'
    },
    {
      title: 'Échafaudage',
      description: 'Location et pose d\'échafaudages sécurisés',
      icon: '🔧',
      page: 'echafaudage'
    }
  ];

  const stats = [
    { value: `${foundersYearsExperience}+`, label: 'Années d\'expérience des fondateurs' },
    { value: `${totalProjects}+`, label: 'Chantiers réalisés' },
    { value: '98%', label: 'Clients satisfaits' },
    { value: '24h', label: 'Devis sous 24h' }
  ];

  const advantages = [
    { icon: Award, text: 'Entreprise certifiée RGE Qualibat' },
    { icon: Users, text: 'Équipe de professionnels qualifiés' },
    { icon: Clock, text: 'Respect des délais garantis' },
    { icon: Euro, text: 'Aides financières MaPrimeRénov\'' },
  ];

  return (
    <>
      <SEOHead
        title="H-BAT Rénovation Paris | Ravalement Façade, Peinture, Isolation"
        description="Expert en ravalement de façade à Paris depuis 2019. Devis gratuit, certification RGE, éligible MaPrimeRénov'. Contactez-nous au 01 77 99 72 86."
        canonical="https://www.hbatrenovation.com"
        schema={localBusinessSchema}
        image="https://images.unsplash.com/photo-1731780095089-81ae34389047?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwYXJpcyUyMGJ1aWxkaW5ncyUyMGFyY2hpdGVjdHVyZXxlbnwxfHx8fDE3NjE5MTI2OTZ8MA&ixlib=rb-4.1.0&q=80&w=1080"
      />

      {/* Hero Section */}
      <section className="relative text-white">
        <div className="absolute inset-0">
          <ImageWithFallback
            src="https://images.unsplash.com/photo-1731780095089-81ae34389047?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwYXJpcyUyMGJ1aWxkaW5ncyUyMGFyY2hpdGVjdHVyZXxlbnwxfHx8fDE3NjE5MTI2OTZ8MA&ixlib=rb-4.1.0&q=80&w=1080"
            alt="Bâtiments parisiens - H-BAT Rénovation spécialiste ravalement façade Paris"
            className="w-full h-full object-cover"
            width={1080}
            height={720}
            loading="eager"
          />
          <div className="absolute inset-0 bg-black/40"></div>
        </div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="max-w-3xl">
            <h1 className="text-5xl lg:text-6xl mb-6">
              Rénovation de façades à Paris et en Île-de-France
            </h1>
            <p className="text-xl mb-8 text-blue-100">
              Depuis 2019, H-BAT Rénovation accompagne particuliers, syndics et professionnels 
              dans leurs projets de rénovation. Certification RGE, garantie décennale.
            </p>
            <CookieConsent 
              googleAnalyticsId={(import.meta as any).env?.VITE_GOOGLE_ANALYTICS_ID || ''}
              facebookPixelId={(import.meta as any).env?.VITE_FACEBOOK_PIXEL_ID || ''}
              inline={true}
            />
            <div className="flex flex-wrap gap-4">
              <Button 
                size="lg" 
                onClick={() => onNavigate('contact')}
                className="bg-orange-500 hover:bg-orange-600 px-8"
              >
                Devis Gratuit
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
        </div>
      </section>

      {/* Stats */}
      <section className="bg-white py-12 border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="text-4xl text-blue-900 mb-2">{stat.value}</div>
                <div className="text-gray-600">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Services */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-4xl mb-4">Nos Services de Rénovation</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Des solutions complètes pour tous vos travaux de ravalement, peinture et isolation à Paris et en Île-de-France
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {services.map((service) => (
              <Card 
                key={service.title}
                className="p-6 hover:shadow-xl transition-shadow cursor-pointer"
                onClick={() => onNavigate(service.page)}
              >
                <div className="text-5xl mb-4">{service.icon}</div>
                <h3 className="text-xl mb-3">{service.title}</h3>
                <p className="text-gray-600 mb-4">{service.description}</p>
                <Button variant="link" className="p-0 text-blue-900">
                  En savoir plus →
                </Button>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-4xl mb-6">Pourquoi choisir H-BAT Rénovation ?</h2>
              <p className="text-lg text-gray-600 mb-8">
                Entreprise spécialisée dans le ravalement de façade à Paris, nous mettons notre 
                expertise au service de la qualité et de votre satisfaction.
              </p>
              
              <div className="space-y-4">
                {advantages.map((advantage, index) => (
                  <div key={index} className="flex items-start gap-4">
                    <div className="bg-blue-100 p-3 rounded-lg">
                      <advantage.icon className="w-6 h-6 text-blue-900" />
                    </div>
                    <div>
                      <p className="text-lg">{advantage.text}</p>
                    </div>
                  </div>
                ))}
              </div>

              <Button 
                size="lg"
                onClick={() => onNavigate('contact')}
                className="mt-8 bg-orange-500 hover:bg-orange-600"
              >
                Demander un Devis
              </Button>
            </div>

            <div className="relative h-96 rounded-lg overflow-hidden shadow-xl">
              <ImageWithFallback
                src="https://images.unsplash.com/photo-1718209962486-4f91ce71886b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjb25zdHJ1Y3Rpb24lMjB3b3JrZXJzJTIwdGVhbXxlbnwxfHx8fDE3NjE5NTE0Mzh8MA&ixlib=rb-4.1.0&q=80&w=1080"
                alt="Équipe professionnelle H-BAT Rénovation - Experts en rénovation à Paris"
                width={800}
                height={600}
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Aides Financières */}
      <section className="py-16 bg-blue-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Card className="bg-gradient-to-r from-blue-900 to-blue-700 text-white p-8 lg:p-12">
            <div className="grid lg:grid-cols-2 gap-8 items-center">
              <div>
                <h2 className="text-3xl lg:text-4xl mb-4">
                  Profitez des Aides Financières 2025
                </h2>
                <p className="text-lg text-blue-100 mb-6">
                  Nos travaux d'isolation thermique par l'extérieur sont éligibles à MaPrimeRénov'. 
                  Jusqu'à 75% de vos travaux pris en charge selon vos revenus.
                </p>
                <ul className="space-y-3 mb-6">
                  <li className="flex items-center gap-2">
                    <Check className="w-5 h-5" />
                    <span>Certification RGE reconnue par l'État</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-5 h-5" />
                    <span>Accompagnement dans vos démarches</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-5 h-5" />
                    <span>Devis détaillé gratuit</span>
                  </li>
                </ul>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-lg p-6">
                <h3 className="text-2xl mb-4">Simulation Gratuite</h3>
                <p className="text-blue-100 mb-4">
                  Découvrez le montant des aides auxquelles vous avez droit
                </p>
                <Button 
                  size="lg"
                  onClick={() => onNavigate('contact')}
                  className="w-full bg-orange-500 hover:bg-orange-600"
                >
                  Estimer mes aides
                </Button>
              </div>
            </div>
          </Card>
        </div>
      </section>

      {/* Google Reviews */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <div className="flex justify-center items-center gap-2 mb-4">
              <MapPin className="w-8 h-8 text-red-500" />
              <h2 className="text-4xl">Avis Google</h2>
            </div>
            <div className="flex justify-center items-center gap-2 mb-2">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-6 h-6 text-yellow-400 fill-yellow-400" />
              ))}
              <span className="text-2xl ml-2">4.9/5</span>
            </div>
            <p className="text-gray-600">Basé sur 1000 avis clients</p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                name: 'Marie D.',
                text: 'Excellent travail de ravalement sur notre immeuble à Paris 13e. Équipe professionnelle et délais respectés.',
                rating: 5
              },
              {
                name: 'Jean-Pierre M.',
                text: 'Très satisfait de l\'isolation thermique. Les aides MaPrimeRénov\' ont été bien gérées.',
                rating: 5
              },
              {
                name: 'Sophie L.',
                text: 'Peinture intérieure impeccable. Je recommande vivement H-BAT Rénovation !',
                rating: 5
              }
            ].map((review, index) => (
              <Card key={index} className="p-6">
                <div className="flex gap-1 mb-3">
                  {[...Array(review.rating)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                  ))}
                </div>
                <p className="text-gray-600 mb-4">"{review.text}"</p>
                <p className="text-sm">{review.name}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Final */}
      <section className="bg-gradient-to-r from-orange-500 to-orange-600 text-white py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl mb-6">Un Projet de Rénovation à Paris ?</h2>
          <p className="text-xl mb-8">
            Contactez-nous pour un devis gratuit sous 24h. Nos experts vous conseillent.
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
              Appeler Maintenant
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
