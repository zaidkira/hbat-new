import React, { useState, useEffect } from 'react';
import { Card } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { Badge } from '../components/ui/badge';
import { authenticateAdmin, isAdminAuthenticated, logout, isAccountLocked, getRemainingLockoutTime, getFailedAttemptCount } from '../utils/adminAuth';
import { saveArticle, getAllStoredArticles, StoredArticle } from '../utils/articleStorage';
import { Loader2, LogOut, Plus, Edit, Trash2, Eye, Save, X, Search, Mail, Phone, Calendar, Filter, Download, Upload, Settings, FileText, Database, BarChart, RefreshCw, FileSpreadsheet, CheckCircle, AlertCircle } from 'lucide-react';

interface AdminDashboardProps {
  onNavigate: (page: string) => void;
}

interface ContactSubmission {
  id?: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  clientType: string;
  date: string;
}

interface Realization {
  id: string;
  title: string; // Titre du service
  location: string; // Localisation
  image: string; // Image en base64
  date: string;
}

interface Actualite {
  id: string;
  title: string; // Titre de ce qu'on fait
  description: string; // Description du travail
  location: string; // Localisation
  image: string; // Image en base64
  date: string;
}

export function AdminDashboard({ onNavigate }: AdminDashboardProps) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  // Realizations state
  const [realizations, setRealizations] = useState<Realization[]>([]);
  const [editingRealization, setEditingRealization] = useState<Realization | null>(null);
  const [realizationForm, setRealizationForm] = useState({
    title: '',
    location: '',
    image: ''
  });
  const [searchRealizations, setSearchRealizations] = useState('');

  // News state
  const [newsArticles, setNewsArticles] = useState<StoredArticle[]>([]);
  const [editingNews, setEditingNews] = useState<StoredArticle | null>(null);
  const [newsForm, setNewsForm] = useState({
    title: '',
    description: '',
    category: 'ravalement' as 'ravalement' | 'peinture' | 'isolation' | 'echafaudage',
    imageUrl: ''
  });

  // Actualites state
  const [actualites, setActualites] = useState<Actualite[]>([]);
  const [editingActualite, setEditingActualite] = useState<Actualite | null>(null);
  const [actualiteForm, setActualiteForm] = useState({
    title: '',
    description: '',
    location: '',
    image: ''
  });
  const [searchActualites, setSearchActualites] = useState('');

  // Contact submissions state
  const [contactSubmissions, setContactSubmissions] = useState<ContactSubmission[]>([]);
  const [loadingContacts, setLoadingContacts] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [selectedSubmission, setSelectedSubmission] = useState<ContactSubmission | null>(null);

  // Statistics state
  const [stats, setStats] = useState({
    realizations: 0,
    news: 0,
    actualites: 0,
    contacts: 0
  });

  // Backup state
  const [backupStatus, setBackupStatus] = useState<{
    lastBackup: string | null;
    scheduledBackupEnabled: boolean;
    nextBackup: string;
  } | null>(null);
  const [isBackingUp, setIsBackingUp] = useState(false);
  const [backupMessage, setBackupMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const API_BASE = '/api';

  useEffect(() => {
    // Check if already authenticated
    if (isAdminAuthenticated()) {
      setIsAuthenticated(true);
      loadData();
    }
  }, []);

  const loadData = () => {
    loadRealizations();
    loadNewsArticles();
    loadActualites();
    loadContactSubmissions();
    loadBackupStatus();
  };

  const loadBackupStatus = async () => {
    try {
      const response = await fetch(`${API_BASE}/backup/status`);
      const result = await response.json();
      if (result.success) {
        setBackupStatus({
          lastBackup: result.lastBackup,
          scheduledBackupEnabled: result.scheduledBackupEnabled,
          nextBackup: result.nextBackup
        });
      }
    } catch (error) {
      console.error('Error loading backup status:', error);
    }
  };

  const handleManualBackup = async () => {
    setIsBackingUp(true);
    setBackupMessage(null);
    try {
      const response = await fetch(`${API_BASE}/backup/google-sheets`, {
        method: 'POST'
      });
      const result = await response.json();
      if (result.success) {
        setBackupMessage({ type: 'success', text: 'Sauvegarde vers Google Sheets réussie !' });
        loadBackupStatus();
      } else {
        setBackupMessage({ type: 'error', text: result.message || 'Erreur lors de la sauvegarde' });
      }
    } catch (error) {
      setBackupMessage({ type: 'error', text: 'Erreur de connexion au serveur' });
    } finally {
      setIsBackingUp(false);
      setTimeout(() => setBackupMessage(null), 5000);
    }
  };

  // Calculate statistics whenever data changes
  useEffect(() => {
    setStats({
      realizations: realizations.length,
      news: newsArticles.length,
      actualites: actualites.length,
      contacts: contactSubmissions.length
    });
  }, [realizations, newsArticles, actualites, contactSubmissions]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');

    // Check if account is locked
    if (isAccountLocked()) {
      const remainingTime = getRemainingLockoutTime();
      setLoginError(`Compte verrouillé. Réessayez dans ${remainingTime} minute${remainingTime > 1 ? 's' : ''}.`);
      return;
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      setLoginError('Veuillez entrer une adresse email valide');
      return;
    }

    if (!password || !password.trim()) {
      setLoginError('Veuillez entrer votre mot de passe');
      return;
    }

    const result = authenticateAdmin(email, password);

    if (result.success) {
      setIsAuthenticated(true);
      setEmail('');
      setPassword('');
      loadData();
    } else {
      setLoginError(result.message);
    }
  };

  const handleLogout = () => {
    logout();
    setIsAuthenticated(false);
    setEmail('');
    setPassword('');
  };

  // Filter realizations
  const filteredRealizations = realizations.filter(r =>
    searchRealizations === '' ||
    r.title.toLowerCase().includes(searchRealizations.toLowerCase()) ||
    r.location.toLowerCase().includes(searchRealizations.toLowerCase())
  );

  // Filter actualites
  const filteredActualites = actualites.filter(a =>
    searchActualites === '' ||
    a.title.toLowerCase().includes(searchActualites.toLowerCase()) ||
    a.location.toLowerCase().includes(searchActualites.toLowerCase()) ||
    a.description.toLowerCase().includes(searchActualites.toLowerCase())
  );

  const loadNewsArticles = async () => {
    try {
      console.log('Loading news from MongoDB...');
      const response = await fetch(`${API_BASE}/news`);
      const result = await response.json();

      if (result.success && result.news) {
        const news = result.news.map((item: any) => ({
          id: item.id,
          title: item.title,
          description: item.description,
          category: item.category || 'ravalement',
          date: item.date,
          imageUrl: item.imageUrl || item.image,
          source: 'Admin'
        }));

        setNewsArticles(news);
        localStorage.setItem('hbat-articles', JSON.stringify(news));
      }
    } catch (e) {
      console.error('Error loading news:', e);
      const stored = getAllStoredArticles();
      if (stored.length > 0) {
        setNewsArticles(stored.filter(article => article.source === 'Admin'));
      }
    }
  };

  const handleNewsImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Veuillez sélectionner un fichier image (JPG, PNG, etc.)');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert('L\'image est trop grande. Taille maximale: 5MB');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      setNewsForm({ ...newsForm, imageUrl: base64String });
    };
    reader.onerror = () => {
      alert('Erreur lors de la lecture de l\'image');
    };
    reader.readAsDataURL(file);
  };

  const handleSaveNews = async (e: React.FormEvent) => {
    e.preventDefault();

    console.log('📝 Tentative de sauvegarde d\'article News:', newsForm);

    // Validation
    if (!newsForm.title || !newsForm.title.trim()) {
      alert('❌ Veuillez entrer un titre pour l\'article');
      document.getElementById('news-title')?.focus();
      return;
    }

    if (!newsForm.description || !newsForm.description.trim()) {
      alert('❌ Veuillez entrer une description pour l\'article');
      document.getElementById('news-description')?.focus();
      return;
    }

    if (!newsForm.category) {
      alert('❌ Veuillez sélectionner une catégorie');
      return;
    }

    try {
      const article = {
        id: editingNews?.id || `news-${Date.now()}`,
        title: newsForm.title.trim(),
        description: newsForm.description.trim(),
        category: newsForm.category,
        date: editingNews?.date || new Date().toISOString().split('T')[0],
        imageUrl: newsForm.imageUrl || 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=800',
        source: 'Admin'
      };

      console.log('💾 Sauvegarde de l\'article:', article);

      // Save locally first (Optimistic UI)
      const savedArticle = saveArticle(article);
      console.log('✅ Article sauvegardé localement:', savedArticle);

      loadNewsArticles(); // Refresh list from local

      const isEdit = !!editingNews;
      const endpoint = isEdit ? `${API_BASE}/news/${article.id}` : `${API_BASE}/news`;
      const method = isEdit ? 'PUT' : 'POST';

      const response = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: article.title,
          description: article.description,
          category: article.category,
          imageUrl: article.imageUrl,
          date: article.date
        })
      });

      const data = await response.json();

      if (data.success) {
        console.log('Article saved to MongoDB');
        loadNewsArticles();
      } else {
        console.error('Error saving to server:', data.message);
        alert('Erreur serveur: ' + data.message);
      }

      window.dispatchEvent(new CustomEvent('articleUpdated'));

      alert(`✅ Article "${article.title}" enregistré !`);

      // Reset form
      setNewsForm({
        title: '',
        description: '',
        category: 'ravalement',
        imageUrl: ''
      });
      setEditingNews(null);
      const fileInput = document.getElementById('news-image-file') as HTMLInputElement;
      if (fileInput) fileInput.value = '';

    } catch (error) {
      console.error('❌ Erreur lors de la sauvegarde:', error);
      alert('❌ Erreur lors de la sauvegarde de l\'article.');
    }
  };

  const handleEditNews = (article: StoredArticle) => {
    setEditingNews(article);
    setNewsForm({
      title: article.title,
      description: article.description,
      category: article.category as 'ravalement' | 'peinture' | 'isolation' | 'echafaudage',
      imageUrl: article.imageUrl
    });
  };

  const handleDeleteNews = (id: string) => {
    const article = newsArticles.find(a => a.id === id);
    const articleTitle = article?.title || 'cet article';

    if (confirm(`Êtes-vous sûr de vouloir supprimer "${articleTitle}" ?\n\nCette action est irréversible.`)) {
      const articles = getAllStoredArticles().filter(a => a.id !== id);
      localStorage.setItem('hbat-articles', JSON.stringify(articles));
      loadNewsArticles();
      alert('✅ Article supprimé avec succès !');
    }
  };

  const loadRealizations = async () => {
    try {
      const response = await fetch(`${API_BASE}/realizations`);
      const result = await response.json();

      if (result.success && result.realizations) {
        const realizations = result.realizations.map((item: any) => ({
          id: item.id,
          title: item.title,
          location: item.location,
          image: item.imageUrl,
          date: item.date
        }));

        setRealizations(realizations);
        localStorage.setItem('hbat-realizations', JSON.stringify(realizations));
      }
    } catch (e) {
      console.error('Error loading realizations:', e);
      const stored = localStorage.getItem('hbat-realizations');
      if (stored) {
        try {
          setRealizations(JSON.parse(stored));
        } catch {
          setRealizations([]);
        }
      }
    }
  };

  const handleRealizationImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Veuillez sélectionner un fichier image (JPG, PNG, etc.)');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert('L\'image est trop grande. Taille maximale: 5MB');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      setRealizationForm({ ...realizationForm, image: base64String });
    };
    reader.onerror = () => {
      alert('Erreur lors de la lecture de l\'image');
    };
    reader.readAsDataURL(file);
  };

  const handleSaveRealization = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!realizationForm.image) {
      alert('Veuillez uploader une image');
      return;
    }

    const realization: Realization = {
      id: editingRealization?.id || `realization-${Date.now()}`,
      title: realizationForm.title,
      location: realizationForm.location,
      image: realizationForm.image,
      date: editingRealization?.date || new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })
    };

    let updatedRealizations: Realization[];
    if (editingRealization) {
      updatedRealizations = realizations.map(r => r.id === realization.id ? realization : r);
    } else {
      updatedRealizations = [realization, ...realizations];
    }

    setRealizations(updatedRealizations);
    localStorage.setItem('hbat-realizations', JSON.stringify(updatedRealizations));

    const isEdit = !!editingRealization;
    const endpoint = isEdit ? `${API_BASE}/realizations/${realization.id}` : `${API_BASE}/realizations`;
    const method = isEdit ? 'PUT' : 'POST';

    try {
      const response = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: realization.title,
          location: realization.location,
          imageUrl: realization.image,
          description: ''
        })
      });

      const result = await response.json();

      if (result.success) {
        console.log('Realization saved to MongoDB');
        loadRealizations();
      } else {
        console.error('Server error:', result.message);
        alert('Erreur serveur: ' + result.message);
      }
    } catch (error) {
      console.error('Network error:', error);
      alert('Erreur réseau avec le serveur.');
    }

    // Reset form
    setRealizationForm({ title: '', location: '', image: '' });
    setEditingRealization(null);
    const fileInput = document.getElementById('realization-image-file') as HTMLInputElement;
    if (fileInput) fileInput.value = '';
    alert('Réalisation enregistrée !');
  };

  const handleEditRealization = (realization: Realization) => {
    setEditingRealization(realization);
    setRealizationForm({
      title: realization.title,
      location: realization.location,
      image: realization.image
    });
  };

  const handleDeleteRealization = (id: string) => {
    const realization = realizations.find(r => r.id === id);
    const realizationTitle = realization?.title || 'cette réalisation';

    if (confirm(`Êtes-vous sûr de vouloir supprimer "${realizationTitle}" ?\n\nCette action est irréversible.`)) {
      const updated = realizations.filter(r => r.id !== id);
      setRealizations(updated);
      localStorage.setItem('hbat-realizations', JSON.stringify(updated));
      alert('✅ Réalisation supprimée avec succès !');
    }
  };

  const loadActualites = async () => {
    try {
      const response = await fetch(`${API_BASE}/actualites`);
      const result = await response.json();

      if (result.success && result.actualites) {
        const actualites = result.actualites.map((item: any) => ({
          id: item.id,
          title: item.title,
          description: item.description,
          location: item.location || '',
          image: item.imageUrl,
          date: item.date
        }));

        setActualites(actualites);
        localStorage.setItem('hbat-actualites', JSON.stringify(actualites));
      }
    } catch (e) {
      console.error('Error loading actualites:', e);
      const stored = localStorage.getItem('hbat-actualites');
      if (stored) {
        try {
          setActualites(JSON.parse(stored));
        } catch {
          setActualites([]);
        }
      }
    }
  };

  const handleActualiteImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Veuillez sélectionner un fichier image (JPG, PNG, etc.)');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert('L\'image est trop grande. Taille maximale: 5MB');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      setActualiteForm({ ...actualiteForm, image: base64String });
    };
    reader.onerror = () => {
      alert('Erreur lors de la lecture de l\'image');
    };
    reader.readAsDataURL(file);
  };

  const handleSaveActualite = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!actualiteForm.image) {
      alert('Veuillez uploader une image');
      return;
    }

    const actualite: Actualite = {
      id: editingActualite?.id || `actualite-${Date.now()}`,
      title: actualiteForm.title,
      description: actualiteForm.description,
      location: actualiteForm.location,
      image: actualiteForm.image,
      date: editingActualite?.date || new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })
    };

    let updatedActualites: Actualite[];
    if (editingActualite) {
      updatedActualites = actualites.map(a => a.id === actualite.id ? actualite : a);
    } else {
      updatedActualites = [actualite, ...actualites];
    }

    setActualites(updatedActualites);
    localStorage.setItem('hbat-actualites', JSON.stringify(updatedActualites));

    const isEdit = !!editingActualite;
    const endpoint = isEdit ? `${API_BASE}/actualites/${actualite.id}` : `${API_BASE}/actualites`;
    const method = isEdit ? 'PUT' : 'POST';

    try {
      const response = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: actualite.title,
          description: actualite.description,
          imageUrl: actualite.image,
          category: 'general'
        })
      });

      const result = await response.json();

      if (result.success) {
        console.log('Actualite saved to MongoDB');
        loadActualites();
      } else {
        console.error('Server error:', result.message);
        alert('Erreur serveur: ' + result.message);
      }
    } catch (error) {
      console.error('Network error:', error);
      alert('Erreur réseau avec le serveur.');
    }

    // Reset form
    setActualiteForm({
      title: '',
      description: '',
      location: '',
      image: ''
    });
    setEditingActualite(null);
    // Reset file input
    const fileInput = document.getElementById('actualite-image-file') as HTMLInputElement;
    if (fileInput) fileInput.value = '';
    alert('Actualité enregistrée !');
  };

  const handleEditActualite = (actualite: Actualite) => {
    setEditingActualite(actualite);
    setActualiteForm({
      title: actualite.title,
      description: actualite.description,
      location: actualite.location,
      image: actualite.image
    });
  };

  const handleDeleteActualite = (id: string) => {
    if (confirm('Êtes-vous sûr de vouloir supprimer cette actualité ? Cette action est irréversible.')) {
      const updated = actualites.filter(a => a.id !== id);
      setActualites(updated);
      localStorage.setItem('hbat-actualites', JSON.stringify(updated));
      alert('Actualité supprimée avec succès !');
    }
  };

  const loadContactSubmissions = async () => {
    setLoadingContacts(true);
    try {
      console.log('Loading contact submissions from MongoDB...');

      const response = await fetch(`${API_BASE}/contacts`);
      const result = await response.json();

      if (result.success) {
        let contacts = result.contacts || [];
        console.log(`Found ${contacts.length} contacts`);

        // Sort by date (newest first)
        contacts.sort((a, b) => {
          const dateA = new Date(a.date || 0).getTime();
          const dateB = new Date(b.date || 0).getTime();
          return dateB - dateA;
        });
        setContactSubmissions(contacts);
        console.log(`Successfully loaded ${contacts.length} contact submissions`);
      } else {
        console.warn('No contacts found or error:', result.message);
        setContactSubmissions([]);
      }
    } catch (error: any) {
      console.error('Error fetching contact submissions:', error);
      setContactSubmissions([]);
    } finally {
      setLoadingContacts(false);
    }
  };

  // Export contacts to CSV
  const exportContactsToCSV = () => {
    if (contactSubmissions.length === 0) {
      alert('Aucun contact à exporter');
      return;
    }

    const headers = ['Date', 'Nom', 'Email', 'Téléphone', 'Type', 'Sujet', 'Message'];
    const csvData = contactSubmissions.map(sub => [
      formatDate(sub.date),
      `"${sub.name}"`,
      sub.email,
      sub.phone,
      sub.clientType,
      `"${sub.subject}"`,
      `"${sub.message.replace(/"/g, '""')}"`
    ]);

    const csvContent = [
      headers.join(','),
      ...csvData.map(row => row.join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `contacts-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    alert(`✅ ${contactSubmissions.length} contacts exportés vers CSV`);
  };

  // Export all data to JSON
  const handleExportData = () => {
    const data = {
      realizations,
      newsArticles,
      actualites,
      contactSubmissions,
      exportDate: new Date().toISOString()
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `hbat-backup-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    alert('✅ Données exportées avec succès!');
  };

  // Import data from JSON
  const handleImportData = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target?.result as string);

        if (confirm('Voulez-vous importer toutes les données ? Cette action écrasera les données existantes.')) {
          if (data.realizations) {
            localStorage.setItem('hbat-realizations', JSON.stringify(data.realizations));
            setRealizations(data.realizations);
          }

          if (data.newsArticles) {
            localStorage.setItem('hbat-articles', JSON.stringify(data.newsArticles));
            setNewsArticles(data.newsArticles);
          }

          if (data.actualites) {
            localStorage.setItem('hbat-actualites', JSON.stringify(data.actualites));
            setActualites(data.actualites);
          }

          alert('✅ Données importées avec succès!');
          loadData();
        }
      } catch (error) {
        alert('❌ Erreur lors de l\'import des données. Fichier invalide.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  // Filter and search submissions
  const filteredSubmissions = contactSubmissions.filter(submission => {
    const matchesSearch = searchQuery === '' ||
      submission.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      submission.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      submission.phone.includes(searchQuery) ||
      submission.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
      submission.message.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesFilter = filterType === 'all' || submission.clientType === filterType;

    return matchesSearch && matchesFilter;
  });

  // Format date
  const formatDate = (dateStr: string) => {
    if (!dateStr) return 'N/A';
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString('fr-FR', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return dateStr;
    }
  };

  // Login Screen
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center px-4 py-8">
        <Card className="w-full max-w-md p-6 sm:p-8 shadow-xl">
          <div className="text-center mb-6">
            <div className="mb-4">
              <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-3">
                <span className="text-2xl">🔐</span>
              </div>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">Admin Dashboard</h1>
            <p className="text-sm sm:text-base text-gray-600">Accès réservé aux administrateurs</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <Label htmlFor="email">Adresse Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 h-12 text-base"
                autoFocus
                disabled={isAccountLocked()}
              />

              <Label htmlFor="password" className="mt-4">Mot de Passe</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Votre mot de passe"
                className="mt-1 h-12 text-base"
                disabled={isAccountLocked()}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !isAccountLocked()) {
                    handleLogin(e as any);
                  }
                }}
              />
              <p className="text-xs text-gray-500 mt-2">
                🔐 Accès réservé aux administrateurs autorisés
              </p>
              {!isAccountLocked() && getFailedAttemptCount() > 0 && (
                <p className="text-xs text-orange-600 mt-1">
                  ⚠️ {getFailedAttemptCount()} tentative{getFailedAttemptCount() > 1 ? 's' : ''} échouée{getFailedAttemptCount() > 1 ? 's' : ''}
                </p>
              )}
            </div>

            {loginError && (
              <div className={`p-3 border rounded-lg ${isAccountLocked()
                ? 'bg-red-50 border-red-200'
                : 'bg-yellow-50 border-yellow-200'
                }`}>
                <p className={`text-sm font-semibold ${isAccountLocked() ? 'text-red-600' : 'text-yellow-700'
                  }`}>
                  {loginError}
                </p>
                {!isAccountLocked() && (
                  <p className="text-xs text-yellow-600 mt-1">
                    Vérifiez que vous utilisez l'email et le mot de passe corrects pour accéder au dashboard admin.
                  </p>
                )}
              </div>
            )}

            <Button type="submit" className="w-full h-12 text-base font-semibold" size="lg">
              Se connecter
            </Button>
          </form>

          <div className="mt-6 text-center">
            <Button variant="link" onClick={() => onNavigate('home')}>
              Retour au site
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  // Dashboard Screen
  return (
    <div className="min-h-screen bg-gray-50 py-4 sm:py-8">
      <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-8">
        {/* Header */}
        <div className="mb-4 sm:mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="flex-1">
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 mb-1 sm:mb-2">Tableau de Bord Admin</h1>
            <p className="text-sm sm:text-base text-gray-600">Gérez vos actualités, news et consultez les soumissions de contact</p>
          </div>
          <Button variant="outline" onClick={handleLogout} className="w-full sm:w-auto h-11">
            <LogOut className="w-4 h-4 mr-2" />
            <span className="hidden sm:inline">Déconnexion</span>
            <span className="sm:hidden">Déco</span>
          </Button>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
          <Card className="p-3 sm:p-4 bg-gradient-to-br from-blue-50 to-blue-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm font-medium text-blue-700">Réalisations</p>
                <p className="text-2xl sm:text-3xl font-bold text-blue-900">{stats.realizations}</p>
              </div>
              <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center">
                <CheckCircle className="w-5 h-5 text-white" />
              </div>
            </div>
          </Card>

          <Card className="p-3 sm:p-4 bg-gradient-to-br from-green-50 to-green-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm font-medium text-green-700">Articles News</p>
                <p className="text-2xl sm:text-3xl font-bold text-green-900">{stats.news}</p>
              </div>
              <div className="w-10 h-10 bg-green-600 rounded-full flex items-center justify-center">
                <FileText className="w-5 h-5 text-white" />
              </div>
            </div>
          </Card>

          <Card className="p-3 sm:p-4 bg-gradient-to-br from-purple-50 to-purple-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm font-medium text-purple-700">Actualités</p>
                <p className="text-2xl sm:text-3xl font-bold text-purple-900">{stats.actualites}</p>
              </div>
              <div className="w-10 h-10 bg-purple-600 rounded-full flex items-center justify-center">
                <BarChart className="w-5 h-5 text-white" />
              </div>
            </div>
          </Card>

          <Card className="p-3 sm:p-4 bg-gradient-to-br from-orange-50 to-orange-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm font-medium text-orange-700">Contacts</p>
                <p className="text-2xl sm:text-3xl font-bold text-orange-900">{stats.contacts}</p>
              </div>
              <div className="w-10 h-10 bg-orange-600 rounded-full flex items-center justify-center">
                <Mail className="w-5 h-5 text-white" />
              </div>
            </div>
          </Card>
        </div>

        {/* Google Sheets Backup Section */}
        <Card className="p-4 sm:p-6 mb-6 bg-gradient-to-r from-emerald-50 to-teal-50 border-emerald-200">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-12 h-12 bg-emerald-600 rounded-lg flex items-center justify-center flex-shrink-0">
                <FileSpreadsheet className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-emerald-900">Sauvegarde Google Sheets</h3>
                <p className="text-sm text-emerald-700">
                  {backupStatus?.scheduledBackupEnabled 
                    ? 'Sauvegarde automatique activée (quotidienne)'
                    : 'Sauvegarde manuelle uniquement'}
                </p>
                {backupStatus?.lastBackup && (
                  <p className="text-xs text-emerald-600 mt-1">
                    Dernière sauvegarde: {new Date(backupStatus.lastBackup).toLocaleString('fr-FR')}
                  </p>
                )}
              </div>
            </div>
            <div className="flex flex-col items-end gap-2 w-full sm:w-auto">
              <Button
                onClick={handleManualBackup}
                disabled={isBackingUp}
                className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 text-white"
              >
                {isBackingUp ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Sauvegarde...
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4 mr-2" />
                    Sauvegarder maintenant
                  </>
                )}
              </Button>
              {backupMessage && (
                <div className={`flex items-center gap-2 text-sm ${
                  backupMessage.type === 'success' ? 'text-emerald-700' : 'text-red-600'
                }`}>
                  {backupMessage.type === 'success' ? (
                    <CheckCircle className="w-4 h-4" />
                  ) : (
                    <AlertCircle className="w-4 h-4" />
                  )}
                  {backupMessage.text}
                </div>
              )}
            </div>
          </div>
        </Card>

        {/* Tabs */}
        <Tabs defaultValue="realizations" className="space-y-4 sm:space-y-6">
          <div className="overflow-x-auto -mx-3 sm:mx-0 px-3 sm:px-0">
            <TabsList className="w-full sm:w-auto inline-flex min-w-full sm:min-w-0">
              <TabsTrigger value="realizations" className="flex-1 sm:flex-none text-xs sm:text-sm px-3 sm:px-4 py-2.5">
                Réalisations
              </TabsTrigger>
              <TabsTrigger value="news" className="flex-1 sm:flex-none text-xs sm:text-sm px-3 sm:px-4 py-2.5">
                News
              </TabsTrigger>
              <TabsTrigger value="actualites" className="flex-1 sm:flex-none text-xs sm:text-sm px-3 sm:px-4 py-2.5">
                Actualités
              </TabsTrigger>
              <TabsTrigger value="contacts" className="flex-1 sm:flex-none text-xs sm:text-sm px-3 sm:px-4 py-2.5">
                Contacts
              </TabsTrigger>
              <TabsTrigger value="settings" className="flex-1 sm:flex-none text-xs sm:text-sm px-3 sm:px-4 py-2.5">
                <Settings className="w-3.5 h-3.5 sm:w-4 sm:h-4 mr-1 sm:mr-2 inline" />
                <span className="hidden sm:inline">Paramètres</span>
                <span className="sm:hidden">⚙️</span>
              </TabsTrigger>
            </TabsList>
          </div>

          {/* Realizations Tab */}
          <TabsContent value="realizations" className="space-y-4 sm:space-y-6">
            <Card className="p-4 sm:p-6">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-0 mb-4 sm:mb-6">
                <div className="flex-1">
                  <h2 className="text-xl sm:text-2xl font-bold">Gérer les Réalisations</h2>
                  <p className="text-sm text-gray-600 mt-1">{stats.realizations} réalisation{stats.realizations > 1 ? 's' : ''}</p>
                </div>
                <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
                  {/* Search input */}
                  <div className="relative w-full sm:w-64">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <Input
                      placeholder="Rechercher réalisations..."
                      value={searchRealizations}
                      onChange={(e) => setSearchRealizations(e.target.value)}
                      className="pl-9 h-11 text-sm"
                    />
                  </div>
                  <Button onClick={() => {
                    setEditingRealization(null);
                    setRealizationForm({ title: '', location: '', image: '' });
                    const fileInput = document.getElementById('realization-image-file') as HTMLInputElement;
                    if (fileInput) fileInput.value = '';
                  }} className="w-full sm:w-auto h-11 text-sm sm:text-base">
                    <Plus className="w-4 h-4 mr-2" />
                    Nouvelle Réalisation
                  </Button>
                </div>
              </div>

              {/* Realization Form */}
              <form onSubmit={handleSaveRealization} className="space-y-4 mb-6 sm:mb-8 p-4 sm:p-6 bg-gray-50 rounded-lg">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="realization-title">Titre du Service *</Label>
                    <Input
                      id="realization-title"
                      value={realizationForm.title}
                      onChange={(e) => setRealizationForm({ ...realizationForm, title: e.target.value })}
                      placeholder="Ex: Ravalement de façade"
                      required
                      className="h-11 text-base"
                    />
                  </div>
                  <div>
                    <Label htmlFor="realization-location">Localisation *</Label>
                    <Input
                      id="realization-location"
                      value={realizationForm.location}
                      onChange={(e) => setRealizationForm({ ...realizationForm, location: e.target.value })}
                      placeholder="Ex: Paris 15ème"
                      required
                      className="h-11 text-base"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="realization-image">Image *</Label>
                  <div className="space-y-3">
                    <div>
                      <Label htmlFor="realization-image-file" className="text-sm font-normal text-gray-600 mb-1 block">
                        📁 Uploader une image depuis votre ordinateur
                      </Label>
                      <Input
                        id="realization-image-file"
                        type="file"
                        accept="image/*"
                        onChange={handleRealizationImageUpload}
                        className="cursor-pointer h-11 text-sm"
                        required={!realizationForm.image}
                      />
                      <p className="text-xs text-gray-500 mt-1">Formats acceptés: JPG, PNG, GIF (max 5MB)</p>
                    </div>

                    <div className="relative">
                      <div className="absolute inset-0 flex items-center">
                        <span className="w-full border-t" />
                      </div>
                      <div className="relative flex justify-center text-xs uppercase">
                        <span className="bg-gray-50 px-2 text-gray-500">Ou</span>
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="realization-image-url" className="text-sm font-normal text-gray-600 mb-1 block">
                        🔗 Entrer une URL d'image
                      </Label>
                      <Input
                        id="realization-image-url"
                        value={realizationForm.image && !realizationForm.image.startsWith('data:') ? realizationForm.image : ''}
                        onChange={(e) => setRealizationForm({ ...realizationForm, image: e.target.value })}
                        placeholder="https://exemple.com/image.jpg"
                      />
                    </div>

                    {realizationForm.image && (
                      <div className="mt-3 p-2 border rounded-lg bg-gray-50">
                        <Label className="text-sm font-normal text-gray-600 mb-2 block">Aperçu de l'image :</Label>
                        <img
                          src={realizationForm.image}
                          alt="Aperçu"
                          className="w-full h-40 object-cover rounded border"
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="mt-2 w-full"
                          onClick={() => {
                            setRealizationForm({ ...realizationForm, image: '' });
                            const fileInput = document.getElementById('realization-image-file') as HTMLInputElement;
                            if (fileInput) fileInput.value = '';
                          }}
                        >
                          <X className="w-4 h-4 mr-2" />
                          Supprimer l'image
                        </Button>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-2">
                  <Button type="submit" className="w-full sm:w-auto h-11 text-base">
                    <Save className="w-4 h-4 mr-2" />
                    {editingRealization ? 'Mettre à jour' : 'Enregistrer'}
                  </Button>
                  {editingRealization && (
                    <Button type="button" variant="outline" onClick={() => {
                      setEditingRealization(null);
                      setRealizationForm({ title: '', location: '', image: '' });
                      const fileInput = document.getElementById('realization-image-file') as HTMLInputElement;
                      if (fileInput) fileInput.value = '';
                    }} className="w-full sm:w-auto h-11">
                      <X className="w-4 h-4 mr-2" />
                      Annuler
                    </Button>
                  )}
                </div>
              </form>

              {/* Realizations List */}
              <div className="space-y-4">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg sm:text-xl font-semibold">
                    Réalisations existantes ({filteredRealizations.length}{filteredRealizations.length !== realizations.length ? `/${realizations.length}` : ''})
                  </h3>
                  {searchRealizations && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setSearchRealizations('')}
                      className="h-9"
                    >
                      Effacer la recherche
                    </Button>
                  )}
                </div>
                {filteredRealizations.length === 0 ? (
                  <div className="text-center py-8">
                    {searchRealizations ? (
                      <>
                        <p className="text-gray-500">Aucune réalisation ne correspond à votre recherche</p>
                        <Button
                          variant="outline"
                          size="sm"
                          className="mt-3"
                          onClick={() => setSearchRealizations('')}
                        >
                          Afficher toutes les réalisations
                        </Button>
                      </>
                    ) : (
                      <p className="text-gray-500 text-center py-8 text-sm sm:text-base">Aucune réalisation pour le moment</p>
                    )}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {filteredRealizations.map((realization) => (
                      <Card key={realization.id} className="p-4 hover:shadow-lg transition-shadow">
                        <img
                          src={realization.image}
                          alt={realization.title}
                          className="w-full h-40 sm:h-48 object-cover rounded mb-3"
                        />
                        <h4 className="font-semibold mb-1 text-base sm:text-lg">{realization.title}</h4>
                        <p className="text-sm text-gray-600 mb-2">📍 {realization.location}</p>
                        <p className="text-xs text-gray-400 mb-3">{realization.date}</p>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleEditRealization(realization)}
                            className="flex-1 h-10 text-sm"
                          >
                            <Edit className="w-4 h-4 mr-1" />
                            Modifier
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleDeleteRealization(realization.id)}
                            className="h-10 px-3 text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200"
                            title="Supprimer cette réalisation"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </Card>
                    ))}
                  </div>
                )}
              </div>
            </Card>
          </TabsContent>

          {/* News Tab */}
          <TabsContent value="news" className="space-y-4 sm:space-y-6">
            <Card className="p-4 sm:p-6">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-0 mb-4 sm:mb-6">
                <div className="flex-1">
                  <h2 className="text-xl sm:text-2xl font-bold">Gérer les Articles News</h2>
                  <p className="text-sm text-gray-600 mt-1">{stats.news} article{stats.news > 1 ? 's' : ''}</p>
                </div>
                <div className="flex gap-2 w-full sm:w-auto">
                  {newsArticles.length > 0 && (
                    <Button
                      onClick={() => {
                        if (confirm(`Êtes-vous sûr de vouloir supprimer TOUS les ${newsArticles.length} articles News ? Cette action est irréversible.`)) {
                          // Delete all articles from localStorage
                          localStorage.setItem('hbat-articles', JSON.stringify([]));
                          loadNewsArticles();
                          alert('Tous les articles News ont été supprimés.');
                        }
                      }}
                      variant="outline"
                      className="h-11 text-sm text-red-600 hover:text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="w-4 h-4 mr-2" />
                      Tout supprimer
                    </Button>
                  )}
                  <Button onClick={() => {
                    setEditingNews(null);
                    setNewsForm({ title: '', description: '', category: 'ravalement', imageUrl: '' });
                    const fileInput = document.getElementById('news-image-file') as HTMLInputElement;
                    if (fileInput) fileInput.value = '';
                  }} className="w-full sm:w-auto h-11 text-sm sm:text-base">
                    <Plus className="w-4 h-4 mr-2" />
                    Nouvel Article
                  </Button>
                </div>
              </div>

              {/* News Form */}
              <form onSubmit={handleSaveNews} className="space-y-4 mb-6 sm:mb-8 p-4 sm:p-6 bg-gray-50 rounded-lg">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="news-title">Titre *</Label>
                    <Input
                      id="news-title"
                      value={newsForm.title}
                      onChange={(e) => setNewsForm({ ...newsForm, title: e.target.value })}
                      placeholder="Titre de l'article"
                      required
                      className="h-11 text-base"
                    />
                  </div>
                  <div>
                    <Label htmlFor="news-category">Catégorie *</Label>
                    <Select
                      value={newsForm.category}
                      onValueChange={(value: 'ravalement' | 'peinture' | 'isolation' | 'echafaudage') =>
                        setNewsForm({ ...newsForm, category: value })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ravalement">Ravalement</SelectItem>
                        <SelectItem value="peinture">Peinture</SelectItem>
                        <SelectItem value="isolation">Isolation</SelectItem>
                        <SelectItem value="echafaudage">Échafaudage</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <Label htmlFor="news-description">Description *</Label>
                  <Textarea
                    id="news-description"
                    value={newsForm.description}
                    onChange={(e) => setNewsForm({ ...newsForm, description: e.target.value })}
                    placeholder="Description de l'article"
                    rows={4}
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="news-image">Image</Label>
                  <div className="space-y-3">
                    <div>
                      <Label htmlFor="news-image-file" className="text-sm font-normal text-gray-600 mb-1 block">
                        📁 Uploader une image depuis votre ordinateur
                      </Label>
                      <Input
                        id="news-image-file"
                        type="file"
                        accept="image/*"
                        onChange={handleNewsImageUpload}
                        className="cursor-pointer h-11 text-sm"
                      />
                      <p className="text-xs text-gray-500 mt-1">Formats acceptés: JPG, PNG, GIF (max 5MB)</p>
                    </div>

                    <div className="relative">
                      <div className="absolute inset-0 flex items-center">
                        <span className="w-full border-t" />
                      </div>
                      <div className="relative flex justify-center text-xs uppercase">
                        <span className="bg-gray-50 px-2 text-gray-500">Ou</span>
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="news-image-url" className="text-sm font-normal text-gray-600 mb-1 block">
                        🔗 Entrer une URL d'image
                      </Label>
                      <Input
                        id="news-image-url"
                        value={newsForm.imageUrl && !newsForm.imageUrl.startsWith('data:') ? newsForm.imageUrl : ''}
                        onChange={(e) => setNewsForm({ ...newsForm, imageUrl: e.target.value })}
                        placeholder="https://exemple.com/image.jpg"
                      />
                    </div>

                    {newsForm.imageUrl && (
                      <div className="mt-3 p-2 border rounded-lg bg-gray-50">
                        <Label className="text-sm font-normal text-gray-600 mb-2 block">Aperçu de l'image :</Label>
                        <img
                          src={newsForm.imageUrl}
                          alt="Aperçu"
                          className="w-full h-40 object-cover rounded border"
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="mt-2 w-full"
                          onClick={() => {
                            setNewsForm({ ...newsForm, imageUrl: '' });
                            const fileInput = document.getElementById('news-image-file') as HTMLInputElement;
                            if (fileInput) fileInput.value = '';
                          }}
                        >
                          <X className="w-4 h-4 mr-2" />
                          Supprimer l'image
                        </Button>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-2">
                  <Button type="submit" className="w-full sm:w-auto h-11 text-base">
                    <Save className="w-4 h-4 mr-2" />
                    {editingNews ? 'Mettre à jour' : 'Enregistrer'}
                  </Button>
                  {editingNews && (
                    <Button type="button" variant="outline" onClick={() => {
                      setEditingNews(null);
                      setNewsForm({ title: '', description: '', category: 'ravalement', imageUrl: '' });
                      const fileInput = document.getElementById('news-image-file') as HTMLInputElement;
                      if (fileInput) fileInput.value = '';
                    }} className="w-full sm:w-auto h-11">
                      <X className="w-4 h-4 mr-2" />
                      Annuler
                    </Button>
                  )}
                </div>
              </form>

              {/* News List */}
              <div className="space-y-4">
                <h3 className="text-lg sm:text-xl font-semibold mb-4">Articles existants ({newsArticles.length})</h3>
                {newsArticles.length === 0 ? (
                  <p className="text-gray-500 text-center py-8 text-sm sm:text-base">Aucun article pour le moment</p>
                ) : (
                  <div className="space-y-2">
                    {newsArticles.map((article) => (
                      <Card key={article.id} className="p-4 hover:shadow-md transition-shadow">
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-start gap-3">
                          <div className="flex-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-2 mb-2">
                              <h4 className="font-semibold text-base sm:text-lg break-words">{article.title}</h4>
                              <Badge className="text-xs">{article.category}</Badge>
                            </div>
                            <p className="text-sm text-gray-600 line-clamp-2">{article.description}</p>
                            <p className="text-xs text-gray-400 mt-2">{article.date}</p>
                          </div>
                          <div className="flex gap-2 w-full sm:w-auto">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleEditNews(article)}
                              className="flex-1 sm:flex-none h-10"
                            >
                              <Edit className="w-4 h-4 sm:mr-1" />
                              <span className="sm:hidden ml-1">Modifier</span>
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleDeleteNews(article.id)}
                              className="h-10 px-3 text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200"
                              title="Supprimer cet article"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                )}
              </div>
            </Card>
          </TabsContent>

          {/* Actualites Tab */}
          <TabsContent value="actualites" className="space-y-4 sm:space-y-6">
            <Card className="p-4 sm:p-6">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-0 mb-4 sm:mb-6">
                <div className="flex-1">
                  <h2 className="text-xl sm:text-2xl font-bold">Gérer les Actualités</h2>
                  <p className="text-sm text-gray-600 mt-1">{stats.actualites} actualit{stats.actualites > 1 ? 'és' : 'é'}</p>
                </div>
                <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
                  {/* Search input */}
                  <div className="relative w-full sm:w-64">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <Input
                      placeholder="Rechercher actualités..."
                      value={searchActualites}
                      onChange={(e) => setSearchActualites(e.target.value)}
                      className="pl-9 h-11 text-sm"
                    />
                  </div>
                  {actualites.length > 0 && (
                    <Button
                      onClick={() => {
                        if (confirm(`Êtes-vous sûr de vouloir supprimer TOUTES les ${actualites.length} actualités ? Cette action est irréversible.`)) {
                          setActualites([]);
                          localStorage.setItem('hbat-actualites', JSON.stringify([]));
                          alert('Toutes les actualités ont été supprimées.');
                        }
                      }}
                      variant="outline"
                      className="h-11 text-sm text-red-600 hover:text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="w-4 h-4 mr-2" />
                      Tout supprimer
                    </Button>
                  )}
                  <Button onClick={() => {
                    setEditingActualite(null);
                    setActualiteForm({ title: '', description: '', location: '', image: '' });
                    // Reset file input
                    const fileInput = document.getElementById('actualite-image-file') as HTMLInputElement;
                    if (fileInput) fileInput.value = '';
                  }} className="w-full sm:w-auto h-11 text-sm sm:text-base">
                    <Plus className="w-4 h-4 mr-2" />
                    Nouvelle Actualité
                  </Button>
                </div>
              </div>

              {/* Actualite Form */}
              <form onSubmit={handleSaveActualite} className="space-y-4 mb-6 sm:mb-8 p-4 sm:p-6 bg-gray-50 rounded-lg">
                <div>
                  <Label htmlFor="actualite-title">Titre *</Label>
                  <Input
                    id="actualite-title"
                    value={actualiteForm.title}
                    onChange={(e) => setActualiteForm({ ...actualiteForm, title: e.target.value })}
                    placeholder="Ex: Ravalement d'une façade à Paris"
                    required
                    className="h-11 text-base"
                  />
                </div>

                <div>
                  <Label htmlFor="actualite-description">Description du travail *</Label>
                  <Textarea
                    id="actualite-description"
                    value={actualiteForm.description}
                    onChange={(e) => setActualiteForm({ ...actualiteForm, description: e.target.value })}
                    placeholder="Décrivez le travail effectué..."
                    rows={4}
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="actualite-location">Localisation *</Label>
                  <Input
                    id="actualite-location"
                    value={actualiteForm.location}
                    onChange={(e) => setActualiteForm({ ...actualiteForm, location: e.target.value })}
                    placeholder="Ex: Paris 15ème"
                    required
                    className="h-11 text-base"
                  />
                </div>

                <div>
                  <Label htmlFor="actualite-image">Image *</Label>
                  <div className="space-y-3">
                    <div>
                      <Label htmlFor="actualite-image-file" className="text-sm font-normal text-gray-600 mb-1 block">
                        📁 Uploader une image depuis votre ordinateur
                      </Label>
                      <Input
                        id="actualite-image-file"
                        type="file"
                        accept="image/*"
                        onChange={handleActualiteImageUpload}
                        className="cursor-pointer h-11 text-sm"
                        required={!actualiteForm.image}
                      />
                      <p className="text-xs text-gray-500 mt-1">Formats acceptés: JPG, PNG, GIF (max 5MB)</p>
                    </div>

                    <div className="relative">
                      <div className="absolute inset-0 flex items-center">
                        <span className="w-full border-t" />
                      </div>
                      <div className="relative flex justify-center text-xs uppercase">
                        <span className="bg-gray-50 px-2 text-gray-500">Ou</span>
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="actualite-image-url" className="text-sm font-normal text-gray-600 mb-1 block">
                        🔗 Entrer une URL d'image
                      </Label>
                      <Input
                        id="actualite-image-url"
                        value={actualiteForm.image && !actualiteForm.image.startsWith('data:') ? actualiteForm.image : ''}
                        onChange={(e) => setActualiteForm({ ...actualiteForm, image: e.target.value })}
                        placeholder="https://exemple.com/image.jpg"
                      />
                    </div>

                    {actualiteForm.image && (
                      <div className="mt-3 p-2 border rounded-lg bg-gray-50">
                        <Label className="text-sm font-normal text-gray-600 mb-2 block">Aperçu de l'image :</Label>
                        <img
                          src={actualiteForm.image}
                          alt="Aperçu"
                          className="w-full h-40 object-cover rounded border"
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="mt-2 w-full"
                          onClick={() => {
                            setActualiteForm({ ...actualiteForm, image: '' });
                            const fileInput = document.getElementById('actualite-image-file') as HTMLInputElement;
                            if (fileInput) fileInput.value = '';
                          }}
                        >
                          <X className="w-4 h-4 mr-2" />
                          Supprimer l'image
                        </Button>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-2">
                  <Button type="submit" className="w-full sm:w-auto h-11 text-base">
                    <Save className="w-4 h-4 mr-2" />
                    {editingActualite ? 'Mettre à jour' : 'Enregistrer'}
                  </Button>
                  {editingActualite && (
                    <Button type="button" variant="outline" onClick={() => {
                      setEditingActualite(null);
                      setActualiteForm({ title: '', description: '', location: '', image: '' });
                      // Reset file input
                      const fileInput = document.getElementById('actualite-image-file') as HTMLInputElement;
                      if (fileInput) fileInput.value = '';
                    }} className="w-full sm:w-auto h-11">
                      <X className="w-4 h-4 mr-2" />
                      Annuler
                    </Button>
                  )}
                </div>
              </form>

              {/* Actualites List */}
              <div className="space-y-4">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg sm:text-xl font-semibold">
                    Actualités existantes ({filteredActualites.length}{filteredActualites.length !== actualites.length ? `/${actualites.length}` : ''})
                  </h3>
                  {searchActualites && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setSearchActualites('')}
                      className="h-9"
                    >
                      Effacer la recherche
                    </Button>
                  )}
                </div>
                {filteredActualites.length === 0 ? (
                  <div className="text-center py-8">
                    {searchActualites ? (
                      <>
                        <p className="text-gray-500">Aucune actualité ne correspond à votre recherche</p>
                        <Button
                          variant="outline"
                          size="sm"
                          className="mt-3"
                          onClick={() => setSearchActualites('')}
                        >
                          Afficher toutes les actualités
                        </Button>
                      </>
                    ) : (
                      <p className="text-gray-500 text-center py-8 text-sm sm:text-base">Aucune actualité pour le moment</p>
                    )}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {filteredActualites.map((actualite) => (
                      <Card key={actualite.id} className="p-4 hover:shadow-lg transition-shadow">
                        <img
                          src={actualite.image}
                          alt={actualite.title}
                          className="w-full h-40 sm:h-48 object-cover rounded mb-3"
                        />
                        <h4 className="font-semibold mb-1 text-base sm:text-lg">{actualite.title}</h4>
                        <p className="text-sm text-gray-600 mb-2 line-clamp-3">{actualite.description}</p>
                        <p className="text-sm text-gray-500 mb-2">📍 {actualite.location}</p>
                        <p className="text-xs text-gray-400 mb-3">{actualite.date}</p>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleEditActualite(actualite)}
                            className="flex-1 h-10 text-sm"
                          >
                            <Edit className="w-4 h-4 mr-1" />
                            Modifier
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleDeleteActualite(actualite.id)}
                            className="h-10 px-3 text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200"
                            title="Supprimer cette actualité"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </Card>
                    ))}
                  </div>
                )}
              </div>
            </Card>
          </TabsContent>

          {/* Contacts Tab */}
          <TabsContent value="contacts" className="space-y-3 sm:space-y-4">
            <Card className="p-3 sm:p-4">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 sm:gap-3 mb-3">
                <div className="flex-1">
                  <h2 className="text-lg sm:text-xl font-bold">Soumissions de Contact</h2>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {stats.contacts} soumission{stats.contacts > 1 ? 's' : ''} au total
                    {filteredSubmissions.length !== contactSubmissions.length && (
                      <span> • {filteredSubmissions.length} affichée{filteredSubmissions.length > 1 ? 's' : ''}</span>
                    )}
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
                  {contactSubmissions.length > 0 && (
                    <Button
                      onClick={exportContactsToCSV}
                      variant="outline"
                      size="sm"
                      className="h-9 text-xs sm:text-sm"
                    >
                      <FileSpreadsheet className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
                      Exporter CSV
                    </Button>
                  )}
                  <Button onClick={loadContactSubmissions} variant="outline" size="sm" className="h-9 text-xs sm:text-sm">
                    <RefreshCw className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
                    Actualiser
                  </Button>
                </div>
              </div>

              {/* Google Sheets Configuration Info */}
              {contactSubmissions.length === 0 && !loadingContacts && (
                <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                    <div>
                      <h4 className="text-sm font-semibold text-blue-900 mb-1">Configuration Google Sheets requise</h4>
                      <p className="text-xs text-blue-800 mb-2">
                        Si aucune soumission n'apparaît, assurez-vous que:
                      </p>
                      <ol className="text-xs text-blue-800 list-decimal list-inside space-y-1">
                        <li>Votre Google Apps Script est publié en tant qu'application web</li>
                        <li>L'URL du script est correcte dans le code</li>
                        <li>Le script a un endpoint "getContacts"</li>
                        <li>Les autorisations sont configurées pour "Tout le monde"</li>
                      </ol>
                    </div>
                  </div>
                </div>
              )}

              {/* Search and Filter */}
              {contactSubmissions.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 sm:gap-3 mb-3">
                  <div className="relative">
                    <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400 w-3.5 h-3.5" />
                    <Input
                      placeholder="Rechercher..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-8 h-9 text-xs sm:text-sm"
                    />
                  </div>
                  <Select value={filterType} onValueChange={setFilterType}>
                    <SelectTrigger className="h-9 text-xs sm:text-sm">
                      <Filter className="w-3.5 h-3.5 mr-1.5" />
                      <SelectValue placeholder="Filtrer par type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Tous les types</SelectItem>
                      <SelectItem value="particulier">Particulier</SelectItem>
                      <SelectItem value="syndic">Syndic</SelectItem>
                      <SelectItem value="professionnel">Professionnel</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}

              {loadingContacts ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="w-6 h-6 animate-spin text-blue-900" />
                </div>
              ) : filteredSubmissions.length === 0 ? (
                <div className="text-center py-8">
                  {contactSubmissions.length === 0 ? (
                    <>
                      <p className="text-sm text-gray-500 font-semibold mb-2">Aucune soumission trouvée</p>
                      <p className="text-xs text-gray-400 mb-3">
                        Les soumissions du formulaire de contact apparaîtront ici
                      </p>
                      <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-lg text-left max-w-2xl mx-auto">
                        <p className="text-xs font-semibold text-blue-900 mb-1.5">💡 Configuration requise :</p>
                        <ol className="text-xs text-blue-800 space-y-0.5 list-decimal list-inside">
                          <li>Votre Google Apps Script doit avoir un endpoint <code className="bg-blue-100 px-1 rounded">getContacts</code></li>
                          <li>Les données doivent être dans une feuille Google Sheets</li>
                          <li>Vérifiez la console du navigateur (F12) pour voir les erreurs détaillées</li>
                        </ol>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        className="mt-3 h-9"
                        onClick={loadContactSubmissions}
                      >
                        <RefreshCw className="w-3 h-3 mr-1.5" />
                        Réessayer
                      </Button>
                    </>
                  ) : (
                    <>
                      <p className="text-sm text-gray-500">Aucune soumission ne correspond à votre recherche</p>
                      <Button
                        variant="outline"
                        size="sm"
                        className="mt-3 h-9"
                        onClick={() => {
                          setSearchQuery('');
                          setFilterType('all');
                        }}
                      >
                        Réinitialiser les filtres
                      </Button>
                    </>
                  )}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-[120px]">Date</TableHead>
                        <TableHead className="w-[150px]">Nom</TableHead>
                        <TableHead className="w-[180px]">Email</TableHead>
                        <TableHead className="w-[130px]">Téléphone</TableHead>
                        <TableHead className="w-[100px]">Type</TableHead>
                        <TableHead className="w-[200px]">Sujet</TableHead>
                        <TableHead className="w-[100px]">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredSubmissions.map((submission, index) => (
                        <TableRow
                          key={index}
                          className="cursor-pointer hover:bg-gray-50"
                          onClick={() => setSelectedSubmission(submission)}
                        >
                          <TableCell className="text-xs text-gray-500">
                            {formatDate(submission.date)}
                          </TableCell>
                          <TableCell>
                            <div className="font-semibold text-sm">{submission.name}</div>
                          </TableCell>
                          <TableCell>
                            <a
                              href={`mailto:${submission.email}`}
                              className="text-sm text-blue-600 hover:underline flex items-center gap-1"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <Mail className="w-3 h-3" />
                              <span className="truncate max-w-[150px]">{submission.email}</span>
                            </a>
                          </TableCell>
                          <TableCell>
                            <a
                              href={`tel:${submission.phone}`}
                              className="text-sm text-blue-600 hover:underline flex items-center gap-1"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <Phone className="w-3 h-3" />
                              {submission.phone}
                            </a>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className="text-xs">
                              {submission.clientType}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="text-sm">
                              <div className="font-medium truncate max-w-[180px]" title={submission.subject}>
                                {submission.subject}
                              </div>
                              <div className="text-xs text-gray-500 truncate max-w-[180px]" title={submission.message}>
                                {submission.message}
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-8 px-2"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedSubmission(submission);
                              }}
                            >
                              <Eye className="w-4 h-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </Card>
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="settings" className="space-y-4 sm:space-y-6">
            <Card className="p-4 sm:p-6">
              <h2 className="text-xl sm:text-2xl font-bold mb-6">Paramètres</h2>

              <div className="space-y-6">
                {/* Backup & Restauration */}
                <div>
                  <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                    <Database className="w-5 h-5" />
                    Backup & Restauration
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Exporter toutes les données</Label>
                      <Button onClick={handleExportData} variant="outline" className="w-full h-11">
                        <Download className="w-4 h-4 mr-2" />
                        Exporter en JSON
                      </Button>
                      <p className="text-xs text-gray-500">
                        Exportez toutes vos données (réalisations, news, actualités, contacts) en un seul fichier JSON.
                      </p>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="import-data">Importer des données</Label>
                      <Input
                        id="import-data"
                        type="file"
                        accept=".json"
                        onChange={handleImportData}
                        className="cursor-pointer h-11"
                      />
                      <p className="text-xs text-gray-500">
                        Importez un fichier JSON précédemment exporté.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Google Sheets Configuration */}
                <div>
                  <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                    <FileSpreadsheet className="w-5 h-5" />
                    Configuration Google Sheets
                  </h3>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="contact-script-url">URL du Script Contacts (Formulaire)</Label>
                      <div className="flex gap-2">
                        <Input
                          id="contact-script-url"
                          value={CONTACTS_SCRIPT_URL}
                          readOnly
                          className="font-mono text-xs sm:text-sm flex-1"
                        />
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            navigator.clipboard.writeText(CONTACTS_SCRIPT_URL);
                            alert('URL Contacts copiée !');
                          }}
                          className="h-10 px-3"
                        >
                          Copier
                        </Button>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="content-script-url">URL du Script Contenu (News, Réa, Actu)</Label>
                      <div className="flex gap-2">
                        <Input
                          id="content-script-url"
                          value={CONTENT_SCRIPT_URL}
                          readOnly
                          className="font-mono text-xs sm:text-sm flex-1"
                        />
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            navigator.clipboard.writeText(CONTENT_SCRIPT_URL);
                            alert('URL Contenu copiée !');
                          }}
                          className="h-10 px-3"
                        >
                          Copier
                        </Button>
                      </div>
                      <p className="text-xs text-green-600 font-medium">
                        ✅ URL configurée et prête à l'emploi
                      </p>
                    </div>
                  </div>
                </div>

                {/* Stats */}
                <div>
                  <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                    <BarChart className="w-5 h-5" />
                    Statistiques de stockage
                  </h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-3 border rounded-lg">
                      <p className="text-sm font-medium text-gray-600">Stockage utilisé</p>
                      <p className="text-2xl font-bold text-gray-900">
                        {Math.round(JSON.stringify(localStorage).length / 1024)} KB
                      </p>
                    </div>
                    <div className="p-3 border rounded-lg">
                      <p className="text-sm font-medium text-gray-600">Clés stockées</p>
                      <p className="text-2xl font-bold text-gray-900">{localStorage.length}</p>
                    </div>
                  </div>
                </div>

                {/* Reset */}
                <div>
                  <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                    <AlertCircle className="w-5 h-5 text-red-600" />
                    Zone de danger
                  </h3>
                  <div className="space-y-3">
                    <Button
                      variant="destructive"
                      onClick={() => {
                        if (confirm('⚠️ Êtes-vous ABSOLUMENT sûr ? Cette action supprimera TOUTES les données et est IRREVERSIBLE.\n\nTapez "CONFIRM" pour continuer.') === true) {
                          const confirmDelete = prompt('Tapez "CONFIRM" pour supprimer toutes les données:');
                          if (confirmDelete === 'CONFIRM') {
                            localStorage.clear();
                            window.location.reload();
                          }
                        }
                      }}
                      className="w-full sm:w-auto h-11"
                    >
                      <Trash2 className="w-4 h-4 mr-2" />
                      Réinitialiser toutes les données
                    </Button>
                    <p className="text-xs text-gray-500">
                      Cette action supprimera toutes les réalisations, articles, actualités et données de contact.
                      Une sauvegarde est recommandée avant de continuer.
                    </p>
                  </div>
                </div>

                {/* Session Info */}
                <div>
                  <h3 className="text-lg font-semibold mb-3">Session</h3>
                  <div className="p-3 border rounded-lg bg-gray-50">
                    <p className="text-sm">
                      <span className="font-medium">Connecté depuis:</span> {new Date().toLocaleDateString('fr-FR', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </p>
                    <p className="text-sm mt-1">
                      <span className="font-medium">Navigateur:</span> {navigator.userAgent.split(' ')[0]}
                    </p>
                  </div>
                </div>
              </div>
            </Card>
          </TabsContent>

          {/* Submission Detail Modal */}
          {selectedSubmission && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setSelectedSubmission(null)}>
              <Card className="max-w-2xl w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
                <div className="p-6">
                  <div className="flex justify-between items-start mb-6">
                    <h3 className="text-2xl font-bold">Détails de la Soumission</h3>
                    <Button variant="ghost" size="sm" onClick={() => setSelectedSubmission(null)}>
                      <X className="w-4 h-4" />
                    </Button>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <Label className="text-sm text-gray-500">Nom</Label>
                      <p className="text-lg font-semibold">{selectedSubmission.name}</p>
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <Label className="text-sm text-gray-500">Email</Label>
                        <a href={`mailto:${selectedSubmission.email}`} className="text-blue-600 hover:underline block">
                          {selectedSubmission.email}
                        </a>
                      </div>
                      <div>
                        <Label className="text-sm text-gray-500">Téléphone</Label>
                        <a href={`tel:${selectedSubmission.phone}`} className="text-blue-600 hover:underline block">
                          {selectedSubmission.phone}
                        </a>
                      </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <Label className="text-sm text-gray-500">Type de client</Label>
                        <Badge className="mt-1">{selectedSubmission.clientType}</Badge>
                      </div>
                      <div>
                        <Label className="text-sm text-gray-500">Date</Label>
                        <p className="mt-1">{formatDate(selectedSubmission.date)}</p>
                      </div>
                    </div>

                    <div>
                      <Label className="text-sm text-gray-500">Sujet</Label>
                      <p className="mt-1 font-medium">{selectedSubmission.subject}</p>
                    </div>

                    <div>
                      <Label className="text-sm text-gray-500">Message</Label>
                      <p className="mt-1 text-gray-700 whitespace-pre-wrap">{selectedSubmission.message}</p>
                    </div>

                    <div className="flex gap-2 pt-4 border-t">
                      <Button asChild>
                        <a href={`mailto:${selectedSubmission.email}?subject=Re: ${selectedSubmission.subject}`}>
                          <Mail className="w-4 h-4 mr-2" />
                          Répondre par email
                        </a>
                      </Button>
                      <Button variant="outline" asChild>
                        <a href={`tel:${selectedSubmission.phone}`}>
                          <Phone className="w-4 h-4 mr-2" />
                          Appeler
                        </a>
                      </Button>
                    </div>
                  </div>
                </div>
              </Card>
            </div>
          )}
        </Tabs>
      </div>
    </div>
  );
}