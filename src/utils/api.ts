const API_BASE_URL = '/api';

export const api = {
  contacts: {
    getAll: () => fetch(`${API_BASE_URL}/contacts`).then(r => r.json()),
    create: (data: any) => fetch(`${API_BASE_URL}/contacts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }).then(r => r.json()),
    delete: (id: string) => fetch(`${API_BASE_URL}/contacts/${id}`, { method: 'DELETE' }).then(r => r.json())
  },
  
  avis: {
    getAll: () => fetch(`${API_BASE_URL}/avis`).then(r => r.json()),
    create: (data: any) => fetch(`${API_BASE_URL}/avis`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }).then(r => r.json()),
    delete: (id: string) => fetch(`${API_BASE_URL}/avis/${id}`, { method: 'DELETE' }).then(r => r.json())
  },
  
  news: {
    getAll: () => fetch(`${API_BASE_URL}/news`).then(r => r.json()),
    create: (data: any) => fetch(`${API_BASE_URL}/news`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }).then(r => r.json()),
    update: (id: string, data: any) => fetch(`${API_BASE_URL}/news/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }).then(r => r.json()),
    delete: (id: string) => fetch(`${API_BASE_URL}/news/${id}`, { method: 'DELETE' }).then(r => r.json())
  },
  
  realizations: {
    getAll: () => fetch(`${API_BASE_URL}/realizations`).then(r => r.json()),
    create: (data: any) => fetch(`${API_BASE_URL}/realizations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }).then(r => r.json()),
    update: (id: string, data: any) => fetch(`${API_BASE_URL}/realizations/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }).then(r => r.json()),
    delete: (id: string) => fetch(`${API_BASE_URL}/realizations/${id}`, { method: 'DELETE' }).then(r => r.json())
  },
  
  actualites: {
    getAll: () => fetch(`${API_BASE_URL}/actualites`).then(r => r.json()),
    create: (data: any) => fetch(`${API_BASE_URL}/actualites`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }).then(r => r.json()),
    update: (id: string, data: any) => fetch(`${API_BASE_URL}/actualites/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }).then(r => r.json()),
    delete: (id: string) => fetch(`${API_BASE_URL}/actualites/${id}`, { method: 'DELETE' }).then(r => r.json())
  },
  
  backup: {
    export: () => fetch(`${API_BASE_URL}/backup/export`).then(r => r.json())
  },
  
  admin: {
    login: (username: string, password: string) => fetch(`${API_BASE_URL}/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    }).then(r => r.json())
  }
};

export default api;
