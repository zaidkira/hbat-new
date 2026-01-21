
import React, { useState } from 'react';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { SEOHead } from '../components/SEOHead';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Slider } from '../components/ui/slider';
import { Checkbox } from '../components/ui/checkbox';
// Google Apps Script URL (same as ContactPage)
const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbypWhmTwe3RoQRTpd7AUci6jrmpTFz-ON47xyjxmsaE_7zb-kVQBzDBmyIwueMV_Vll/exec';
import { 
  Calculator, 
  Home, 
  Euro, 
  CheckCircle, 
  ArrowRight, 
  ArrowLeft,
  Phone,
  Mail,
  FileText
} from 'lucide-react';

interface EstimationPageProps {
  onNavigate: (page: string) => void;
}

interface FormData {
  typeClient: string;
  typeTravaux: string;
  surface: number;
  nombreLissage: number; // Nombre d'étapes de lissage
  etat: string;
  nom: string;
  email: string;
  telephone: string;
  ville: string;
  codePostal: string;
}

export function EstimationPage({ onNavigate }: EstimationPageProps) {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState<FormData>({
    typeClient: '',
    typeTravaux: '',
    surface: 50,
    nombreLissage: 1,
    etat: '',
    nom: '',
    email: '',
    telephone: '',
    ville: '',
    codePostal: '',
  });

  const [estimation, setEstimation] = useState<number | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Calcul de l'estimation
  const calculateEstimation = () => {
    let basePrice = 0;
    let min = 0;
    let max = 0;

    switch (formData.typeTravaux) {
      case 'ravalement':
        min = 40;
        max = 100;
        basePrice = formData.surface * ((min + max) / 2);
        break;
      case 'peinture':
        min = 15;
        max = 25;
        basePrice = formData.surface * ((min + max) / 2);
        break;
      case 'isolation':
        min = 120;
        max = 200;
        basePrice = formData.surface * ((min + max) / 2);
        break;
      case 'echafaudage':
        min = 10;
        max = 25;
        basePrice = formData.surface * ((min + max) / 2);
        break;
      default:
        basePrice = 5000;
    }

    // Ajustements selon l'état
    if (formData.etat === 'mauvais') {
      basePrice *= 1.3;
    } else if (formData.etat === 'moyen') {
      basePrice *= 1.15;
    }

    // Ajustements selon le nombre d'étapes de lissage
    // Plus d'étapes = plus de travail = prix plus élevé
    if (formData.nombreLissage > 1) {
      basePrice *= (1 + (formData.nombreLissage - 1) * 0.15); // +15% par étape supplémentaire
    }

    return {
      total: Math.round(basePrice),
      min: Math.round(formData.surface * min),
      max: Math.round(formData.surface * max)
    };
  };

  const handleNext = () => {
    if (step === 2) {
      // Calculer l'estimation avant d'afficher l'étape 3
      const result = calculateEstimation();
      setEstimation(result.total);
    }
    if (step === 3) {
      // Après avoir vu le prix, rediriger directement vers la page contact
      onNavigate('contact');
      return;
    }
    setStep(step + 1);
  };

  const handlePrevious = () => {
    setStep(step - 1);
  };



  return (
    <>
      <SEOHead
        title="Estimation Gratuite en Ligne | Calculateur de Devis H-BAT"
        description="Obtenez une estimation gratuite et instantanée pour vos travaux de rénovation à Paris. Calculateur en ligne pour ravalement, peinture, isolation."
        canonical="https://www.hbatrenovation.com/estimation"
      />

      {/* Hero */}
      <section className="bg-gradient-to-r from-blue-900 to-blue-700 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 bg-orange-500 px-4 py-2 rounded-full mb-4">
              <Calculator className="w-5 h-5" />
              <span>Estimation Instantanée</span>
            </div>
            <h1 className="text-5xl mb-6">Estimez Votre Projet en 3 Minutes</h1>
            <p className="text-xl text-blue-100">
              Obtenez une estimation gratuite et sans engagement pour vos travaux de rénovation
            </p>
          </div>
        </div>
      </section>

      {/* Progress Bar */}
      <section className="bg-white border-b py-6">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            {[1, 2, 3].map((num) => (
              <div key={num} className="flex items-center flex-1">
                <div className={`flex items-center justify-center w-10 h-10 rounded-full ${
                  step >= num ? 'bg-blue-900 text-white' : 'bg-gray-200 text-gray-400'
                }`}>
                  {step > num ? <CheckCircle className="w-5 h-5" /> : num}
                </div>
                {num < 3 && (
                  <div className={`flex-1 h-1 mx-2 ${
                    step > num ? 'bg-blue-900' : 'bg-gray-200'
                  }`} />
                )}
              </div>
            ))}
          </div>
          <div className="flex justify-between mt-2 text-sm">
            <span className={step >= 1 ? 'text-blue-900' : 'text-gray-400'}>Projet</span>
            <span className={step >= 2 ? 'text-blue-900' : 'text-gray-400'}>Détails</span>
            <span className={step >= 3 ? 'text-blue-900' : 'text-gray-400'}>Prix</span>
          </div>
        </div>
      </section>

      {/* Form */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <Card className="p-8">
            {/* Étape 1: Type de projet */}
            {step === 1 && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-3xl mb-2">Quel est votre projet ?</h2>
                  <p className="text-gray-600">Sélectionnez le type de travaux souhaité</p>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  {[
                    { value: 'ravalement', label: 'Ravalement de Façade', desc: '40-100€/m²' },
                    { value: 'peinture', label: 'Peinture Intérieure', desc: '15-25€/m²' },
                    { value: 'isolation', label: 'Isolation Thermique ITE', desc: '120-200€/m²' },
                    { value: 'echafaudage', label: 'Location Échafaudage', desc: '10-25€/m²' }
                  ].map((type) => (
                    <button
                      key={type.value}
                      onClick={() => setFormData({ ...formData, typeTravaux: type.value })}
                      className={`p-6 border-2 rounded-lg text-left transition-all ${
                        formData.typeTravaux === type.value
                          ? 'border-blue-900 bg-blue-50'
                          : 'border-gray-200 hover:border-blue-300'
                      }`}
                    >
                      <h3 className="text-lg mb-1">{type.label}</h3>
                      <p className="text-sm text-gray-600">{type.desc}</p>
                    </button>
                  ))}
                </div>

                <div className="space-y-4">
                  <Label>Vous êtes :</Label>
                  <Select
                    value={formData.typeClient}
                    onValueChange={(value) => setFormData({ ...formData, typeClient: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionnez votre profil" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="particulier">Particulier</SelectItem>
                      <SelectItem value="syndic">Syndic de copropriété</SelectItem>
                      <SelectItem value="professionnel">Professionnel</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            )}

            {/* Étape 2: Détails du projet */}
            {step === 2 && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-3xl mb-2">Détails de votre projet</h2>
                  <p className="text-gray-600">Quelques informations pour affiner l'estimation</p>
                </div>

                <div className="space-y-4">
                  <div>
                    <Label>Surface à traiter : {formData.surface} m²</Label>
                    <Slider
                      value={[formData.surface]}
                      onValueChange={(value) => setFormData({ ...formData, surface: value[0] })}
                      min={10}
                      max={500}
                      step={10}
                      className="mt-2"
                    />
                    <div className="flex justify-between text-sm text-gray-500 mt-1">
                      <span>10 m²</span>
                      <span>500 m²</span>
                    </div>
                  </div>

                  <div>
                    <Label>Nombre d'étapes de lissage</Label>
                    <Select
                      value={formData.nombreLissage.toString()}
                      onValueChange={(value) => setFormData({ ...formData, nombreLissage: parseInt(value) })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1">1 étape (Lissage simple)</SelectItem>
                        <SelectItem value="2">2 étapes (Lissage standard)</SelectItem>
                        <SelectItem value="3">3 étapes (Lissage complet)</SelectItem>
                        <SelectItem value="4">4 étapes (Lissage premium)</SelectItem>
                        <SelectItem value="5">5+ étapes (Lissage sur-mesure)</SelectItem>
                      </SelectContent>
                    </Select>
                    <p className="text-xs text-gray-500 mt-1">Plus d'étapes = finition plus soignée</p>
                  </div>

                  <div>
                    <Label>État actuel de la propriété</Label>
                    <Select
                      value={formData.etat}
                      onValueChange={(value) => setFormData({ ...formData, etat: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionnez l'état actuel" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="bon">Bon état (rafraîchissement)</SelectItem>
                        <SelectItem value="moyen">État moyen (rénovation partielle)</SelectItem>
                        <SelectItem value="mauvais">Mauvais état (rénovation complète)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            )}

            {/* Étape 3: Estimation du Prix */}
            {step === 3 && (
              <div className="space-y-6">
                <div className="text-center">
                  <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
                    <Calculator className="w-8 h-8 text-green-700" />
                  </div>
                  <h2 className="text-3xl mb-2">Votre Estimation de Prix</h2>
                  <p className="text-gray-600">Basée sur les informations fournies</p>
                </div>

                {(() => {
                  const result = calculateEstimation();
                  return (
                    <div className="space-y-4">
                      <Card className="bg-gradient-to-r from-blue-900 to-blue-700 text-white p-8 text-center">
                        <p className="text-lg mb-2">Estimation totale</p>
                        <div className="text-5xl mb-2">{result.total.toLocaleString('fr-FR')} €</div>
                        <p className="text-blue-200 text-sm">
                          Fourchette : {result.min.toLocaleString('fr-FR')} - {result.max.toLocaleString('fr-FR')} €
                        </p>
                      </Card>

                      <div className="bg-orange-50 p-6 rounded-lg">
                        <h3 className="text-lg mb-3">📋 Détails de l'estimation :</h3>
                        <ul className="space-y-2 text-sm">
                          <li className="flex items-start gap-2">
                            <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                            <span>Type de projet : {formData.typeTravaux === 'ravalement' ? 'Ravalement' : formData.typeTravaux === 'peinture' ? 'Peinture' : formData.typeTravaux === 'isolation' ? 'Isolation' : 'Échafaudage'}</span>
                          </li>
                          <li className="flex items-start gap-2">
                            <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                            <span>Surface : {formData.surface} m²</span>
                          </li>
                          <li className="flex items-start gap-2">
                            <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                            <span>Étapes de lissage : {formData.nombreLissage}</span>
                          </li>
                          <li className="flex items-start gap-2">
                            <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                            <span>État : {formData.etat === 'bon' ? 'Bon' : formData.etat === 'moyen' ? 'Moyen' : 'Mauvais'}</span>
                          </li>
                        </ul>
                      </div>

                      <div className="bg-blue-50 p-4 rounded-lg text-sm text-center">
                        <p className="text-gray-700">
                          ⚠️ Cette estimation est indicative. Un devis précis sera établi après visite technique gratuite.
                        </p>
                      </div>
                    </div>
                  );
                })()}
              </div>
            )}



            {/* Navigation Buttons */}
            <div className="flex justify-between mt-8 pt-6 border-t">
              {step > 1 && (
                <Button
                  variant="outline"
                  onClick={handlePrevious}
                >
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Retour
                </Button>
              )}
              
              <Button
                onClick={handleNext}
                disabled={
                  (step === 1 && (!formData.typeTravaux || !formData.typeClient)) ||
                  (step === 2 && (!formData.etat))
                }
                className="ml-auto bg-blue-900 hover:bg-blue-800"
              >
                {step === 3 ? 'Aller à la page Contact' : 'Continuer'}
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </Card>
        </div>
      </section>

      {/* Contact rapide */}
      <section className="py-12 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-gray-600 mb-4">Vous préférez nous parler directement ?</p>
          <div className="flex flex-wrap justify-center gap-4">
            <Button
              variant="outline"
              size="lg"
              onClick={() => {
                const phone = document.createElement('a');
                phone.href = 'tel:+33123456789';
                phone.click();
              }}
            >
              <Phone className="mr-2 h-5 w-5" />
              01 23 45 67 89
            </Button>
            <Button
              variant="outline"
              size="lg"
              onClick={() => {
                const email = document.createElement('a');
                email.href = 'mailto:contact@hbatrenovation.com';
                email.click();
              }}
            >
              <Mail className="mr-2 h-5 w-5" />
              contact@hbatrenovation.com
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
