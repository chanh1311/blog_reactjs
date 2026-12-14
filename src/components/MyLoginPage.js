import React, { useState } from 'react';
import { 
  TextField, 
  Button, 
  Box, 
  Typography, 
  Container, 
  Paper, 
  InputAdornment, 
  IconButton,
  CircularProgress
} from '@mui/material';
import { Visibility, VisibilityOff, Login } from '@mui/icons-material';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useLogin, useNotify } from 'react-admin';

// 1. Định nghĩa luật Validation (Schema)
const schema = yup.object({
  email: yup
    .string()
    .required('Vui lòng nhập Email')
    .email('Định dạng Email không hợp lệ'),
  password: yup
    .string()
    .required('Vui lòng nhập mật khẩu')
    .min(6, 'Mật khẩu phải có ít nhất 6 ký tự'),
}).required();

const MyLoginPage = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const login = useLogin(); // React Admin hook để xử lý login
  const notify = useNotify(); // React Admin hook để hiển thị thông báo

  // 2. Cấu hình React Hook Form
  const { 
    register, 
    handleSubmit, 
    formState: { errors } 
  } = useForm({
    resolver: yupResolver(schema),
    mode: 'onChange' // Validate ngay khi người dùng gõ
  });

  // 3. Xử lý Submit - Sử dụng React Admin useLogin hook
  // Best practice: Để authProvider xử lý tất cả logic login (gọi API, lưu token)
  const onSubmit = async (data) => {
    setLoading(true);
    try {
      // useLogin() sẽ tự động gọi authProvider.login()
      // authProvider.login() sẽ xử lý: gọi API, lưu token, và trả về kết quả
      await login({ email: data.email, password: data.password }, '/');
      
      // Nếu login thành công, useLogin() đã tự động redirect
      notify('Đăng nhập thành công', { type: 'success' });
    } catch (error) {
      console.error('Login error:', error);
      
      // Xử lý lỗi từ authProvider.login()
      // authProvider đã xử lý và trả về error message
      const errorMessage = typeof error === 'string' 
        ? error 
        : error?.message || 'Đăng nhập thất bại. Vui lòng kiểm tra lại thông tin.';
      
      notify(errorMessage, { type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleClickShowPassword = () => setShowPassword((show) => !show);

  return (
    <Container component="main" maxWidth="xs">
      <Box
        sx={{
          marginTop: 8,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        {/* Khung Paper tạo độ nổi cho form */}
        <Paper 
          elevation={6} 
          sx={{ 
            p: 4, 
            display: 'flex', 
            flexDirection: 'column', 
            alignItems: 'center', 
            width: '100%',
            borderRadius: 2
          }}
        >
          <Typography component="h1" variant="h5" sx={{ fontWeight: 'bold', mb: 2, color: '#1976d2' }}>
            ĐĂNG NHẬP
          </Typography>

          <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate sx={{ mt: 1, width: '100%' }}>
            
            {/* Input Email */}
            <TextField
              margin="normal"
              fullWidth
              id="email"
              label="Địa chỉ Email"
              autoComplete="email"
              autoFocus
              // Kết nối với React Hook Form
              {...register("email")}
              // Hiển thị lỗi chuẩn MUI
              error={!!errors.email}
              helperText={errors.email?.message}
            />

            {/* Input Password */}
            <TextField
            // THÊM ĐOẠN NÀY ĐỂ TẮT ICON MẶC ĐỊNH
            sx={{
              '& input::-ms-reveal': { display: 'none' },
              '& input::-ms-clear': { display: 'none' }
            }}
              margin="normal"
              fullWidth
              label="Mật khẩu"
              type={showPassword ? 'text' : 'password'}
              id="password"
              autoComplete="current-password"
              {...register("password")}
              error={!!errors.password}
              helperText={errors.password?.message}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      aria-label="toggle password visibility"
                      onClick={handleClickShowPassword}
                      edge="end"
                    >
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />

            {/* Nút Submit */}
            <Button
              type="submit"
              fullWidth
              variant="contained"
              disabled={loading}
              sx={{ mt: 3, mb: 2, py: 1.5, fontWeight: 'bold', fontSize: '1rem' }}
              startIcon={!loading && <Login />}
            >
              {loading ? <CircularProgress size={24} color="inherit" /> : "Đăng nhập"}
            </Button>

            {/* Link quên mật khẩu/đăng ký (Optional) */}
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 1 }}>
               <Typography variant="body2" color="primary" sx={{ cursor: 'pointer', '&:hover': { textDecoration: 'underline' } }}>
                 Quên mật khẩu?
               </Typography>
               <Typography variant="body2" color="primary" sx={{ cursor: 'pointer', '&:hover': { textDecoration: 'underline' } }}>
                 Đăng ký ngay
               </Typography>
            </Box>

          </Box>
        </Paper>
      </Box>
    </Container>
  );
};

export default MyLoginPage;