import axios from 'axios';

export default function requestApi(endpoint, method, body=[], responseType= 'json', contentType) {
    const baseURL = process.env.REACT_APP_API_URL || 'http://localhost:9999';
 
    // Không set Content-Type cho FormData, browser sẽ tự động set với boundary
    const isFormData = body instanceof FormData;
    const headers = {
        'Accept': responseType === 'blob' ? 'application/octet-stream' : 'application/json',
    };
    
    // Chỉ set Content-Type nếu không phải FormData
    if (!isFormData) {
        headers['Content-Type'] = contentType || 'application/json';
    }
    
    const instance = axios.create({
        headers: headers,
    });

    instance.interceptors.request.use(
        config => {
            const token = localStorage.getItem('access_token');
            if (token) {
                config.headers['Authorization'] = `Bearer ${token}`;
            }
            return config;
        },
        error => {
            return Promise.reject(error);
        }
    );

    instance.interceptors.response.use(
        response => {
            return response;
        },
        async(error) => {
            // Thêm cơ chế ngăn chặn vòng lặp vô tận khi request sai
            if(error.response && error.response.status === 419) {
                try {
                    const configOriginal = error.config;
                    const refreshToken = localStorage.getItem('refresh_token');
                    const refreshResponse = await instance.post(`${baseURL}/auth/refresh-token`, {'refresh_token': refreshToken});
                   
                    const {access_token, refresh_token} = refreshResponse.data;
                    localStorage.setItem('access_token', access_token);
                    localStorage.setItem('refresh_token', refresh_token);
                    configOriginal.headers['Authorization'] = `Bearer ${access_token}`;
                    
                    return instance(configOriginal);
                } catch (error) {
                    if(error.response && error.response.status === 400) {
                        localStorage.removeItem('access_token');
                        localStorage.removeItem('refresh_token');
                        window.location.href = '/login'; 
                    }
                    return Promise.reject(error);
                }
            }
            return Promise.reject(error);
        }
    );

    return instance.request({
        method: method,
        url: `${baseURL}${endpoint}`,
        data: body,
        responseType: responseType,
    }).then(response => {
        // Xử lý CSV response với UTF-8 BOM nếu cần
        if (responseType === 'blob' && response.headers['content-type']?.includes('csv')) {
            // Đảm bảo response data là Blob với encoding UTF-8
            if (response.data instanceof Blob) {
                return response;
            }
        }
        return response;
    });
}