import axios from 'axios';
import Cookies from 'js-cookie';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

const api = axios.create({
    baseURL: `${API_URL}/api`,
    headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token to every request
api.interceptors.request.use((config) => {
    const token = Cookies.get('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Handle 401
api.interceptors.response.use(
    (res) => res,
    (error) => {
        if (error.response?.status === 401 && typeof window !== 'undefined') {
            Cookies.remove('token');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

// Auth
export const authApi = {
    register: (data: { email: string; password: string; fullName: string; orgName: string }) =>
        api.post('/auth/register', data),
    login: (data: { email: string; password: string }) =>
        api.post('/auth/login', data),
    me: () => api.get('/auth/me'),
};

// Products
export const productsApi = {
    list: () => api.get('/products'),
    get: (id: string) => api.get(`/products/${id}`),
    create: (data: { name: string; sku?: string; category?: string; originCountry?: string }) =>
        api.post('/products', data),
    update: (id: string, data: { name: string; sku?: string; category?: string; originCountry?: string; status?: string }) =>
        api.put(`/products/${id}`, data),
    delete: (id: string) => api.delete(`/products/${id}`),
};

// Documents
export const documentsApi = {
    list: (productId: string) => api.get(`/products/${productId}/documents`),
    upload: (productId: string, file: File) => {
        const formData = new FormData();
        formData.append('file', file);
        return api.post(`/products/${productId}/documents/upload`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        });
    },
    getDownloadUrl: (productId: string, docId: string) =>
        api.get(`/products/${productId}/documents/${docId}/download`),
    delete: (productId: string, docId: string) =>
        api.delete(`/products/${productId}/documents/${docId}`),
};

// Extraction
export const extractionApi = {
    run: (productId: string) => api.post(`/products/${productId}/extraction/run`),
    getStatus: (productId: string) => api.get(`/products/${productId}/extraction/status`),
    getFields: (productId: string) => api.get(`/products/${productId}/extraction/fields`),
    updateField: (productId: string, fieldId: string, data: { valueJson?: string; status?: string }) =>
        api.put(`/products/${productId}/extraction/fields/${fieldId}`, data),
};

// Passports
export const passportsApi = {
    get: (productId: string) => api.get(`/products/${productId}/passports`),
    generate: (productId: string) => api.post(`/products/${productId}/passports/generate`),
    revoke: (productId: string) => api.post(`/products/${productId}/passports/revoke`),
};

// Public passport (no auth)
export const publicApi = {
    getPassport: (token: string) =>
        axios.get(`${API_URL}/api/passport/${token}`),
};

// Exports
export const exportsApi = {
    generate: (productId: string) => api.post(`/products/${productId}/exports/generate`),
    list: (productId: string) => api.get(`/products/${productId}/exports`),
    getDownloadUrl: (productId: string, exportId: string) =>
        api.get(`/products/${productId}/exports/${exportId}/download`),
};

export default api;
