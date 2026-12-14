import requestApi from './helpers/api';

const authProvider = {
    login: ({ email, password }) => {
        // Kiểm tra token đã có trong localStorage chưa
        // Nếu đã có token (đã login trước đó), kiểm tra role trước
        const existingToken = localStorage.getItem('access_token');
        if (existingToken) {
            // Ưu tiên kiểm tra role từ localStorage (từ API response)
            const userInfoStr = localStorage.getItem('user_info');
            if (userInfoStr) {
                try {
                    const userInfo = JSON.parse(userInfoStr);
                    // Nếu role là admin, resolve ngay để tránh gọi API 2 lần
                    if (userInfo.role === 'admin') {
                        return Promise.resolve();
                    } else {
                        // Role không phải admin, xóa tất cả và gọi API login lại
                        localStorage.removeItem('access_token');
                        localStorage.removeItem('refresh_token');
                        localStorage.removeItem('user_info');
                    }
                } catch (error) {
                    // user_info không hợp lệ, xóa và gọi API login lại
                    localStorage.removeItem('access_token');
                    localStorage.removeItem('refresh_token');
                    localStorage.removeItem('user_info');
                }
            } else {
                // Không có user_info (có thể bị mất), xóa token và gọi API login lại
                localStorage.removeItem('access_token');
                localStorage.removeItem('refresh_token');
            }
        }

        // Nếu chưa có token, gọi API để login
        return requestApi('/auth/login', 'POST', { email, password })
            .then(response => {
                // Cấu trúc response mới: { access_token, refresh_token, user: { id, email, firstName, lastName, role, avatar } }
                if (response.data && response.data.access_token && response.data.user) {
                    const { access_token, refresh_token, user } = response.data;
                    
                    // Kiểm tra role từ response - chỉ cho phép admin
                    if (user.role !== 'admin') {
                        // User không phải admin, không lưu token và reject
                        return Promise.reject('Bạn không có quyền truy cập. Chỉ quản trị viên mới được phép đăng nhập.');
                    }
                    
                    // Lưu tokens vào localStorage
                    localStorage.setItem('access_token', access_token);
                    if (refresh_token) {
                        localStorage.setItem('refresh_token', refresh_token);
                    }
                    
                    // Lưu thông tin user vào localStorage để dùng sau (optional, để tránh decode JWT)
                    localStorage.setItem('user_info', JSON.stringify({
                        id: user.id,
                        email: user.email,
                        firstName: user.firstName,
                        lastName: user.lastName,
                        role: user.role,
                        avatar: user.avatar,
                    }));
                    
                    return Promise.resolve();
                } else {
                    return Promise.reject('Phản hồi từ server không hợp lệ');
                }
            })
            .catch(error => {
                console.error('Login error:', error);
                
                // Nếu error là string (từ Promise.reject trong .then()), dùng luôn
                if (typeof error === 'string') {
                    return Promise.reject(error);
                }
                
                // Nếu error là object từ API hoặc axios
                const errorMessage = error.response?.data?.message || 
                                   error.message || 
                                   'Authentication failed, please retry';
                return Promise.reject(errorMessage);
            });
    },

    logout: () => {
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        localStorage.removeItem('user_info'); // Xóa thông tin user
        return Promise.resolve();
    },

    checkAuth: () => {
        const token = localStorage.getItem('access_token');
        if (!token) {
            return Promise.reject();
        }
        
        // Kiểm tra token có hợp lệ không (chưa hết hạn) và role
        try {
            // Kiểm tra role từ user_info (từ API response) - không cần decode JWT
            const userInfoStr = localStorage.getItem('user_info');
            if (userInfoStr) {
                const userInfo = JSON.parse(userInfoStr);
                // Kiểm tra role - chỉ cho phép admin
                if (userInfo.role !== 'admin') {
                    // User không phải admin, xóa tất cả và reject
                    localStorage.removeItem('access_token');
                    localStorage.removeItem('refresh_token');
                    localStorage.removeItem('user_info');
                    return Promise.reject();
                }
            } else {
                // Không có user_info (có thể bị mất), reject để user phải login lại
                localStorage.removeItem('access_token');
                localStorage.removeItem('refresh_token');
                return Promise.reject();
            }
            
            // Chỉ decode JWT để kiểm tra token hết hạn (exp) - không lấy thông tin user
            const payload = JSON.parse(atob(token.split('.')[1]));
            const exp = payload.exp;
            if (exp) {
                const currentTime = Math.floor(Date.now() / 1000);
                if (currentTime >= exp) {
                    // Token đã hết hạn
                    localStorage.removeItem('access_token');
                    localStorage.removeItem('refresh_token');
                    localStorage.removeItem('user_info');
                    return Promise.reject();
                }
            }
            
            return Promise.resolve();
        } catch (error) {
            // Token không hợp lệ (không decode được)
            localStorage.removeItem('access_token');
            localStorage.removeItem('refresh_token');
            localStorage.removeItem('user_info');
            return Promise.reject();
        }
    },

    checkError: (error) => {
        const status = error.status;
        // 401: Unauthorized - Token không hợp lệ hoặc đã hết hạn, cần đăng nhập lại
        if (status === 401) {
            localStorage.removeItem('access_token');
            localStorage.removeItem('refresh_token');
            return Promise.reject();
        }
        // 403: Forbidden - User đã đăng nhập nhưng không có quyền truy cập
        // Không xóa token, chỉ resolve để React Admin xử lý lỗi một cách graceful
        if (status === 403) {
            return Promise.resolve();
        }
        return Promise.resolve();
    },

    getIdentity: () => {
        try {
            // Lấy từ user_info (từ API response) - không cần decode JWT
            const userInfoStr = localStorage.getItem('user_info');
            if (!userInfoStr) {
                return Promise.reject();
            }
            
            const userInfo = JSON.parse(userInfoStr);
            return Promise.resolve({
                id: userInfo.id,
                fullName: `${userInfo.firstName || ''} ${userInfo.lastName || ''}`.trim() || userInfo.email,
                avatar: userInfo.avatar,
            });
        } catch (error) {
            return Promise.reject();
        }
    },

    getPermissions: () => {
        try {
            // Lấy từ user_info (từ API response) - không cần decode JWT
            const userInfoStr = localStorage.getItem('user_info');
            if (!userInfoStr) {
                return Promise.resolve(null);
            }
            
            const userInfo = JSON.parse(userInfoStr);
            return Promise.resolve(userInfo.role || 'user');
        } catch (error) {
            console.error('Error getting permissions:', error);
            return Promise.resolve('user');
        }
    },
};

export default authProvider;

