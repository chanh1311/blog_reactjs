import { stringify } from 'query-string';
import requestApi from './helpers/api';

const baseURL = process.env.REACT_APP_API_URL || 'http://localhost:9999';

/**
 * Kiểm tra xem data có chứa file upload không
 */
const hasFileUpload = (data) => {
    for (const key in data) {
        const value = data[key];
        if (value instanceof File) {
            return true;
        }
        // React Admin ImageInput trả về object có rawFile property
        if (value && typeof value === 'object' && value.rawFile instanceof File) {
            return true;
        }
    }
    return false;
};

/**
 * Transform data thành FormData nếu có file upload
 * Hoặc làm sạch data (loại bỏ ImageInput objects không có file) nếu không có file upload
 */
const transformDataForUpload = (data) => {
    const cleanedData = { ...data };
    let hasFile = false;
    
    // Kiểm tra và xử lý từng field
    for (const key in cleanedData) {
        const value = cleanedData[key];
        
        // Xử lý ImageInput object: nếu có rawFile thì có file mới, nếu không thì bỏ qua field này
        if (value && typeof value === 'object' && value.rawFile instanceof File) {
            hasFile = true;
        } else if (value && typeof value === 'object' && value.src && !value.rawFile) {
            // ImageInput object nhưng không có file mới - loại bỏ khỏi data (backend sẽ giữ nguyên giá trị cũ)
            delete cleanedData[key];
        }
    }
    
    // Nếu không có file upload, trả về data đã được làm sạch (JSON)
    if (!hasFile) {
        return { data: cleanedData, isFormData: false };
    }
    
    // Nếu có file upload, tạo FormData
    const formData = new FormData();
    
    for (const key in cleanedData) {
        const value = cleanedData[key];
        
        // Xử lý file upload từ ImageInput (có rawFile property)
        if (value && typeof value === 'object' && value.rawFile instanceof File) {
            formData.append(key, value.rawFile);
        }
        // Xử lý File trực tiếp
        else if (value instanceof File) {
            formData.append(key, value);
        }
        // Xử lý các giá trị khác
        // Lưu ý: kiểm tra !== null và !== undefined, nhưng cho phép 0 và false
        else if (value !== null && value !== undefined) {
            // Bỏ qua empty string
            if (value === '') {
                continue;
            }
            
            // Chuyển đổi Date thành ISO string
            if (value instanceof Date) {
                formData.append(key, value.toISOString());
            }
            // Xử lý boolean: chuyển thành string '1'/'0' (backend có thể expect number)
            else if (typeof value === 'boolean') {
                formData.append(key, value ? '1' : '0');
            }
            // Xử lý number: chuyển thành string (FormData chỉ nhận string, backend sẽ parse lại)
            // Lưu ý: bao gồm cả 0 (vì 0 là falsy nhưng là giá trị hợp lệ)
            else if (typeof value === 'number') {
                formData.append(key, value.toString());
            }
            // Xử lý object/array: stringify thành JSON
            else if (typeof value === 'object' && !Array.isArray(value)) {
                try {
                    formData.append(key, JSON.stringify(value));
                } catch (e) {
                    console.warn(`Cannot stringify field ${key}:`, e);
                }
            } else if (Array.isArray(value)) {
                formData.append(key, JSON.stringify(value));
            }
            // Xử lý string và các giá trị khác
            else {
                formData.append(key, value);
            }
        }
    }
    
    return { data: formData, isFormData: true };
};

const convertHTTPResponseToREST = (response, type, resource, params) => {
    const { data } = response;
    
    switch (type) {
        case 'GET_LIST':
            return {
                data: data.data,
                total: data.total || data.data.length,
            };
        case 'GET_ONE':
            // Transform nested category object thành categoryId cho posts
            if (resource === 'posts' && data.category && data.category.id) {
                return {
                    data: {
                        ...data,
                        categoryId: data.category.id,
                    },
                };
            }
            // Transform nested objects thành IDs cho comments
            if (resource === 'comments') {
                const transformedData = { ...data };
                if (data.post && data.post.id) {
                    transformedData.postId = data.post.id;
                }
                if (data.user && data.user.id) {
                    transformedData.userId = data.user.id;
                }
                if (data.parent && data.parent.id) {
                    transformedData.parentId = data.parent.id;
                }
                return {
                    data: transformedData,
                };
            }
            return {
                data: data,
            };
        case 'CREATE':
            return {
                data: { ...params.data, id: data.id },
            };
        case 'UPDATE':
            return {
                data: { ...params.data, id: params.id },
            };
        case 'DELETE':
            return {
                data: { id: params.id },
            };
        case 'DELETE_MANY':
            return {
                data: params.ids,
            };
        default:
            return { data };
    }
};

const dataProvider = {
    getList: (resource, params) => {
        const { page, perPage } = params.pagination;
        const { field, order } = params.sort;
        const query = {
            page,
            limit: perPage,
            keyword: params.filter.q || '',
            ...params.filter,
        };
        
        const queryStringParam = stringify(query);
        return requestApi(`/${resource}?${queryStringParam}`, 'GET', [])
            .then(response => convertHTTPResponseToREST(response, 'GET_LIST', resource, params));
    },

    getOne: (resource, params) =>
        requestApi(`/${resource}/${params.id}`, 'GET', [])
            .then(response => convertHTTPResponseToREST(response, 'GET_ONE', resource, params)),

    getMany: (resource, params) => {
        const query = {
            ids: params.ids.join(','),
        };
        const queryStringParam = stringify(query);
        return requestApi(`/${resource}?${queryStringParam}`, 'GET', [])
            .then(response => convertHTTPResponseToREST(response, 'GET_LIST', resource, params));
    },

    getManyReference: (resource, params) => {
        const { page, perPage } = params.pagination;
        const { field, order } = params.sort;
        const query = {
            page,
            limit: perPage,
            [params.target]: params.id,
            ...params.filter,
        };
        const queryStringParam = stringify(query);
        return requestApi(`/${resource}?${queryStringParam}`, 'GET', [])
            .then(response => convertHTTPResponseToREST(response, 'GET_LIST', resource, params));
    },

    create: (resource, params) => {
        const { data, isFormData } = transformDataForUpload(params.data);
        const contentType = isFormData ? 'multipart/form-data' : 'application/json';
        
        // Log data trước khi gửi
        console.log('=== CREATE REQUEST ===');
        console.log('Resource:', resource);
        console.log('Is FormData:', isFormData);
        console.log('Content-Type:', contentType);
        console.log('Original data:', params.data);
        if (isFormData) {
            console.log('FormData entries:');
            for (let pair of data.entries()) {
                console.log(`  ${pair[0]}:`, pair[1]);
            }
        } else {
            console.log('JSON data:', data);
        }
        console.log('====================');
        
        return requestApi(`/${resource}/create`, 'POST', data, 'json', contentType)
            .then(response => convertHTTPResponseToREST(response, 'CREATE', resource, params));
    },

    update: (resource, params) => {
        const { data, isFormData } = transformDataForUpload(params.data);
        const contentType = isFormData ? 'multipart/form-data' : 'application/json';
        
        // Log data trước khi gửi
        console.log('=== UPDATE REQUEST ===');
        console.log('Resource:', resource);
        console.log('ID:', params.id);
        console.log('Is FormData:', isFormData);
        console.log('Content-Type:', contentType);
        console.log('Original data:', params.data);
        if (isFormData) {
            console.log('FormData entries:');
            for (let pair of data.entries()) {
                console.log(`  ${pair[0]}:`, pair[1]);
            }
        } else {
            console.log('JSON data:', data);
        }
        console.log('====================');
        
        return requestApi(`/${resource}/update/${params.id}`, 'PUT', data, 'json', contentType)
            .then(response => convertHTTPResponseToREST(response, 'UPDATE', resource, params));
    },

    updateMany: (resource, params) => {
        const promises = params.ids.map(id =>
            requestApi(`/${resource}/${id}`, 'PUT', params.data)
        );
        return Promise.all(promises).then(() => ({ data: params.ids }));
    },

    delete: (resource, params) =>
        requestApi(`/${resource}/delete/${params.id}`, 'DELETE', [])
            .then(response => {
                // Kiểm tra response thành công (status 200)
                const responseData = response?.data;
                
                // Kiểm tra thành công: có affected và affected > 0
                if (responseData && responseData.affected !== undefined) {
                    if (responseData.affected > 0) {
                        // Thành công: có affected > 0 (bỏ qua message vì đây là thông báo thành công)
                        return convertHTTPResponseToREST(response, 'DELETE', resource, params);
                    } else {
                        // Lỗi: affected = 0 (không xóa được)
                        const error = new Error(responseData.message || 'Không thể xóa. Bản ghi không tồn tại hoặc đã bị xóa.');
                        error.statusCode = responseData.statusCode || 400;
                        throw error;
                    }
                }
                
                // Kiểm tra có raw (thành công)
                if (responseData && responseData.raw !== undefined) {
                    return convertHTTPResponseToREST(response, 'DELETE', resource, params);
                }
                
                // Nếu có message nhưng không có affected/raw → có thể là lỗi
                if (responseData && responseData.message && responseData.statusCode >= 400) {
                    const error = new Error(responseData.message);
                    error.statusCode = responseData.statusCode || 400;
                    throw error;
                }
                
                // Trường hợp mặc định (thành công)
                return convertHTTPResponseToREST(response, 'DELETE', resource, params);
            })
            .catch(error => {
                // Ưu tiên: Lấy message từ API response (khi API trả về status 400/500)
                if (error.response?.data?.message) {
                    const apiError = new Error(error.response.data.message);
                    apiError.statusCode = error.response.data.statusCode || error.response.status || 400;
                    throw apiError;
                }
                
                // Nếu error đã là Error object với message (từ throw trong .then())
                if (error.message && error instanceof Error && !error.response) {
                    throw error;
                }
                
                // Lỗi mặc định
                throw new Error(error.message || 'Không thể xóa. Vui lòng thử lại.');
            }),

    deleteMany: (resource, params) => {
        const query = {
            ids: params.ids.join(','),
        };
        const queryStringParam = stringify(query);
        return requestApi(`/${resource}/multi-delete?${queryStringParam}`, 'DELETE', [])
            .then(response => {
                // Kiểm tra response thành công (status 200)
                const responseData = response?.data;
                
                // Kiểm tra thành công: có affected và affected > 0
                if (responseData && responseData.affected !== undefined) {
                    if (responseData.affected > 0) {
                        // Thành công: có affected > 0 (bỏ qua message vì đây là thông báo thành công)
                        return convertHTTPResponseToREST(response, 'DELETE_MANY', resource, params);
                    } else {
                        // Lỗi: affected = 0 (không xóa được gì)
                        const error = new Error(responseData.message || 'Không thể xóa. Không có bản ghi nào được xóa.');
                        error.statusCode = responseData.statusCode || 400;
                        throw error;
                    }
                }
                
                // Kiểm tra có raw (thành công)
                if (responseData && responseData.raw !== undefined) {
                    return convertHTTPResponseToREST(response, 'DELETE_MANY', resource, params);
                }
                
                // Nếu có message nhưng không có affected/raw → có thể là lỗi
                if (responseData && responseData.message && responseData.statusCode >= 400) {
                    const error = new Error(responseData.message);
                    error.statusCode = responseData.statusCode || 400;
                    throw error;
                }
                
                // Trường hợp mặc định (thành công)
                return convertHTTPResponseToREST(response, 'DELETE_MANY', resource, params);
            })
            .catch(error => {
                // Ưu tiên: Lấy message từ API response (khi API trả về status 400/500)
                if (error.response?.data?.message) {
                    const apiError = new Error(error.response.data.message);
                    apiError.statusCode = error.response.data.statusCode || error.response.status || 400;
                    throw apiError;
                }
                
                // Nếu error đã là Error object với message (từ throw trong .then())
                if (error.message && error instanceof Error && !error.response) {
                    throw error;
                }
                
                // Lỗi mặc định
                throw new Error(error.message || 'Không thể xóa. Vui lòng thử lại.');
            })
    },
};

export default dataProvider;

