const express = require('express');
const cors = require('cors');
const { MongoClient, ObjectId } = require('mongodb');

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

const MONGODB_URI = process.env.MONGODB_URI;
const DB_NAME = 'hbat_renovation';

let db = null;

async function connectDB() {
  if (db) return db;
  
  try {
    const client = new MongoClient(MONGODB_URI, {
      serverSelectionTimeoutMS: 30000,
      connectTimeoutMS: 30000,
      retryWrites: true,
      w: 'majority',
      tls: true,
      tlsAllowInvalidCertificates: false
    });
    await client.connect();
    db = client.db(DB_NAME);
    console.log('Connected to MongoDB');
    
    await db.collection('contacts').createIndex({ createdAt: -1 });
    await db.collection('avis').createIndex({ createdAt: -1 });
    await db.collection('news').createIndex({ createdAt: -1 });
    await db.collection('realizations').createIndex({ createdAt: -1 });
    await db.collection('actualites').createIndex({ createdAt: -1 });
    
    return db;
  } catch (error) {
    console.error('MongoDB connection error:', error);
    throw error;
  }
}

app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'Server is running', database: db ? 'connected' : 'disconnected' });
});

app.post('/api/contacts', async (req, res) => {
  try {
    const database = await connectDB();
    const { name, email, phone, clientType, subject, message } = req.body;
    
    if (!name || !email || !phone) {
      return res.status(400).json({ success: false, message: 'Missing required fields' });
    }
    
    const contact = {
      name,
      email,
      phone,
      clientType: clientType || 'particulier',
      subject: subject || '',
      message: message || '',
      status: 'new',
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    const result = await database.collection('contacts').insertOne(contact);
    
    // Send automatic confirmation emails
    let emailStatus = { client: false, admin: false };
    try {
      const { sendContactEmails } = require('./emailService');
      emailStatus = await sendContactEmails({ name, email, phone, clientType, subject, message });
      console.log('📧 Email status:', emailStatus);
    } catch (emailError) {
      console.error('Email sending failed (non-blocking):', emailError.message);
    }
    
    res.json({ 
      success: true, 
      message: 'Contact saved successfully',
      id: result.insertedId,
      emailSent: emailStatus.client
    });
  } catch (error) {
    console.error('Error saving contact:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

app.get('/api/contacts', async (req, res) => {
  try {
    const database = await connectDB();
    const contacts = await database.collection('contacts')
      .find({})
      .sort({ createdAt: -1 })
      .toArray();
    
    const formattedContacts = contacts.map(c => ({
      id: c._id.toString(),
      name: c.name,
      email: c.email,
      phone: c.phone,
      clientType: c.clientType,
      subject: c.subject,
      message: c.message,
      status: c.status,
      date: c.createdAt.toISOString(),
      dateFormatted: new Date(c.createdAt).toLocaleString('fr-FR')
    }));
    
    res.json({ success: true, contacts: formattedContacts, count: formattedContacts.length });
  } catch (error) {
    console.error('Error fetching contacts:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

app.delete('/api/contacts/:id', async (req, res) => {
  try {
    const database = await connectDB();
    await database.collection('contacts').deleteOne({ _id: new ObjectId(req.params.id) });
    res.json({ success: true, message: 'Contact deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.post('/api/avis', async (req, res) => {
  try {
    const database = await connectDB();
    const { name, rating, comment, service, location } = req.body;
    
    const ratingValue = parseInt(rating) || 0;
    if (ratingValue < 1 || ratingValue > 5) {
      return res.status(400).json({ success: false, message: 'Rating must be between 1 and 5' });
    }
    
    const avis = {
      name: name || 'Anonymous',
      rating: ratingValue,
      comment: comment || '',
      service: service || 'Renovation Service',
      location: location || 'Paris',
      status: 'new',
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    const result = await database.collection('avis').insertOne(avis);
    
    res.json({ success: true, message: 'Rating submitted successfully', id: result.insertedId });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.get('/api/avis', async (req, res) => {
  try {
    const database = await connectDB();
    const avisList = await database.collection('avis')
      .find({})
      .sort({ createdAt: -1 })
      .toArray();
    
    const formattedAvis = avisList.map(a => ({
      id: a._id.toString(),
      name: a.name,
      rating: a.rating,
      message: a.comment,
      service: a.service,
      location: a.location,
      date: new Date(a.createdAt).toLocaleDateString('fr-FR')
    }));
    
    res.json({ success: true, avis: formattedAvis, count: formattedAvis.length });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.delete('/api/avis/:id', async (req, res) => {
  try {
    const database = await connectDB();
    await database.collection('avis').deleteOne({ _id: new ObjectId(req.params.id) });
    res.json({ success: true, message: 'Avis deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.post('/api/news', async (req, res) => {
  try {
    const database = await connectDB();
    const { title, description, category, imageUrl } = req.body;
    
    const news = {
      title,
      description,
      category: category || 'ravalement',
      imageUrl: imageUrl || '',
      source: 'Admin',
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    const result = await database.collection('news').insertOne(news);
    res.json({ success: true, message: 'News created', id: result.insertedId });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.get('/api/news', async (req, res) => {
  try {
    const database = await connectDB();
    const newsList = await database.collection('news')
      .find({})
      .sort({ createdAt: -1 })
      .toArray();
    
    const formattedNews = newsList.map(n => ({
      id: n._id.toString(),
      title: n.title,
      description: n.description,
      category: n.category,
      imageUrl: n.imageUrl,
      image: n.imageUrl,
      source: n.source,
      date: new Date(n.createdAt).toLocaleDateString('fr-FR')
    }));
    
    res.json({ success: true, news: formattedNews, count: formattedNews.length });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.put('/api/news/:id', async (req, res) => {
  try {
    const database = await connectDB();
    const { title, description, category, imageUrl } = req.body;
    
    await database.collection('news').updateOne(
      { _id: new ObjectId(req.params.id) },
      { $set: { title, description, category, imageUrl, updatedAt: new Date() } }
    );
    
    res.json({ success: true, message: 'News updated' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.delete('/api/news/:id', async (req, res) => {
  try {
    const database = await connectDB();
    await database.collection('news').deleteOne({ _id: new ObjectId(req.params.id) });
    res.json({ success: true, message: 'News deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.post('/api/realizations', async (req, res) => {
  try {
    const database = await connectDB();
    const { title, description, category, imageUrl, location } = req.body;
    
    const realization = {
      title,
      description,
      category: category || 'ravalement',
      imageUrl: imageUrl || '',
      location: location || 'Paris',
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    const result = await database.collection('realizations').insertOne(realization);
    res.json({ success: true, message: 'Realization created', id: result.insertedId });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.get('/api/realizations', async (req, res) => {
  try {
    const database = await connectDB();
    const realizationsList = await database.collection('realizations')
      .find({})
      .sort({ createdAt: -1 })
      .toArray();
    
    const formattedRealizations = realizationsList.map(r => ({
      id: r._id.toString(),
      title: r.title,
      description: r.description,
      category: r.category,
      imageUrl: r.imageUrl,
      location: r.location,
      date: new Date(r.createdAt).toLocaleDateString('fr-FR')
    }));
    
    res.json({ success: true, realizations: formattedRealizations, count: formattedRealizations.length });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.put('/api/realizations/:id', async (req, res) => {
  try {
    const database = await connectDB();
    const { title, description, category, imageUrl, location } = req.body;
    
    await database.collection('realizations').updateOne(
      { _id: new ObjectId(req.params.id) },
      { $set: { title, description, category, imageUrl, location, updatedAt: new Date() } }
    );
    
    res.json({ success: true, message: 'Realization updated' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.delete('/api/realizations/:id', async (req, res) => {
  try {
    const database = await connectDB();
    await database.collection('realizations').deleteOne({ _id: new ObjectId(req.params.id) });
    res.json({ success: true, message: 'Realization deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.post('/api/actualites', async (req, res) => {
  try {
    const database = await connectDB();
    const { title, description, category, imageUrl } = req.body;
    
    const actualite = {
      title,
      description,
      category: category || 'general',
      imageUrl: imageUrl || '',
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    const result = await database.collection('actualites').insertOne(actualite);
    res.json({ success: true, message: 'Actualite created', id: result.insertedId });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.get('/api/actualites', async (req, res) => {
  try {
    const database = await connectDB();
    const actualitesList = await database.collection('actualites')
      .find({})
      .sort({ createdAt: -1 })
      .toArray();
    
    const formattedActualites = actualitesList.map(a => ({
      id: a._id.toString(),
      title: a.title,
      description: a.description,
      category: a.category,
      imageUrl: a.imageUrl,
      date: new Date(a.createdAt).toLocaleDateString('fr-FR')
    }));
    
    res.json({ success: true, actualites: formattedActualites, count: formattedActualites.length });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.put('/api/actualites/:id', async (req, res) => {
  try {
    const database = await connectDB();
    const { title, description, category, imageUrl } = req.body;
    
    await database.collection('actualites').updateOne(
      { _id: new ObjectId(req.params.id) },
      { $set: { title, description, category, imageUrl, updatedAt: new Date() } }
    );
    
    res.json({ success: true, message: 'Actualite updated' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.delete('/api/actualites/:id', async (req, res) => {
  try {
    const database = await connectDB();
    await database.collection('actualites').deleteOne({ _id: new ObjectId(req.params.id) });
    res.json({ success: true, message: 'Actualite deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.post('/api/admin/login', async (req, res) => {
  const { username, password } = req.body;
  
  if (username === 'admin' && password === 'hbat2024') {
    res.json({ success: true, message: 'Login successful' });
  } else {
    res.status(401).json({ success: false, message: 'Invalid credentials' });
  }
});

app.get('/api/backup/export', async (req, res) => {
  try {
    const database = await connectDB();
    
    const [contacts, avis, news, realizations, actualites] = await Promise.all([
      database.collection('contacts').find({}).toArray(),
      database.collection('avis').find({}).toArray(),
      database.collection('news').find({}).toArray(),
      database.collection('realizations').find({}).toArray(),
      database.collection('actualites').find({}).toArray()
    ]);
    
    res.json({
      success: true,
      exportDate: new Date().toISOString(),
      data: { contacts, avis, news, realizations, actualites }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.post('/api/backup/google-sheets', async (req, res) => {
  try {
    const { backupToGoogleSheets } = require('./googleSheetsBackup');
    const database = await connectDB();
    const result = await backupToGoogleSheets(database);
    if (result.success) {
      lastBackupTime = new Date();
    }
    res.json(result);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

let lastBackupTime = null;
let backupInterval = null;
let scheduledBackupActive = false;
let lastArticleGeneration = null;
let articleGenerationActive = false;

async function runScheduledBackup() {
  try {
    const database = await connectDB();
    const { backupToGoogleSheets } = require('./googleSheetsBackup');
    const result = await backupToGoogleSheets(database);
    if (result.success) {
      lastBackupTime = new Date();
      console.log('Scheduled backup completed at', lastBackupTime.toISOString());
    } else {
      console.error('Scheduled backup failed:', result.message);
    }
  } catch (error) {
    console.error('Scheduled backup error:', error.message);
  }
}

function startScheduledBackups() {
  const BACKUP_INTERVAL = 24 * 60 * 60 * 1000;
  
  setTimeout(() => {
    runScheduledBackup();
    backupInterval = setInterval(runScheduledBackup, BACKUP_INTERVAL);
    scheduledBackupActive = true;
  }, 60000);
  
  scheduledBackupActive = true;
  console.log('Scheduled daily backup enabled');
}

async function cleanupExpiredNews(database) {
  try {
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const result = await database.collection('news').deleteMany({
      createdAt: { $lt: sevenDaysAgo }
    });
    if (result.deletedCount > 0) {
      console.log(`🗑️ Deleted ${result.deletedCount} news articles older than 7 days`);
    }
  } catch (error) {
    console.error('Error cleaning up expired news:', error.message);
  }
}

async function runArticleGeneration() {
  try {
    const database = await connectDB();
    const { generateDailyArticle, cleanupExpiredArticles } = require('./articleGenerator');
    
    await cleanupExpiredArticles(database);
    await cleanupExpiredNews(database);
    
    const result = await generateDailyArticle(database);
    if (result.success) {
      lastArticleGeneration = new Date();
      console.log('Daily article generation completed at', lastArticleGeneration.toISOString());
    } else {
      console.error('Daily article generation failed:', result.message);
    }
  } catch (error) {
    console.error('Article generation error:', error.message);
  }
}

function startArticleGeneration() {
  const GENERATION_INTERVAL = 24 * 60 * 60 * 1000;
  
  setTimeout(() => {
    runArticleGeneration();
    setInterval(runArticleGeneration, GENERATION_INTERVAL);
    articleGenerationActive = true;
  }, 120000);
  
  articleGenerationActive = true;
  console.log('Daily article generation enabled');
}

app.get('/api/backup/status', (req, res) => {
  const BACKUP_INTERVAL = 24 * 60 * 60 * 1000;
  res.json({
    success: true,
    lastBackup: lastBackupTime ? lastBackupTime.toISOString() : null,
    scheduledBackupEnabled: scheduledBackupActive,
    nextBackup: lastBackupTime 
      ? new Date(lastBackupTime.getTime() + BACKUP_INTERVAL).toISOString()
      : 'Première sauvegarde dans ~1 minute'
  });
});

app.get('/api/articles-auto', async (req, res) => {
  try {
    const database = await connectDB();
    const { getAutoGeneratedArticles } = require('./articleGenerator');
    const articles = await getAutoGeneratedArticles(database);
    res.json({ success: true, articles, count: articles.length });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.post('/api/articles-auto/generate', async (req, res) => {
  try {
    const database = await connectDB();
    const { generateDailyArticle, cleanupExpiredArticles } = require('./articleGenerator');
    
    await cleanupExpiredArticles(database);
    const result = await generateDailyArticle(database);
    
    if (result.success) {
      lastArticleGeneration = new Date();
      res.json({ 
        success: true, 
        message: `${result.articlesCount} articles générés avec succès`,
        articlesCount: result.articlesCount,
        articles: result.articles
      });
    } else {
      res.status(500).json({ success: false, message: result.message });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.delete('/api/articles-auto/:id', async (req, res) => {
  try {
    const database = await connectDB();
    await database.collection('articles_auto').deleteOne({ _id: new ObjectId(req.params.id) });
    res.json({ success: true, message: 'Article deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.get('/api/articles-auto/status', (req, res) => {
  const GENERATION_INTERVAL = 24 * 60 * 60 * 1000;
  res.json({
    success: true,
    lastGeneration: lastArticleGeneration ? lastArticleGeneration.toISOString() : null,
    autoGenerationEnabled: articleGenerationActive,
    nextGeneration: lastArticleGeneration 
      ? new Date(lastArticleGeneration.getTime() + GENERATION_INTERVAL).toISOString()
      : 'Première génération dans ~2 minutes'
  });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`API Server running on port ${PORT}`);
  connectDB().then(async (database) => {
    console.log('Database ready');
    
    await database.collection('articles_auto').createIndex({ createdAt: -1 });
    await database.collection('articles_auto').createIndex({ expiresAt: 1 });
    
    startScheduledBackups();
    startArticleGeneration();
  }).catch(err => {
    console.error('MongoDB connection failed, will retry on requests:', err.message);
  });
});
