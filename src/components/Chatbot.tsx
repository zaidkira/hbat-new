import React, { useState, useEffect, useRef } from 'react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Input } from './ui/input';
import { MessageCircle, X, Send, Phone, Mail, Loader2, ThumbsUp, ThumbsDown } from 'lucide-react';
import { getAIResponse, isAIConfigured } from '../utils/aiService';

interface Message {
  text: string;
  isBot: boolean;
  timestamp?: Date;
  id?: string;
  feedback?: 'positive' | 'negative' | null;
}

export function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      text: "Bonjour ! Je suis l'assistant virtuel intelligent H-BAT Rénovation. Comment puis-je vous aider aujourd'hui ?",
      isBot: true,
      timestamp: new Date(),
      id: 'welcome'
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Générer un ID unique pour chaque message
  const generateMessageId = () => {
    return `msg-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  };

  // Auto-scroll vers le bas
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const quickReplies = [
    { text: 'Demander un devis', action: 'devis' },
    { text: 'Nos services', action: 'services' },
    { text: 'Aides financières', action: 'aides' },
    { text: 'Parler à un expert', action: 'contact' },
  ];

  // Fonction d'analyse intelligente du message avec vraie IA
  const analyzeMessageWithAI = async (userMessage: string): Promise<string> => {
    try {
      // Utilise le service IA (OpenAI, Anthropic, Gemini, ou fallback)
      const response = await getAIResponse(userMessage);
      return response;
    } catch (error) {
      console.error('Erreur lors de l\'appel IA:', error);
      // En cas d'erreur, réponse de secours
      return "Je rencontre une difficulté technique. Pour une réponse immédiate, contactez-nous au 01 77 99 72 86 ou par email à contact@hbatrenovation.com. Désolé pour le désagrément !";
    }
  };

  const handleQuickReply = async (action: string) => {
    let botResponse = '';

    switch (action) {
      case 'devis':
        botResponse = "📋 Pour obtenir votre devis gratuit :\n\n1️⃣ Estimation instantanée : Utilisez notre calculateur en ligne (redirection dans 2 secondes...)\n2️⃣ Devis personnalisé : Appelez-nous au 01 77 99 72 86 ou 06 05 66 21 58\n3️⃣ Email : contact@hbatrenovation.com\n\n✅ Réponse garantie sous 24h maximum !";
        setTimeout(() => {
          window.location.hash = 'estimation';
          window.dispatchEvent(new HashChangeEvent('hashchange'));
        }, 2000);
        break;
      case 'services':
        botResponse = "🏗️ Nos 4 services experts :\n\n1️⃣ **Ravalement de Façade** (40-140€/m²)\n• Nettoyage, réparation, enduit, peinture\n\n2️⃣ **Peinture Intérieure** (15-30€/m²)\n• Peintures écologiques sans COV\n\n3️⃣ **Isolation Thermique ITE** (120-200€/m²)\n• Jusqu'à 75% d'aides MaPrimeRénov'\n\n4️⃣ **Échafaudage** (10-25€/m²/mois)\n• Installation certifiée sécurité\n\nQuel service vous intéresse ? 💬";
        break;
      case 'aides':
        botResponse = "💰 **Aides Financières 2025** :\n\n✅ **MaPrimeRénov'** pour l'ITE :\n• Très modestes : jusqu'à 75%\n• Modestes : jusqu'à 60%\n• Intermédiaires : jusqu'à 40%\n\n✅ **Nous sommes certifiés RGE Qualibat**\n✅ Accompagnement complet dans vos démarches\n✅ Avance des frais possible\n\n📞 Simulation personnalisée : 01 77 99 72 86";
        break;
      case 'contact':
        botResponse = "📞 **Contactez nos experts** :\n\n☎️ **Téléphone** :\n• 01 77 99 72 86\n• 06 05 66 21 58\n• Lun-Ven 8h-18h, Sam 9h-13h\n\n📧 **Email** :\n• contact@hbatrenovation.com\n• Réponse sous 24h\n\n📍 **Zone** : Paris & Île-de-France\n\nJe vous mets en relation ? 🤝";
        break;
      default:
        botResponse = "Je suis là pour vous aider. Posez-moi vos questions sur nos services de rénovation !";
    }

    setMessages(prev => [...prev,
    {
      text: quickReplies.find(r => r.action === action)?.text || '',
      isBot: false,
      timestamp: new Date(),
      id: generateMessageId()
    },
    ]);

    setIsTyping(true);
    await new Promise(resolve => setTimeout(resolve, 800));
    setIsTyping(false);

    const botMessageId = generateMessageId();
    setMessages(prev => [...prev, {
      text: botResponse,
      isBot: true,
      timestamp: new Date(),
      id: botMessageId,
      feedback: null
    }]);
  };

  const handleSendMessage = async () => {
    if (!inputValue.trim()) return;

    const userMessage = inputValue;
    setMessages(prev => [...prev, {
      text: userMessage,
      isBot: false,
      timestamp: new Date(),
      id: generateMessageId()
    }]);
    setInputValue('');

    // Simulation de "l'IA qui réfléchit"
    setIsTyping(true);
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Analyse intelligente du message
    const response = await analyzeMessageWithAI(userMessage);

    setIsTyping(false);
    const botMessageId = generateMessageId();
    setMessages(prev => [...prev, {
      text: response,
      isBot: true,
      timestamp: new Date(),
      id: botMessageId,
      feedback: null
    }]);
  };

  // Gestion du feedback
  const handleFeedback = (messageId: string | undefined, feedbackType: 'positive' | 'negative') => {
    if (!messageId) return;

    setMessages(prev => prev.map(msg => {
      if (msg.id === messageId) {
        // Si le feedback est déjà donné, ne rien faire
        if (msg.feedback) return msg;

        // Sauvegarder le feedback dans localStorage pour analyse
        try {
          const feedbacks = JSON.parse(localStorage.getItem('chatbot-feedbacks') || '[]');
          feedbacks.push({
            messageId,
            feedback: feedbackType,
            timestamp: new Date().toISOString(),
            messageText: msg.text.substring(0, 100) // Premiers 100 caractères
          });
          localStorage.setItem('chatbot-feedbacks', JSON.stringify(feedbacks));
        } catch (error) {
          console.error('Erreur lors de la sauvegarde du feedback:', error);
        }

        // Afficher un message de remerciement
        setTimeout(() => {
          const thankYouMessage = feedbackType === 'positive'
            ? "Merci pour votre retour positif ! 😊 N'hésitez pas si vous avez d'autres questions."
            : "Merci pour votre retour. Je vais m'améliorer ! 💪 Avez-vous besoin d'aide supplémentaire ?";

          setMessages(prev => [...prev, {
            text: thankYouMessage,
            isBot: true,
            timestamp: new Date(),
            id: generateMessageId()
          }]);
        }, 500);

        return { ...msg, feedback: feedbackType };
      }
      return msg;
    }));
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <>
      {/* Chat Button */}
      {!isOpen && (
        <Button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 h-14 w-14 rounded-full shadow-2xl bg-blue-900 hover:bg-blue-800 z-50 animate-pulse"
          size="icon"
        >
          <MessageCircle className="h-6 w-6" />
        </Button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <Card className="fixed bottom-6 right-6 w-96 h-[600px] shadow-2xl flex flex-col z-50 overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-900 to-blue-700 text-white p-4 flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="bg-white p-2 rounded-full">
                <MessageCircle className="h-5 w-5 text-blue-900" />
              </div>
              <div>
                <p className="font-semibold">Assistant H-BAT IA</p>
                <p className="text-xs text-blue-200 flex items-center gap-1">
                  <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
                  {isAIConfigured() ? 'IA Active • Répond intelligemment' : 'Mode Standard • Répond instantanément'}
                </p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsOpen(false)}
              className="text-white hover:bg-blue-800"
            >
              <X className="h-5 w-5" />
            </Button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
            {messages.map((message, index) => (
              <div
                key={message.id || index}
                className={`flex ${message.isBot ? 'justify-start' : 'justify-end'}`}
              >
                <div className="flex flex-col max-w-[80%]">
                  <div
                    className={`p-3 rounded-lg ${message.isBot
                        ? 'bg-white text-gray-800 shadow-sm rounded-tl-none'
                        : 'bg-blue-900 text-white rounded-tr-none'
                      }`}
                  >
                    <p className="text-sm whitespace-pre-line">{message.text}</p>
                  </div>

                  {/* Feedback buttons UNIQUEMENT pour les messages du bot (jamais pour les messages utilisateur) */}
                  {message.isBot === true && message.id && message.id !== 'welcome' && (
                    <div className="flex items-center gap-2 mt-2 mb-1">
                      <span className="text-xs text-gray-500">Cette réponse vous a-t-elle aidé ?</span>
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          className={`h-7 px-2 ${message.feedback === 'positive'
                              ? 'bg-green-100 text-green-700 hover:bg-green-200'
                              : 'hover:bg-gray-100'
                            }`}
                          onClick={() => handleFeedback(message.id, 'positive')}
                          disabled={!!message.feedback}
                        >
                          <ThumbsUp className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className={`h-7 px-2 ${message.feedback === 'negative'
                              ? 'bg-red-100 text-red-700 hover:bg-red-200'
                              : 'hover:bg-gray-100'
                            }`}
                          onClick={() => handleFeedback(message.id, 'negative')}
                          disabled={!!message.feedback}
                        >
                          <ThumbsDown className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>
                  )}

                  {message.timestamp && (
                    <span className={`text-xs text-gray-400 mt-1 ${message.isBot ? 'text-left' : 'text-right'}`}>
                      {formatTime(message.timestamp)}
                    </span>
                  )}
                </div>
              </div>
            ))}

            {/* Typing Indicator */}
            {isTyping && (
              <div className="flex justify-start">
                <div className="bg-white text-gray-800 shadow-sm p-3 rounded-lg rounded-tl-none">
                  <div className="flex gap-1">
                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></span>
                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></span>
                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></span>
                  </div>
                </div>
              </div>
            )}

            {/* Quick Replies */}
            {messages.length <= 2 && (
              <div className="space-y-2 pt-2">
                <p className="text-xs text-gray-500 text-center">Sujets rapides :</p>
                <div className="grid grid-cols-2 gap-2">
                  {quickReplies.map((reply) => (
                    <Button
                      key={reply.action}
                      variant="outline"
                      size="sm"
                      onClick={() => handleQuickReply(reply.action)}
                      className="text-xs h-auto py-2 px-3 hover:bg-blue-50 hover:border-blue-900"
                    >
                      {reply.text}
                    </Button>
                  ))}
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Contact Options */}
          <div className="border-t bg-white p-3 flex gap-2">
            <Button
              variant="outline"
              size="sm"
              className="flex-1 hover:bg-blue-50"
              onClick={() => window.location.href = 'tel:+33177997286'}
            >
              <Phone className="h-4 w-4 mr-1" />
              Appeler
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="flex-1 hover:bg-blue-50"
              onClick={() => window.location.href = 'mailto:contact@hbatrenovation.com'}
            >
              <Mail className="h-4 w-4 mr-1" />
              Email
            </Button>
          </div>

          {/* Input */}
          <div className="border-t p-4 bg-white">
            <div className="flex gap-2">
              <Input
                placeholder="Posez votre question..."
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                className="flex-1"
                disabled={isTyping}
              />
              <Button
                onClick={handleSendMessage}
                size="icon"
                className="bg-blue-900 hover:bg-blue-800"
                disabled={isTyping || !inputValue.trim()}
              >
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </Card>
      )}
    </>
  );
}
