import React, { useState } from 'react';
import { Button } from './ui/button';
import { Phone, Mail, Menu, X } from 'lucide-react';
// @ts-ignore - Vite handles image imports
import logo from '../assets/5d7def2a41798153cbe8899576d932ffb1c62e85.png';

interface HeaderProps {
  currentPage: string;
  onNavigate: (page: string) => void;
}

export function Header({ currentPage, onNavigate }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navigation = [
    { name: 'Accueil', href: 'home' },
    {
      name: 'Services',
      href: 'services',
      submenu: [
        { name: 'Ravalement Façade', href: 'ravalement-facade' },
        { name: 'Peinture Intérieure', href: 'peinture-interieure' },
        { name: 'Isolation Thermique', href: 'isolation-thermique' },
        { name: 'Échafaudage', href: 'echafaudage' },
      ]
    },
    {
      name: 'Clients',
      href: 'clients',
      submenu: [
        { name: 'Particuliers', href: 'particuliers' },
        { name: 'Syndics', href: 'syndics' },
        { name: 'Professionnels', href: 'professionnels' },
      ]
    },
    { name: 'Réalisations', href: 'realisations' },
    { name: 'News', href: 'news' },
    { name: 'Actualités', href: 'actualites' },
    { name: 'Estimation Gratuite', href: 'estimation' },
    { name: 'Contact', href: 'contact' },
  ];

  return (
    <header className="bg-white shadow-md sticky top-0 z-50">
      {/* Top bar */}
      <div className="bg-blue-900 text-white py-2">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center text-sm">
            <div className="flex gap-6">
              <a href="tel:+33177997286" className="flex items-center gap-2 hover:text-blue-200" aria-label="Appeler le 01 77 99 72 86">
                <Phone className="w-4 h-4" />
                <span>01 77 99 72 86</span>
              </a>
              <a href="tel:+33605662158" className="hidden md:flex items-center gap-2 hover:text-blue-200" aria-label="Appeler le 06 05 66 21 58">
                <Phone className="w-4 h-4" />
                <span>06 05 66 21 58</span>
              </a>
              <a href="mailto:contact@hbatrenovation.com" className="hidden lg:flex items-center gap-2 hover:text-blue-200" aria-label="Envoyer un email à contact@hbatrenovation.com">
                <Mail className="w-4 h-4" />
                <span>contact@hbatrenovation.com</span>
              </a>
            </div>
            <div className="text-sm">
              18 rue Brillat-Savarin, 75013 Paris
            </div>
          </div>
        </div>
      </div>

      {/* Main header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center py-4">
          {/* Logo */}
          <div className="cursor-pointer flex items-center gap-3" onClick={() => onNavigate('home')}>
            <img src={logo} alt="H-BAT Rénovation" className="h-16 w-auto" />
            <div>
              <h1 className="text-2xl text-blue-900">
                H-BAT <span className="text-orange-500">Rénovation</span>
              </h1>
              <p className="text-xs text-gray-600">Expert en rénovation depuis 2019</p>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-8">
            {navigation.map((item) => (
              <div key={item.name} className="relative group">
                <button
                  onClick={() => onNavigate(item.href)}
                  className={`text-gray-700 hover:text-blue-900 transition-colors ${currentPage === item.href ? 'text-blue-900' : ''
                    }`}
                >
                  {item.name}
                </button>
                {item.submenu && (
                  <div className="absolute top-full left-0 mt-2 w-56 bg-white shadow-lg rounded-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all">
                    <div className="py-2">
                      {item.submenu.map((subitem) => (
                        <button
                          key={subitem.name}
                          onClick={() => onNavigate(subitem.href)}
                          className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-blue-50 hover:text-blue-900"
                        >
                          {subitem.name}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </nav>

          {/* Mobile menu button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-t">
          <div className="px-4 py-4 space-y-3">
            {navigation.map((item) => (
              <div key={item.name}>
                <button
                  onClick={() => {
                    onNavigate(item.href);
                    setMobileMenuOpen(false);
                  }}
                  className="block w-full text-left py-2 text-gray-700 hover:text-blue-900"
                >
                  {item.name}
                </button>
                {item.submenu && (
                  <div className="pl-4 space-y-2 mt-2">
                    {item.submenu.map((subitem) => (
                      <button
                        key={subitem.name}
                        onClick={() => {
                          onNavigate(subitem.href);
                          setMobileMenuOpen(false);
                        }}
                        className="block w-full text-left py-1 text-sm text-gray-600 hover:text-blue-900"
                      >
                        {subitem.name}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
