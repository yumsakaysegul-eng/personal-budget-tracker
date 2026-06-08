const API_URL = '/api';

const getHeaders = () => {
  const token = localStorage.getItem('token');
  const headers = {
    'Content-Type': 'application/json',
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
};

const handleResponse = async (response) => {
  if (response.status === 401) {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    
    // Redirect if not already on login/register pages
    const path = window.location.pathname;
    if (path !== '/login' && path !== '/register') {
      window.location.href = '/login';
    }
    
    let errMessage = 'Yetkisiz işlem. Lütfen tekrar giriş yapın.';
    try {
      const errorData = await response.json();
      errMessage = errorData.message || errMessage;
    } catch (e) {
      // JSON parsing failed, use default
    }
    throw new Error(errMessage);
  }

  let data;
  try {
    data = await response.json();
  } catch (e) {
    if (!response.ok) {
      throw new Error('Yanıt ayrıştırılamadı. Bir sunucu hatası oluştu.');
    }
    return {};
  }

  if (!response.ok) {
    throw new Error(data.message || 'Bir hata oluştu.');
  }
  return data;
};

export const api = {
  get: async (endpoint, params = {}) => {
    let url = `${API_URL}${endpoint}`;
    const query = Object.keys(params)
      .map(k => `${encodeURIComponent(k)}=${encodeURIComponent(params[k])}`)
      .join('&');
    if (query) {
      url += `?${query}`;
    }
    const response = await fetch(url, {
      method: 'GET',
      headers: getHeaders()
    });
    return handleResponse(response);
  },

  post: async (endpoint, body) => {
    const response = await fetch(`${API_URL}${endpoint}`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(body)
    });
    return handleResponse(response);
  },

  put: async (endpoint, body) => {
    const response = await fetch(`${API_URL}${endpoint}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(body)
    });
    return handleResponse(response);
  },

  delete: async (endpoint) => {
    const response = await fetch(`${API_URL}${endpoint}`, {
      method: 'DELETE',
      headers: getHeaders()
    });
    return handleResponse(response);
  }
};
