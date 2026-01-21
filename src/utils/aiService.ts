/**
 * Service d'IA pour le chatbot
 * Supporte OpenAI, Anthropic Claude, et Google Gemini
 */

interface AIConfig {
  provider: 'openai' | 'anthropic' | 'gemini' | 'fallback';
  apiKey?: string;
  model?: string;
}

// Configuration par défaut - peut être modifiée via variables d'environnement
const getAIConfig = (): AIConfig => {
  const provider = (import.meta as any).env?.VITE_AI_PROVIDER || 'fallback';
  const apiKey = (import.meta as any).env?.VITE_AI_API_KEY || '';

  return {
    provider: provider as AIConfig['provider'],
    apiKey,
    model: (import.meta as any).env?.VITE_AI_MODEL || 'gpt-3.5-turbo'
  };
};

// Contexte de l'entreprise pour l'IA
const COMPANY_CONTEXT = `Tu es l'assistant virtuel intelligent de H-BAT Rénovation, une entreprise spécialisée en rénovation à Paris et en Île-de-France depuis 2019.

INFORMATIONS ENTREPRISE:
- Nom: H-BAT Rénovation
- Services: Ravalement de façade, Peinture intérieure, Isolation thermique (ITE), Échafaudage
- Zone: Paris et toute l'Île-de-France
- Téléphone: 01 77 99 72 86 / 06 05 66 21 58
- Email: contact@hbatrenovation.com
- Adresse: 18 rue Brillat-Savarin, 75013 Paris
- Certification: RGE Qualibat
- Expérience: Depuis 2019
- Avis: 4.9/5 sur Google (1000 avis)

TARIFS:
- Ravalement: 40-140€/m² (Simple 40-80€, Complet 80-100€, Premium 100-140€)
- Peinture intérieure: 15-30€/m² (Murs 15-20€, Plafonds 20-25€, Boiseries 25-30€)
- Isolation ITE: 120-200€/m²
- Échafaudage: 10-25€/m²/mois

AIDES FINANCIÈRES:
- MaPrimeRénov' 2025: Jusqu'à 75% selon revenus (Très modestes 75%, Modestes 60%, Intermédiaires 40%)
- Certification RGE obligatoire (nous l'avons)
- Accompagnement complet dans les démarches

DÉLAIS:
- Devis: Sous 24h
- Début travaux: 1-2 semaines après validation
- Durée: 2-6 semaines selon projet

TON STYLE:
- Professionnel mais amical
- Réponds en français
- Sois concis mais complet
- Utilise des emojis avec modération
- Propose toujours de contacter un expert pour les questions complexes
- Dirige vers le devis gratuit quand c'est pertinent`;

/**
 * Appel à l'API OpenAI
 */
async function callOpenAI(userMessage: string, config: AIConfig): Promise<string> {
  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${config.apiKey}`
      },
      body: JSON.stringify({
        model: config.model || 'gpt-3.5-turbo',
        messages: [
          { role: 'system', content: COMPANY_CONTEXT },
          { role: 'user', content: userMessage }
        ],
        temperature: 0.7,
        max_tokens: 500
      })
    });

    if (!response.ok) {
      throw new Error(`OpenAI API error: ${response.status}`);
    }

    const data = await response.json();
    return data.choices[0]?.message?.content || 'Désolé, je n\'ai pas pu générer de réponse.';
  } catch (error) {
    console.error('OpenAI API error:', error);
    throw error;
  }
}

/**
 * Appel à l'API Anthropic Claude
 */
async function callAnthropic(userMessage: string, config: AIConfig): Promise<string> {
  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': config.apiKey || '',
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: config.model || 'claude-3-haiku-20240307',
        max_tokens: 500,
        messages: [
          { role: 'user', content: `${COMPANY_CONTEXT}\n\nQuestion client: ${userMessage}` }
        ]
      })
    });

    if (!response.ok) {
      throw new Error(`Anthropic API error: ${response.status}`);
    }

    const data = await response.json();
    return data.content[0]?.text || 'Désolé, je n\'ai pas pu générer de réponse.';
  } catch (error) {
    console.error('Anthropic API error:', error);
    throw error;
  }
}

/**
 * Appel à l'API Google Gemini
 */
async function callGemini(userMessage: string, config: AIConfig): Promise<string> {
  try {
    const apiKey = config.apiKey || '';
    const model = config.model || 'gemini-pro';

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: `${COMPANY_CONTEXT}\n\nQuestion client: ${userMessage}`
            }]
          }]
        })
      }
    );

    if (!response.ok) {
      throw new Error(`Gemini API error: ${response.status}`);
    }

    const data = await response.json();
    return data.candidates[0]?.content?.parts[0]?.text || 'Désolé, je n\'ai pas pu générer de réponse.';
  } catch (error) {
    console.error('Gemini API error:', error);
    throw error;
  }
}

/**
 * Base de connaissances avancée pour le chatbot (Sans API externe)
 */
interface KnowledgeItem {
  keywords: string[];
  priority: number; // 1 (faible) à 5 (fort)
  responses: string[];
}

const KNOWLEDGE_BASE: Record<string, KnowledgeItem> = {
  greetings: {
    keywords: ['bonjour', 'salut', 'coucou', 'hello', 'yo', 'bonsoir'],
    priority: 5,
    responses: [
      "Bonjour ! 👋 Je suis l'assistant virtuel de H-BAT Rénovation. Comment puis-je vous aider dans votre projet de rénovation aujourd'hui ?",
      "Bonjour ! Ravi de vous accueillir chez H-BAT. Avez-vous une question sur nos services de rénovation ?",
      "Bienvenue chez H-BAT Rénovation ! Je suis là pour répondre à toutes vos questions."
    ]
  },
  farewell: {
    keywords: ['au revoir', 'bye', 'adieu', 'a plus', 'merci', 'top', 'super'],
    priority: 4,
    responses: [
      "Au revoir et à très bientôt ! N'hésitez pas si vous avez d'autres questions. 👋",
      "Avec plaisir ! L'équipe H-BAT reste à votre disposition. Bonne journée !",
      "Merci à vous ! N'oubliez pas que vous pouvez demander un devis gratuit à tout moment."
    ]
  },
  ravalement_prix: {
    keywords: ['prix', 'tarif', 'cout', 'combien', 'devis', 'budget', 'ravalement', 'façade', 'facade'],
    priority: 4,
    responses: [
      "💰 **Tarifs Ravalement de Façade** :\n\n• **Nettoyage simple** : 30-50€/m²\n• **Ravalement peinture** : 40-80€/m²\n• **Ravalement complet (enduit)** : 80-140€/m²\n\nLe prix dépend de l'état du support et de l'accès. Un devis sur place est nécessaire pour un prix exact. Voulez-vous prendre rendez-vous ?"
    ]
  },
  peinture_prix: {
    keywords: ['prix', 'tarif', 'cout', 'combien', 'devis', 'budget', 'peinture', 'interieur', 'mur', 'plafond'],
    priority: 4,
    responses: [
      "💰 **Tarifs Peinture Intérieure** :\n\n• **Murs** : 15-25€/m² (2 couches)\n• **Plafonds** : 20-30€/m²\n• **Boiseries/Portes** : 25-40€/m²\n\nNous utilisons des peintures écologiques certifiées (A+). Le tarif inclut la protection et le nettoyage."
    ]
  },
  isolation_prix: {
    keywords: ['prix', 'tarif', 'cout', 'combien', 'devis', 'budget', 'isolation', 'ite', 'exterieur', 'thermique'],
    priority: 4,
    responses: [
      "💰 **Tarifs Isolation Extérieure (ITE)** :\n\n• **Polystyrène** : 120-160€/m²\n• **Laine de roche** : 140-190€/m²\n• **Fibre de bois** : 160-220€/m²\n\n⚠️ **Important** : Ces travaux sont éligibles aux aides (MaPrimeRénov', CEE) qui peuvent financer jusqu'à 75% du projet ! Voulez-vous une simulation ?"
    ]
  },
  echafaudage_prix: {
    keywords: ['prix', 'tarif', 'cout', 'combien', 'devis', 'budget', 'echafaudage', 'échafaudage', 'location'],
    priority: 4,
    responses: [
      "💰 **Tarifs Échafaudage** :\n\n• **Montage/Démontage** : 20-40€/m²\n• **Location** : 10-25€/m²/mois\n\nLe prix varie selon la complexité et la durée. Nous incluons les filets de protection et la sécurité."
    ]
  },
  delais: {
    keywords: ['délai', 'temps', 'duree', 'durée', 'quand', 'commencer', 'disponible', 'dispo'],
    priority: 3,
    responses: [
      "⏱️ **Nos délais moyens** :\n\n• **Devis** : Sous 24-48h\n• **Démarrage** : 1 à 3 semaines après signature\n• **Durée travaux** : 2-4 semaines (selon projet)\n\nNous sommes actuellement disponibles pour de nouveaux chantiers !"
    ]
  },
  aides: {
    keywords: ['aide', 'prime', 'subvention', 'maprimerenov', 'etat', 'financement', 'credit'],
    priority: 5,
    responses: [
      "🎁 **Aides Financières 2025** :\n\nEn tant qu'entreprise **RGE Qualibat**, nous vous donnons accès à :\n\n✅ **MaPrimeRénov'**\n✅ **Primes CEE**\n✅ **Éco-PTZ (Taux 0%)**\n✅ **TVA réduite (5.5%)**\n\nNous gérons votre dossier administratif de A à Z !"
    ]
  },
  contact: {
    keywords: ['telephone', 'tel', 'appeler', 'mail', 'email', 'contact', 'joindre', 'rdv', 'rendez-vous'],
    priority: 5,
    responses: [
      "📞 **Contactez-nous directement** :\n\n• Tél : **01 77 99 72 86**\n• Portable : **06 05 66 21 58**\n• Email : **contact@hbatrenovation.com**\n\n📍 Bureaux : 18 rue Brillat-Savarin, 75013 Paris\n🕒 Ouvert du Lundi au Vendredi (8h-19h)"
    ]
  },
  zone: {
    keywords: ['zone', 'ville', 'deplacement', 'intervenez', 'ou', 'habite', 'region'],
    priority: 3,
    responses: [
      "📍 **Zone d'intervention** :\n\nNous intervenons dans **toute l'Île-de-France** :\n• Paris (tous arrondissements)\n• Hauts-de-Seine (92)\n• Val-de-Marne (94)\n• Seine-Saint-Denis (93)\n• Yvelines, Essonne, Val-d'Oise..."
    ]
  },
  entreprise: {
    keywords: ['qui', 'entreprise', 'societe', 'hbat', 'h-bat', 'experience', 'anciennete', 'avis'],
    priority: 3,
    responses: [
      "🏢 **À propos de H-BAT Rénovation** :\n\n• **Création** : 2019\n• **Siège** : Paris 13ème\n• **Certification** : RGE Qualibat\n• **Assurance** : Garantie Décennale AXA\n• **Équipe** : 15 artisans qualifiés\n• **Satisfaction** : 4.8/5 (Google Avis)"
    ]
  }
};

/**
 * Logique de recherche avancée
 */
function findBestResponse(userMessage: string): string | null {
  const messageLower = userMessage.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); // Enlever accents

  let bestMatch: { key: string; score: number } | null = null;

  // Parcourir toutes les catégories
  for (const [key, data] of Object.entries(KNOWLEDGE_BASE)) {
    let score = 0;

    // Vérifier chaque mot-clé
    for (const keyword of data.keywords) {
      if (messageLower.includes(keyword)) {
        score += data.priority; // Ajouter la priorité si mot-clé trouvé

        // Bonus si le mot-clé est exact ou long
        if (keyword.length > 4) score += 1;
      }
    }

    // Si on a trouvé des correspondances
    if (score > 0) {
      // Si c'est le meilleur score jusqu'à présent
      if (!bestMatch || score > bestMatch.score) {
        bestMatch = { key, score };
      }
    }
  }

  if (bestMatch && bestMatch.score >= 2) {
    const responses = KNOWLEDGE_BASE[bestMatch.key].responses;
    // Retourner une réponse aléatoire parmi celles disponibles pour varier
    return responses[Math.floor(Math.random() * responses.length)];
  }

  return null;
}

/**
 * Fallback AI améliorée (v2)
 */
function fallbackAI(userMessage: string): string {
  // 1. Essayer de trouver une réponse intelligente
  const smartResponse = findBestResponse(userMessage);
  if (smartResponse) return smartResponse;

  // 2. Si aucune correspondance précise
  return "Je ne suis pas sûr d'avoir bien compris votre demande. 🤔\n\nPouvez-vous préciser ? Je peux vous renseigner sur :\n\n• 💰 Les tarifs (ex: 'prix peinture')\n• 🏗️ Les services (ex: 'ravalement')\n• 🎁 Les aides (ex: 'MaPrimeRénov')\n• 📞 Contact et RDV";
}


/**
 * Fonction principale pour obtenir une réponse IA
 */
export async function getAIResponse(userMessage: string): Promise<string> {
  const config = getAIConfig();

  // Si pas de clé API ou provider = fallback, utilise le fallback
  if (config.provider === 'fallback' || !config.apiKey) {
    return fallbackAI(userMessage);
  }

  try {
    switch (config.provider) {
      case 'openai':
        return await callOpenAI(userMessage, config);

      case 'anthropic':
        return await callAnthropic(userMessage, config);

      case 'gemini':
        return await callGemini(userMessage, config);

      default:
        return fallbackAI(userMessage);
    }
  } catch (error) {
    console.error('AI service error, falling back to rule-based:', error);
    // En cas d'erreur, utilise le fallback
    return fallbackAI(userMessage);
  }
}

/**
 * Vérifie si une API IA est configurée
 */
export function isAIConfigured(): boolean {
  const config = getAIConfig();
  return config.provider !== 'fallback' && !!config.apiKey;
}

