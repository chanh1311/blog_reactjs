import React from 'react';
import { useRecordContext } from 'react-admin';

/**
 * Component DateField tùy chỉnh để hiển thị ngày giờ theo múi giờ Việt Nam (UTC+7)
 * @param {string} source - Tên field chứa giá trị ngày giờ
 * @param {string} label - Nhãn hiển thị
 * @param {boolean} showTime - Có hiển thị giờ không (mặc định: true)
 */
const VietnamDateField = ({ source, label, showTime = true }) => {
    const record = useRecordContext();
    
    if (!record || !record[source]) {
        return <span>-</span>;
    }

    let date = new Date(record[source]);
    
    // Kiểm tra nếu date không hợp lệ
    if (isNaN(date.getTime())) {
        return <span>-</span>;
    }

    // Chuyển đổi sang múi giờ Việt Nam (UTC+7)
    // Nếu date string có 'Z' (UTC), thì date.getTime() đã là UTC timestamp
    // Nếu không có 'Z', cần xử lý cẩn thận hơn
    const dateString = String(record[source]);
    const isUTC = dateString.includes('Z') || dateString.match(/[+-]\d{2}:\d{2}$/);
    
    // Nếu là UTC hoặc có timezone offset, thêm 7 giờ để chuyển sang UTC+7
    // Nếu không, giả sử date đã ở UTC và thêm 7 giờ
    const vietnamTime = new Date(date.getTime() + (7 * 60 * 60 * 1000));
    
    const options = {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
    };

    if (showTime) {
        options.hour = '2-digit';
        options.minute = '2-digit';
        options.second = '2-digit';
        options.hour12 = false;
    }

    const formattedDate = vietnamTime.toLocaleString('vi-VN', options);

    return <span>{formattedDate}</span>;
};

export default VietnamDateField;

