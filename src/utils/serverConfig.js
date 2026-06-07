import axios from 'axios';

/**
 * Universal utility to get the root server URL (e.g. http://localhost:5000)
 * correctly across all deployment and dev environments.
 */
export const getServerBaseUrl = () => {
    // If VITE_API_URL is a full URL, use it (removing /api)
    // Otherwise, fallback to hardcoded dev port or window origin
    const baseUrl = axios.defaults.baseURL || import.meta.env.VITE_API_URL || '/api';
    
    if (baseUrl.startsWith('http')) {
        return baseUrl.replace(/\/api$/, '');
    }
    
    // In local dev without full env vars, backend is likely on port 5000
    // If we are on an IP address (mobile testing) or localhost
    if (window.location.hostname === 'localhost' || /^[0-9.]+$/.test(window.location.hostname)) {
        return `${window.location.protocol}//${window.location.hostname}:5000`;
    }
    
    return window.location.origin;
};

/**
 * Safe image URL generator with placeholders
 */
export const getImageUrl = (path) => {
    if (!path) return '/placeholder.png';
    if (path.startsWith('http')) return path;
    
    const base = getServerBaseUrl();
    // Ensure path starts with a slash
    const sanitizedPath = path.startsWith('/') ? path : `/${path}`;
    
    return `${base}${sanitizedPath}`;
};
