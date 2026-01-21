/**
 * Article Storage & Management System
 * Manages article lifecycle, daily publishing, and localStorage persistence
 */

import { NewsArticle } from './newsArticleGenerator';

const STORAGE_KEY = 'hbat-articles';
const LAST_PUBLISH_KEY = 'hbat-last-publish-date';
const SERVICE_DAILY_KEY = 'hbat-service-daily'; // Track which service was published today

export interface StoredArticle extends NewsArticle {
  published: boolean;
  publishedDate: string;
  createdAt: string;
}

/**
 * Get all stored articles from localStorage
 */
export function getAllStoredArticles(): StoredArticle[] {
  if (typeof window === 'undefined') return [];

  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return [];
    return JSON.parse(stored);
  } catch (error) {
    console.error('Error reading articles from storage:', error);
    return [];
  }
}

/**
 * Save article to localStorage
 */
export function saveArticle(article: NewsArticle): StoredArticle {
  const storedArticle: StoredArticle = {
    ...article,
    published: true,
    publishedDate: new Date().toISOString().split('T')[0],
    createdAt: new Date().toISOString(),
  };

  const allArticles = getAllStoredArticles();
  // Check if article with same ID already exists
  const existingIndex = allArticles.findIndex(a => a.id === article.id);

  if (existingIndex >= 0) {
    allArticles[existingIndex] = storedArticle;
  } else {
    allArticles.push(storedArticle);
  }

  // Sort by date (newest first)
  allArticles.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  localStorage.setItem(STORAGE_KEY, JSON.stringify(allArticles));
  return storedArticle;
}

/**
 * Get article by ID
 */
export function getArticleById(id: string): StoredArticle | null {
  const articles = getAllStoredArticles();
  return articles.find(a => a.id === id) || null;
}

/**
 * Get articles by category/service
 */
export function getArticlesByCategory(category: string): StoredArticle[] {
  const articles = getAllStoredArticles();
  if (category === 'all') return articles;
  return articles.filter(a => a.category === category);
}

/**
 * Get articles published on a specific date
 */
export function getArticlesByDate(date: string): StoredArticle[] {
  const articles = getAllStoredArticles();
  return articles.filter(a => a.publishedDate === date);
}

/**
 * Check if an article was published today for a specific service
 */
export function hasPublishedTodayForService(service: string): boolean {
  if (typeof window === 'undefined') return false;

  try {
    const serviceDaily = localStorage.getItem(SERVICE_DAILY_KEY);
    if (!serviceDaily) return false;

    const data = JSON.parse(serviceDaily);
    const today = new Date().toISOString().split('T')[0];

    return data.date === today && data.services && data.services.includes(service);
  } catch (error) {
    console.error('Error checking service publish date:', error);
    return false;
  }
}

/**
 * Check if all services have published today
 */
export function hasPublishedAllServicesToday(): boolean {
  if (typeof window === 'undefined') return false;

  try {
    const serviceDaily = localStorage.getItem(SERVICE_DAILY_KEY);
    if (!serviceDaily) return false;

    const data = JSON.parse(serviceDaily);
    const today = new Date().toISOString().split('T')[0];

    const requiredServices = ['ravalement', 'peinture', 'isolation', 'echafaudage'];
    return data.date === today &&
      data.services &&
      requiredServices.every(s => data.services.includes(s));
  } catch (error) {
    console.error('Error checking all services publish date:', error);
    return false;
  }
}

/**
 * Check if an article was published today (any service)
 */
export function hasPublishedToday(): boolean {
  return hasPublishedAllServicesToday();
}

/**
 * Mark that an article was published today for a specific service
 */
export function markPublishedTodayForService(service: string): void {
  if (typeof window === 'undefined') return;

  try {
    const today = new Date().toISOString().split('T')[0];
    const serviceDaily = localStorage.getItem(SERVICE_DAILY_KEY);

    let data: { date: string; services: string[] } = { date: today, services: [] };

    if (serviceDaily) {
      const parsed = JSON.parse(serviceDaily);
      if (parsed.date === today) {
        data = parsed;
      }
    }

    if (!data.services.includes(service)) {
      data.services.push(service);
    }

    localStorage.setItem(SERVICE_DAILY_KEY, JSON.stringify(data));
    localStorage.setItem(LAST_PUBLISH_KEY, today);
  } catch (error) {
    console.error('Error marking service publish date:', error);
  }
}

/**
 * Mark that an article was published today (legacy support)
 */
export function markPublishedToday(): void {
  // This is now handled per-service, but keep for compatibility
  const today = new Date().toISOString().split('T')[0];
  localStorage.setItem(LAST_PUBLISH_KEY, today);
}

/**
 * Get the last publish date
 */
export function getLastPublishDate(): string | null {
  if (typeof window === 'undefined') return null;

  try {
    return localStorage.getItem(LAST_PUBLISH_KEY);
  } catch (error) {
    return null;
  }
}

/**
 * Get recent articles (last N days)
 */
export function getRecentArticles(days: number = 30): StoredArticle[] {
  const articles = getAllStoredArticles();
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - days);

  return articles.filter(article => {
    const articleDate = new Date(article.date);
    return articleDate >= cutoffDate;
  });
}

/**
 * Delete article by ID
 */
export function deleteArticle(id: string): boolean {
  const articles = getAllStoredArticles();
  const filtered = articles.filter(a => a.id !== id);

  if (filtered.length === articles.length) return false;

  localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
  return true;
}

/**
 * Get article count by category
 */
export function getArticleCountByCategory(): Record<string, number> {
  const articles = getAllStoredArticles();
  const counts: Record<string, number> = {};

  articles.forEach(article => {
    counts[article.category] = (counts[article.category] || 0) + 1;
  });

  return counts;
}

/**
 * Clear all articles except those from the 4 main services
 */
export function clearNonServiceArticles(): void {
  if (typeof window === 'undefined') return;

  const validServices = ['ravalement', 'peinture', 'isolation', 'echafaudage'];
  const articles = getAllStoredArticles();
  const filteredArticles = articles.filter(article =>
    validServices.includes(article.category)
  );

  localStorage.setItem(STORAGE_KEY, JSON.stringify(filteredArticles));
  console.log(`🧹 Nettoyage: ${articles.length - filteredArticles.length} articles supprimés, ${filteredArticles.length} conservés`);
}

/**
 * Clear all articles
 */
export function clearAllArticles(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(STORAGE_KEY);
  console.log('🧹 Tous les articles ont été supprimés');
}


const CONTENT_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbwPwQocRuhbdW08JYqIB4djFEa_NSxiTae7cqagcZ4t0WGxSM5GJOYk8IJiugzbom16Dg/exec';

/**
 * Fetch news from Google Sheet
 */
export async function fetchNews(): Promise<StoredArticle[]> {
  try {
    const response = await fetch(`${CONTENT_SCRIPT_URL}?type=getNews`);
    const result = await response.json();

    if (result.success && result.news) {
      const sheetNews: StoredArticle[] = result.news.map((item: any) => ({
        id: item.id || `news-${Date.now()}`,
        title: item.title,
        description: item.description,
        category: item.category || 'ravalement',
        date: item.date,
        imageUrl: item.image,
        source: 'Admin',
        published: true,
        publishedDate: item.date,
        createdAt: new Date().toISOString()
      }));

      // Merge with local storage to keep manually added items if any (optional policy)
      // For now, let's rely on server as truth for "Admin" source items
      const currentLocal = getAllStoredArticles();
      const nonAdminItems = currentLocal.filter(a => a.source !== 'Admin');
      const newAllItems = [...nonAdminItems, ...sheetNews];

      // Sort
      newAllItems.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

      localStorage.setItem(STORAGE_KEY, JSON.stringify(newAllItems));
      return newAllItems;
    }
    return getAllStoredArticles();
  } catch (error) {
    console.error('Error fetching news:', error);
    return getAllStoredArticles();
  }
}

/**
 * Fetch realisations from Google Sheet
 */
export async function fetchRealisations(): Promise<any[]> {
  try {
    const response = await fetch(`${CONTENT_SCRIPT_URL}?type=getRealisations`);
    const result = await response.json();

    if (result.success && result.realisations) {
      const sheetRealisations = result.realisations.map((item: any) => ({
        id: item.id,
        title: item.title,
        location: item.location,
        image: item.image,
        date: item.date
      }));

      localStorage.setItem('hbat-realizations', JSON.stringify(sheetRealisations));
      return sheetRealisations;
    }
    return JSON.parse(localStorage.getItem('hbat-realizations') || '[]');
  } catch (error) {
    console.error('Error fetching realisations:', error);
    return JSON.parse(localStorage.getItem('hbat-realizations') || '[]');
  }
}

/**
 * Fetch actualites from Google Sheet
 */
export async function fetchActualites(): Promise<any[]> {
  try {
    const response = await fetch(`${CONTENT_SCRIPT_URL}?type=getActualites`);
    const result = await response.json();

    if (result.success && result.actualites) {
      const sheetActualites = result.actualites.map((item: any) => ({
        id: item.id,
        title: item.title,
        description: item.description,
        location: item.location,
        image: item.image,
        date: item.date
      }));

      localStorage.setItem('hbat-actualites', JSON.stringify(sheetActualites));
      return sheetActualites;
    }
    return JSON.parse(localStorage.getItem('hbat-actualites') || '[]');
  } catch (error) {
    console.error('Error fetching actualites:', error);
    return JSON.parse(localStorage.getItem('hbat-actualites') || '[]');
  }
}
