import React, { useEffect, useState } from 'react';
import { ImageField, useRecordContext } from 'react-admin';
import getImageUrl from '../helpers/imageHelper';

/**
 * Component để hiển thị preview ảnh trong ImageInput
 * Xử lý cả File object (rawFile) và URL string/object
 * 
 * Trong ImageInput, record là object image có thể có:
 * - rawFile: File object (khi chọn file mới)
 * - src: string URL hoặc File object
 * - title: string
 */
const ImagePreviewField = ({ source = 'src', record: recordProp, ...props }) => {
    const recordContext = useRecordContext();
    const record = recordProp || recordContext;
    const [previewUrl, setPreviewUrl] = useState(null);

    useEffect(() => {
        if (!record) {
            setPreviewUrl(null);
            return;
        }

        // Trong ImageInput, record chính là object image
        // Kiểm tra rawFile trước (file mới được chọn)
        if (record.rawFile instanceof File) {
            const url = URL.createObjectURL(record.rawFile);
            setPreviewUrl(url);
            // Cleanup URL khi component unmount hoặc file thay đổi
            return () => {
                URL.revokeObjectURL(url);
            };
        }

        // Kiểm tra src property
        const srcValue = record[source];
        
        if (!srcValue) {
            setPreviewUrl(null);
            return;
        }

        // Nếu src là File object
        if (srcValue instanceof File) {
            const url = URL.createObjectURL(srcValue);
            setPreviewUrl(url);
            return () => {
                URL.revokeObjectURL(url);
            };
        }

        // Nếu src là string URL
        if (typeof srcValue === 'string') {
            const imageUrl = getImageUrl(srcValue);
            setPreviewUrl(imageUrl);
            return;
        }

        // Nếu src là object có src property (nested)
        if (srcValue && typeof srcValue === 'object' && srcValue.src) {
            if (srcValue.src instanceof File) {
                const url = URL.createObjectURL(srcValue.src);
                setPreviewUrl(url);
                return () => {
                    URL.revokeObjectURL(url);
                };
            }
            const imageUrl = getImageUrl(srcValue.src);
            setPreviewUrl(imageUrl);
            return;
        }

        setPreviewUrl(null);
    }, [record, source]);

    if (!previewUrl || !record) {
        return null;
    }

    // Tạo record mới với preview URL
    const newRecord = {
        ...record,
        [source]: previewUrl
    };

    return <ImageField source={source} record={newRecord} {...props} />;
};

export default ImagePreviewField;

