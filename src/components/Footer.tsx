import React from 'react';
import { Phone, Mail, MapPin, Facebook, Instagram, Linkedin } from 'lucide-react';

interface FooterProps {
  onNavigate: (page: string) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="bg-gray-900 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid md:grid-cols-4 gap-8">
          {/* Company Info */}
          <div>
            <h3 className="text-xl mb-4">
              H-BAT <span className="text-orange-500">Rénovation</span>
            </h3>
            <p className="text-gray-400 mb-4">
              Expert en ravalement de façade, peinture et isolation thermique à Paris depuis 2019.
            </p>
            <div className="flex gap-4">
              <a href="#" className="text-gray-400 hover:text-white transition-colors" aria-label="Facebook" title="Suivez-nous sur Facebook">
                <Facebook className="w-5 h-5" />
              </a>
              <a href="#" className="text-gray-400 hover:text-white transition-colors" aria-label="Instagram" title="Suivez-nous sur Instagram">
                <Instagram className="w-5 h-5" />
              </a>
              <a 
                href="https://www.linkedin.com/in/h-bat-r%C3%A9novation-342226379/?originalSubdomain=fr" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-gray-400 hover:text-white transition-colors" 
                aria-label="LinkedIn" 
                title="Suivez-nous sur LinkedIn"
              >
                <Linkedin className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* Services */}
          <div>
            <h4 className="mb-4">Nos Services</h4>
            <ul className="space-y-2 text-gray-400">
              <li>
                <button onClick={() => onNavigate('ravalement-facade')} className="hover:text-white transition-colors">
                  Ravalement Façade
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('peinture-interieure')} className="hover:text-white transition-colors">
                  Peinture Intérieure
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('isolation-thermique')} className="hover:text-white transition-colors">
                  Isolation Thermique
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('echafaudage')} className="hover:text-white transition-colors">
                  Échafaudage
                </button>
              </li>
            </ul>
          </div>

          {/* Clients */}
          <div>
            <h4 className="mb-4">Nos Clients</h4>
            <ul className="space-y-2 text-gray-400">
              <li>
                <button onClick={() => onNavigate('particuliers')} className="hover:text-white transition-colors">
                  Particuliers
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('syndics')} className="hover:text-white transition-colors">
                  Syndics
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('professionnels')} className="hover:text-white transition-colors">
                  Professionnels
                </button>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="mb-4">Contact</h4>
            <ul className="space-y-3 text-gray-400">
              <li>
                <button onClick={() => onNavigate('realisations')} className="hover:text-white transition-colors">
                  Réalisations
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('news')} className="hover:text-white transition-colors">
                  News
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('estimation')} className="hover:text-white transition-colors">
                  Estimation Gratuite
                </button>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="w-5 h-5 flex-shrink-0 mt-0.5" />
                <span>18 rue Brillat-Savarin<br />75013 Paris</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-5 h-5 flex-shrink-0" />
                <div className="flex flex-col gap-1">
                  <a href="tel:+33177997286" className="hover:text-white transition-colors" aria-label="Appeler le 01 77 99 72 86">
                    01 77 99 72 86
                  </a>
                  <a href="tel:+33605662158" className="hover:text-white transition-colors" aria-label="Appeler le 06 05 66 21 58">
                    06 05 66 21 58
                  </a>
                </div>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-5 h-5 flex-shrink-0" />
                <a href="mailto:contact@hbatrenovation.com" className="hover:text-white transition-colors" aria-label="Envoyer un email à contact@hbatrenovation.com">
                  contact@hbatrenovation.com
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
          <p>&copy; 2025 H-BAT Rénovation. Tous droits réservés.</p>
          <p className="mt-2 text-sm">
            Entreprise de rénovation à Paris • RCS Paris 890 809 981 • Assurance décennale
          </p>
          <button
            onClick={() => {
              window.dispatchEvent(new CustomEvent('openCookieSettings'));
            }}
            className="mt-4 text-xs hover:text-white transition-colors underline"
          >
            Gérer les cookies
          </button>
        </div>
      </div>
    </footer>
  );
}
