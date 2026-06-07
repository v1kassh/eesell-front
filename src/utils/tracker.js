import axios from 'axios';

export const trackEvent = async (event, productId = null) => {
    try {
        const referrer = document.referrer ? document.referrer : 'direct';
        await axios.post('/analytics/track', { event, productId, referrer });
    } catch (err) {
        // Silently fail to not interrupt user experience
        console.warn('Tracking failed:', err);
    }
};
