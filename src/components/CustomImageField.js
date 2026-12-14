import React from 'react';
import { ImageField, useRecordContext } from 'react-admin';
import getImageUrl from '../helpers/imageHelper';

/**
 * Custom ImageField component sử dụng imageHelper để xử lý URL hình ảnh
 * Tự động thêm base URL từ cổng 9999 nếu path là relative
 */
const CustomImageField = ({ source = 'src', record: recordProp, ...props }) => {
    const recordContext = useRecordContext();
    const record = recordProp || recordContext;
    
    if (!record) {
        return null;
    }
    
    // Lấy value từ record
    const value = record[source];
    
    // Nếu không có value, không hiển thị gì
    if (!value) {
        return null;
    }
    
    // Nếu value là string (URL tương đối từ backend), xử lý URL
    if (typeof value === 'string') {
        const imageUrl = getImageUrl(value);
        if (!imageUrl) {
            return null;
        }
        // Tạo record mới với URL đã được xử lý
        const newRecord = {
            ...record,
            [source]: imageUrl
        };
        return <ImageField source={source} record={newRecord} {...props} />;
    }
    
    // Nếu value là object có src property
    if (value && typeof value === 'object' && value.src) {
        const imageUrl = getImageUrl(value.src);
        if (!imageUrl) {
            return null;
        }
        // Tạo object mới với URL đã được xử lý
        const newRecord = {
            ...value,
            src: imageUrl
        };
        return <ImageField source={source} record={newRecord} {...props} />;
    }
    
    // Các trường hợp khác (File, object không có src), hiển thị bình thường
    return <ImageField source={source} {...props} />;
};

export default CustomImageField;
