/**
 * Helper function để xử lý URL hình ảnh từ backend
 * Tự động thêm base URL nếu path là relative
 */

const getImageUrl = (imagePath) => {
    // Nếu không có imagePath, trả về null hoặc placeholder
    if (!imagePath || imagePath === '' || imagePath === null || imagePath === undefined) {
        return null;
    }

    // Nếu đã là full URL (bắt đầu bằng http:// hoặc https://), trả về nguyên
    if (typeof imagePath === 'string' && (imagePath.startsWith('http://') || imagePath.startsWith('https://'))) {
        return imagePath;
    }

    // Lấy base URL từ environment variable hoặc default
    const baseURL = process.env.REACT_APP_API_URL || 'http://localhost:9999';
    
    // Loại bỏ trailing slash từ baseURL nếu có
    const cleanBaseURL = baseURL.replace(/\/$/, '');
    
    // Đảm bảo imagePath bắt đầu bằng / nếu là relative path
    const cleanImagePath = imagePath.startsWith('/') ? imagePath : `/${imagePath}`;
    
    // Kết hợp baseURL và imagePath
    return `${cleanBaseURL}${cleanImagePath}`;
};

/**
 * Component helper để hiển thị hình ảnh với fallback
 * @param {string} imagePath - Path hoặc URL của hình ảnh
 * @param {string} alt - Alt text cho hình ảnh
 * @param {object} style - Style object cho img tag
 * @returns {string|null} - URL đầy đủ của hình ảnh hoặc null
 */
export const getImageSrc = (imagePath, alt = '', style = {}) => {
    const imageUrl = getImageUrl(imagePath);
    
    if (!imageUrl) {
        return null;
    }
    
    return imageUrl;
};

/**
 * Hook để sử dụng trong React components
 * @param {string} imagePath - Path hoặc URL của hình ảnh
 * @returns {string|null} - URL đầy đủ của hình ảnh hoặc null
 */
export const useImageUrl = (imagePath) => {
    return getImageUrl(imagePath);
};

/**
 * Default export - function chính
 */
export default getImageUrl;

