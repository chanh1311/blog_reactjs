import React from 'react';
import { Box, Typography, Paper } from '@mui/material';

/**
 * Component hiển thị khi danh sách trống
 * Đồng bộ style và UX cho tất cả các trang
 * @param {string} title - Tiêu đề (optional, mặc định: "Chưa có dữ liệu")
 * @param {string} description - Mô tả (optional)
 * @param {ReactNode} icon - Icon hiển thị (optional)
 */
const EmptyState = ({ 
    title = 'Chưa có dữ liệu', 
    description = 'Hiện tại chưa có dữ liệu nào. Hãy tạo mới để bắt đầu.',
    icon = null 
}) => {
    return (
        <Box
            sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                minHeight: '400px',
                padding: { xs: 3, sm: 4 },
                width: '100%',
            }}
        >
            <Paper
                elevation={0}
                sx={{
                    p: { xs: 3, sm: 4 },
                    textAlign: 'center',
                    maxWidth: 500,
                    width: '100%',
                    backgroundColor: 'transparent',
                    animation: 'fadeIn 0.5s ease-in',
                    '@keyframes fadeIn': {
                        from: {
                            opacity: 0,
                            transform: 'translateY(-20px)',
                        },
                        to: {
                            opacity: 1,
                            transform: 'translateY(0)',
                        },
                    },
                }}
            >
                {icon && (
                    <Box
                        sx={{
                            display: 'flex',
                            justifyContent: 'center',
                            mb: 3,
                            '& svg': {
                                fontSize: { xs: 64, sm: 80 },
                                color: 'text.secondary',
                                opacity: 0.4,
                                animation: 'pulse 2s ease-in-out infinite',
                                '@keyframes pulse': {
                                    '0%, 100%': {
                                        opacity: 0.4,
                                    },
                                    '50%': {
                                        opacity: 0.6,
                                    },
                                },
                            },
                        }}
                    >
                        {icon}
                    </Box>
                )}
                
                <Typography
                    variant="h5"
                    component="h2"
                    gutterBottom
                    sx={{
                        color: 'text.primary',
                        fontWeight: 600,
                        mb: 1.5,
                        fontSize: { xs: '1.25rem', sm: '1.5rem' },
                    }}
                >
                    {title}
                </Typography>
                
                <Typography
                    variant="body1"
                    color="text.secondary"
                    sx={{
                        maxWidth: 400,
                        mx: 'auto',
                        lineHeight: 1.6,
                        fontSize: { xs: '0.875rem', sm: '1rem' },
                    }}
                >
                    {description}
                </Typography>
            </Paper>
        </Box>
    );
};

export default EmptyState;

