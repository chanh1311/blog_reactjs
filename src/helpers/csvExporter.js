/**
 * Custom CSV Exporter cho React Admin
 * Xử lý encoding UTF-8 với BOM để Excel đọc đúng tiếng Việt
 */

/**
 * Custom exporter function cho React Admin
 * @param {Array} records - Mảng các records cần export
 * @param {Function} fetchRelatedRecords - Function để fetch related records (optional)
 * @returns {Promise} - Promise resolve khi download hoàn tất
 */
const csvExporter = async (records, fetchRelatedRecords) => {
    if (!records || records.length === 0) {
        return;
    }

    // Lấy tất cả keys từ record đầu tiên để tạo header
    const firstRecord = records[0];
    const headers = Object.keys(firstRecord).filter(key => {
        // Loại bỏ các field không cần export (như __typename, nested objects phức tạp)
        const value = firstRecord[key];
        return value !== null && 
               value !== undefined && 
               (typeof value !== 'object' ||
               (typeof value === 'object' && value !== null && !Array.isArray(value) && (value.id || value.name || value.title || value.email)));
    });

    // Tạo CSV rows
    const rows = records.map(record => {
        return headers.map(header => {
            let value = record[header];
            
            // Xử lý nested objects (ví dụ: category.name, user.firstName)
            if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
                if (value.name) {
                    value = value.name;
                } else if (value.title) {
                    value = value.title;
                } else if (value.email) {
                    value = value.email;
                } else if (value.firstName && value.lastName) {
                    value = `${value.firstName} ${value.lastName}`;
                } else if (value.id) {
                    value = value.id;
                } else {
                    value = JSON.stringify(value);
                }
            }
            
            // Xử lý arrays
            if (Array.isArray(value)) {
                value = value.map(item => {
                    if (typeof item === 'object' && item !== null) {
                        return item.name || item.title || item.id || JSON.stringify(item);
                    }
                    return item;
                }).join('; ');
            }
            
            // Xử lý boolean
            if (typeof value === 'boolean') {
                value = value ? 'Có' : 'Không';
            }
            
            // Xử lý date/time - định dạng theo chuẩn Việt Nam
            // Kiểm tra nếu là Date object
            if (value instanceof Date && !isNaN(value.getTime())) {
                // Chuyển đổi sang múi giờ Việt Nam (UTC+7)
                const vietnamTime = new Date(value.getTime() + (7 * 60 * 60 * 1000));
                value = vietnamTime.toLocaleString('vi-VN', {
                    year: 'numeric',
                    month: '2-digit',
                    day: '2-digit',
                    hour: '2-digit',
                    minute: '2-digit',
                    second: '2-digit',
                    hour12: false
                });
            }
            // Kiểm tra nếu là string có định dạng date (ISO format hoặc các format phổ biến)
            else if (typeof value === 'string' && value.trim() !== '') {
                // Regex để phát hiện các định dạng date phổ biến
                const dateRegex = /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}:\d{2}(\.\d{1,3})?Z?([+-]\d{2}:\d{2})?)?$/;
                // Hoặc kiểm tra nếu field name chứa từ khóa date/time
                const isDateField = /(createdAt|updatedAt|date|time|Date|Time)$/i.test(header);
                
                if (dateRegex.test(value) || isDateField) {
                    const dateValue = new Date(value);
                    // Nếu là Date hợp lệ, format theo chuẩn Việt Nam
                    if (!isNaN(dateValue.getTime())) {
                        // Chuyển đổi sang múi giờ Việt Nam (UTC+7)
                        const vietnamTime = new Date(dateValue.getTime() + (7 * 60 * 60 * 1000));
                        value = vietnamTime.toLocaleString('vi-VN', {
                            year: 'numeric',
                            month: '2-digit',
                            day: '2-digit',
                            hour: '2-digit',
                            minute: '2-digit',
                            second: '2-digit',
                            hour12: false
                        });
                    }
                }
            }
            
            // Xử lý null/undefined
            if (value === null || value === undefined) {
                value = '';
            }
            
            // Convert sang string
            value = String(value);
            
            // Escape giá trị nếu chứa dấu phẩy, dấu ngoặc kép, hoặc xuống dòng
            if (value.includes(',') || value.includes('"') || value.includes('\n')) {
                value = `"${value.replace(/"/g, '""')}"`;
            }
            
            return value;
        });
    });

    // Tạo CSV content
    const csvContent = [
        headers.join(','),
        ...rows.map(row => row.join(','))
    ].join('\n');

    // Thêm UTF-8 BOM để Excel nhận diện đúng encoding
    const BOM = '\uFEFF';
    const csvWithBOM = BOM + csvContent;

    // Tạo Blob với encoding UTF-8
    const blob = new Blob([csvWithBOM], { type: 'text/csv;charset=utf-8;' });
    
    // Download file
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
};

export default csvExporter;

