import React, { useState, useEffect } from 'react';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { SEOHead } from '../components/SEOHead';
import { Phone, Mail, MapPin, Clock, Loader2, Star, MessageCircle, ArrowLeft, Calculator } from 'lucide-react';

interface ContactPageProps {
  onNavigate: (page: string) => void;
}

interface Avis {
  id: string;
  name: string;
  location: string;
  service: string;
  rating: number;
  message: string;
  date: string;
}

export function ContactPage({ onNavigate }: ContactPageProps) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
    clientType: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [errors, setErrors] = useState<Record<string, string>>({});

  // AvisClients state
  const [avis, setAvis] = useState<Avis[]>([]);
  const [isLoadingAvis, setIsLoadingAvis] = useState(true);
  const [ratingForm, setRatingForm] = useState({
    name: '',
    rating: 0,
    comment: '',
    service: 'Renovation Service',
    location: 'Paris'
  });
  const [isSubmittingRating, setIsSubmittingRating] = useState(false);

  const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbw1z_XTv8gDv12jOMJvj7wzu7VW3q2CGncEThssEIX5fFk67YQdFPwxk2ffZRNuQaw-Ew/exec';
 
  // Load testimonials on component mount
  useEffect(() => {
    loadAvisClients();
  }, []);

  const loadAvisClients = async () => {
    try {
      console.log('🔄 Loading testimonials...');
      const url = `${SCRIPT_URL}?type=getAvis`;

      const response = await fetch(url);
      console.log('📨 Response status:', response.status);

      const result = await response.json();
      console.log('📊 AvisClients result:', result);

      if (result.success) {
        setAvis(result.avis || []);
        console.log('✅ Testimonials loaded:', result.avis?.length || 0);
      } else {
        console.error('❌ Error loading testimonials:', result.message);
        setAvis([]);
      }
    } catch (error) {
      console.error('💥 Error loading testimonials:', error);
      setAvis([]);
    } finally {
      setIsLoadingAvis(false);
    }
  };

  const handleRatingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (ratingForm.rating === 0) {
      alert('Veuillez sélectionner une note');
      return;
    }

    setIsSubmittingRating(true);

    try {
      console.log('⭐ Submitting rating:', ratingForm);

      const formPayload = new URLSearchParams();
      formPayload.append('type', 'rating');
      formPayload.append('rating', ratingForm.rating.toString());
      formPayload.append('comment', ratingForm.comment);
      formPayload.append('name', ratingForm.name || 'Anonymous');
      formPayload.append('service', ratingForm.service);
      formPayload.append('location', ratingForm.location);

      const response = await fetch(SCRIPT_URL, {
        method: 'POST',
        body: formPayload,
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
      });

      const responseText = await response.text();
      console.log('📄 Rating response:', responseText);

      let result;
      try {
        result = JSON.parse(responseText);
      } catch (parseError) {
        console.error('❌ Error parsing rating response:', parseError);
        throw new Error('Invalid response from server');
      }

      if (result.success) {
        alert('Merci pour votre évaluation !');
        setRatingForm({
          name: '',
          rating: 0,
          comment: '',
          service: 'Renovation Service',
          location: 'Paris'
        });
        // Reload testimonials after a short delay
        setTimeout(() => {
          loadAvisClients();
        }, 1000);
      } else {
        alert('Erreur: ' + (result.message || 'Unknown error'));
      }
    } catch (error) {
      console.error('Error submitting rating:', error);
      alert('Erreur lors de l\'envoi de l\'évaluation. Veuillez réessayer.');
    } finally {
      setIsSubmittingRating(false);
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) newErrors.name = 'Le nom est requis';
    if (!formData.email.trim()) {
      newErrors.email = 'L\'email est requis';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Email invalide';
    }
    if (!formData.phone.trim()) {
      newErrors.phone = 'Le téléphone est requis';
    } else if (!/^[0-9+\s()-]{10,}$/.test(formData.phone.replace(/\s/g, ''))) {
      newErrors.phone = 'Format de téléphone invalide';
    }

    if (!formData.subject.trim()) {
      newErrors.subject = 'Le sujet est requis';
    }

    if (!formData.message.trim()) {
      newErrors.message = 'Le message est requis';
    }

    if (!formData.clientType) {
      newErrors.clientType = 'Le type de client est requis';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsLoading(true);
    setSubmitStatus('idle');

    try {
      const formPayload = new URLSearchParams();
      formPayload.append('type', 'contact');
      formPayload.append('name', formData.name);
      formPayload.append('email', formData.email);
      formPayload.append('phone', formData.phone);
      formPayload.append('subject', formData.subject);
      formPayload.append('message', formData.message);
      formPayload.append('clientType', formData.clientType);

      const response = await fetch(SCRIPT_URL, {
        method: 'POST',
        body: formPayload,
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
      });

      const responseText = await response.text();
      let result;
      try {
        result = JSON.parse(responseText);
      } catch (parseError) {
        throw new Error('Invalid response from server');
      }

      if (result.success) {
        setSubmitStatus('success');
        setFormData({
          name: '',
          email: '',
          phone: '',
          subject: '',
          message: '',
          clientType: ''
        });
        setErrors({});
      } else {
        setSubmitStatus('error');
      }
    } catch (error) {
      console.error('Error submitting form:', error);
      setSubmitStatus('error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <SEOHead
        title="Contact - H-BAT Rénovation | Devis Gratuit Paris"
        description="Contactez H-BAT Rénovation pour un devis gratuit. Expert en ravalement de façade à Paris. Réponse sous 24h au 01 77 99 72 86."
        canonical="https://www.hbatrenovation.com/contact"
      />

      <div className="min-h-screen bg-gray-50 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">Contactez-nous</h1>
            <p className="text-xl text-gray-600">Une question ? Un projet ? Nous sommes à votre écoute</p>
          </div>

          <div className="grid lg:grid-cols-2 gap-8">
            {/* Contact Form */}
            <div>
              <Card className="p-6">
                {submitStatus === 'success' ? (
                  <div className="text-center py-8">
                    <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Mail className="w-8 h-8 text-green-600" />
                    </div>
                    <h3 className="text-2xl font-bold text-gray-900 mb-2">Message envoyé !</h3>
                    <p className="text-gray-600 mb-6">Nous vous répondrons sous 24h.</p>
                    <Button onClick={() => setSubmitStatus('idle')} variant="outline">
                      Envoyer un autre message
                    </Button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="space-y-2">
                      <Label htmlFor="name">Nom complet *</Label>
                      <Input
                        id="name"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="Jean Dupont"
                        className={errors.name ? 'border-red-500' : ''}
                      />
                      {errors.name && <p className="text-sm text-red-500">{errors.name}</p>}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="email">Email *</Label>
                      <Input
                        id="email"
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        placeholder="jean.dupont@email.com"
                        className={errors.email ? 'border-red-500' : ''}
                      />
                      {errors.email && <p className="text-sm text-red-500">{errors.email}</p>}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="phone">Téléphone *</Label>
                      <Input
                        id="phone"
                        type="tel"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        placeholder="01 77 99 72 86"
                        className={errors.phone ? 'border-red-500' : ''}
                      />
                      {errors.phone && <p className="text-sm text-red-500">{errors.phone}</p>}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="clientType">Type de client *</Label>
                      <Select
                        value={formData.clientType}
                        onValueChange={(value) => setFormData({ ...formData, clientType: value })}
                      >
                        <SelectTrigger className={errors.clientType ? 'border-red-500' : ''}>
                          <SelectValue placeholder="Sélectionnez" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="particulier">Particulier</SelectItem>
                          <SelectItem value="syndic">Syndic de copropriété</SelectItem>
                          <SelectItem value="professionnel">Professionnel</SelectItem>
                        </SelectContent>
                      </Select>
                      {errors.clientType && <p className="text-sm text-red-500">{errors.clientType}</p>}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="subject">Sujet *</Label>
                      <Input
                        id="subject"
                        value={formData.subject}
                        onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                        placeholder="Demande de devis"
                        className={errors.subject ? 'border-red-500' : ''}
                      />
                      {errors.subject && <p className="text-sm text-red-500">{errors.subject}</p>}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="message">Message *</Label>
                      <Textarea
                        id="message"
                        rows={6}
                        value={formData.message}
                        onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                        placeholder="Décrivez votre projet..."
                        className={errors.message ? 'border-red-500' : ''}
                      />
                      {errors.message && <p className="text-sm text-red-500">{errors.message}</p>}
                    </div>

                    {submitStatus === 'error' && (
                      <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                        <p className="text-sm text-red-600">
                          Une erreur est survenue. Veuillez réessayer ou nous contacter directement.
                        </p>
                      </div>
                    )}

                    <div className="flex flex-col sm:flex-row gap-3">
                      <Button
                        type="submit"
                        size="lg"
                        className="flex-1 bg-orange-500 hover:bg-orange-600"
                        disabled={isLoading}
                      >
                        {isLoading ? (
                          <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            Envoi en cours...
                          </>
                        ) : (
                          'Envoyer ma demande'
                        )}
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="lg"
                        onClick={() => onNavigate('estimation')}
                        className="flex items-center justify-center gap-2"
                      >
                        <ArrowLeft className="w-4 h-4" />
                        Retour à l'estimation
                      </Button>
                    </div>
                  </form>
                )}
              </Card>
            </div>

            {/* Contact Info */}
            <div className="space-y-6">
              <Card className="p-6 bg-blue-50">
                <h3 className="text-xl font-bold text-gray-900 mb-4">Coordonnées</h3>
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <Phone className="w-5 h-5 text-blue-900 mt-1" />
                    <div>
                      <p className="font-semibold text-gray-900">Téléphone</p>
                      <a href="tel:+33177997286" className="text-blue-600 hover:underline">
                        01 77 99 72 86
                      </a>
                      <br />
                      <a href="tel:+33605662158" className="text-blue-600 hover:underline">
                        06 05 66 21 58
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Mail className="w-5 h-5 text-blue-900 mt-1" />
                    <div>
                      <p className="font-semibold text-gray-900">Email</p>
                      <a href="mailto:contact@hbatrenovation.com" className="text-blue-600 hover:underline">
                        contact@hbatrenovation.com
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <MapPin className="w-5 h-5 text-blue-900 mt-1" />
                    <div>
                      <p className="font-semibold text-gray-900">Adresse</p>
                      <p className="text-gray-600">18 rue Brillat-Savarin<br />75013 Paris</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Clock className="w-5 h-5 text-blue-900 mt-1" />
                    <div>
                      <p className="font-semibold text-gray-900">Horaires</p>
                      <p className="text-gray-600">
                        Lundi - Vendredi: 8h - 18h<br />
                        Samedi: 9h - 13h
                      </p>
                    </div>
                  </div>
                </div>
              </Card>

              {/* Testimonials Section */}
              <Card className="p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <Star className="w-5 h-5 text-orange-500" />
                  Avis clients
                </h3>

                {isLoadingAvis ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="w-6 h-6 animate-spin text-blue-900" />
                  </div>
                ) : avis.length > 0 ? (
                  <div className="space-y-4 max-h-96 overflow-y-auto">
                    {avis.slice(0, 5).map((avisItem) => (
                      <div key={avisItem.id} className="border-b pb-4 last:border-0">
                        <div className="flex items-center gap-2 mb-2">
                          <div className="flex">
                            {[...Array(5)].map((_, i) => (
                              <Star
                                key={i}
                                className={`w-4 h-4 ${i < avisItem.rating
                                    ? 'text-orange-500 fill-orange-500'
                                    : 'text-gray-300'
                                  }`}
                              />
                            ))}
                          </div>
                          <span className="text-sm font-semibold text-gray-900">{avisItem.name}</span>
                          <span className="text-xs text-gray-500">• {avisItem.location}</span>
                        </div>
                        <p className="text-sm text-gray-600 mb-1">{avisItem.message}</p>
                        <p className="text-xs text-gray-400">{avisItem.service} • {avisItem.date}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-center py-4">Aucun avis pour le moment</p>
                )}

                {/* Rating Form */}
                <div className="mt-6 pt-6 border-t">
                  <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                    <MessageCircle className="w-4 h-4" />
                    Laissez votre avis
                  </h4>
                  <form onSubmit={handleRatingSubmit} className="space-y-3">
                    <div>
                      <Label htmlFor="ratingName">Votre nom</Label>
                      <Input
                        id="ratingName"
                        value={ratingForm.name}
                        onChange={(e) => setRatingForm({ ...ratingForm, name: e.target.value })}
                        placeholder="Nom (optionnel)"
                      />
                    </div>
                    <div>
                      <Label>Note</Label>
                      <div className="flex gap-1">
                        {[1, 2, 3, 4, 5].map((rating) => (
                          <button
                            key={rating}
                            type="button"
                            onClick={() => setRatingForm({ ...ratingForm, rating })}
                            aria-label={`Noter ${rating} étoile${rating > 1 ? 's' : ''}`}
                            className={`p-1 ${rating <= ratingForm.rating
                                ? 'text-orange-500'
                                : 'text-gray-300'
                              }`}
                          >
                            <Star
                              className={`w-6 h-6 ${rating <= ratingForm.rating ? 'fill-orange-500' : ''
                                }`}
                            />
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="ratingComment">Commentaire</Label>
                      <Textarea
                        id="ratingComment"
                        rows={3}
                        value={ratingForm.comment}
                        onChange={(e) => setRatingForm({ ...ratingForm, comment: e.target.value })}
                        placeholder="Partagez votre expérience..."
                      />
                    </div>
                    <Button
                      type="submit"
                      size="sm"
                      className="w-full"
                      disabled={isSubmittingRating || ratingForm.rating === 0}
                    >
                      {isSubmittingRating ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Envoi...
                        </>
                      ) : (
                        'Publier mon avis'
                      )}
                    </Button>
                  </form>
                </div>
              </Card>
            </div>
          </div>

        </div>
      </div>

      {/* Map Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center mb-8 text-gray-800">Notre Localisation</h2>
          <Card className="overflow-hidden shadow-lg">
            <iframe
              src="https://www.google.com/maps?q=18+rue+Brillat-Savarin,+75013+Paris&output=embed"
              width="100%"
              height="450"
              style={{ border: 0 }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="H-BAT Rénovation - 18 rue Brillat-Savarin, 75013 Paris"
            ></iframe>
          </Card>
        </div>
      </section>
    </>
  );
}