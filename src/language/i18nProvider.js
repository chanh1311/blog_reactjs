// src/i18nProvider.js
import polyglotI18nProvider from 'ra-i18n-polyglot';
import vietnameseMessages from 'ra-language-vietnamese';
import englishMessages from 'ra-language-english';

// Định nghĩa các bộ ngôn ngữ
const messages = {
    vi: vietnameseMessages,
    en: englishMessages,
};

// Hàm này sẽ chạy mỗi khi người dùng đổi ngôn ngữ
const i18nProvider = polyglotI18nProvider(
    (locale) => messages[locale],
    'vi', // Ngôn ngữ mặc định là Tiếng Việt
    { allowMissing: true }
);

export default i18nProvider;