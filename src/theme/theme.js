import { defaultTheme } from 'react-admin';

// Định nghĩa palette màu (giữ nguyên phong cách Tailwind colors bạn đã chọn)
const palette = {
    primary: { main: '#2563eb', light: '#60a5fa', dark: '#1e40af', contrastText: '#ffffff' },
    secondary: { main: '#7c3aed', light: '#a78bfa', dark: '#5b21b6', contrastText: '#ffffff' },
    success: { main: '#10b981', light: '#34d399', dark: '#059669' },
    error: { main: '#ef4444', light: '#f87171', dark: '#dc2626' },
    warning: { main: '#f59e0b', light: '#fbbf24', dark: '#d97706' },
    info: { main: '#3b82f6', light: '#60a5fa', dark: '#2563eb' },
};

// Typography chuẩn
const typography = {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h1: { fontWeight: 700 },
    h2: { fontWeight: 600 },
    h3: { fontWeight: 600 },
    h4: { fontWeight: 600 },
    h5: { fontWeight: 600 },
    button: { textTransform: 'none', fontWeight: 600 },
};

// Component overrides để giao diện đẹp hơn
const components = {
    MuiButton: {
        styleOverrides: {
            root: {
                borderRadius: 8,
                boxShadow: 'none',
                '&:hover': { boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' },
            },
        },
    },
    MuiCard: {
        styleOverrides: {
            root: {
                borderRadius: 12,
                boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
            },
        },
    },
    MuiPaper: {
        styleOverrides: {
            elevation1: { boxShadow: 'none' },
            root: {
                backgroundImage: 'none', // Xóa hiệu ứng overlay mặc định của MUI ở dark mode
            },
        },
    },
    MuiTextField: {
        styleOverrides: {
            root: {
                '& .MuiOutlinedInput-root': {
                    borderRadius: 8,
                },
            },
        },
    },
    MuiAppBar: {
        styleOverrides: {
            root: {
                boxShadow: 'none',
                borderBottom: '1px solid',
                backdropFilter: 'blur(8px)', // Hiệu ứng kính mờ
            },
        },
    },
    MuiTableCell: {
        styleOverrides: {
            root: {
                borderBottom: '1px dashed', // Đường kẻ nét đứt hiện đại
                padding: '16px',
            },
            head: {
                fontWeight: 700,
            },
        },
    },
};

// Light Theme
export const lightTheme = {
    ...defaultTheme,
    palette: {
        mode: 'light',
        ...palette,
        background: { default: '#f8fafc', paper: '#ffffff' },
        text: { primary: '#1e293b', secondary: '#64748b' },
    },
    typography,
    components: {
        ...components,
        MuiAppBar: {
            styleOverrides: {
                root: {
                    ...components.MuiAppBar.styleOverrides.root,
                    backgroundColor: 'rgba(255, 255, 255, 0.8)',
                    color: '#1e293b',
                    borderColor: '#e2e8f0',
                },
            },
        },
        MuiTableCell: {
            styleOverrides: {
                ...components.MuiTableCell.styleOverrides,
                root: { ...components.MuiTableCell.styleOverrides.root, borderColor: '#e2e8f0' },
            },
        }
    },
};

// Dark Theme
export const darkTheme = {
    ...defaultTheme,
    palette: {
        mode: 'dark',
        ...palette,
        primary: { main: '#90caf9' }, // Điều chỉnh màu primary cho dark mode dễ nhìn hơn
        background: { default: '#0f172a', paper: '#1e293b' },
        text: { primary: '#f1f5f9', secondary: '#94a3b8' },
    },
    typography,
    components: {
        ...components,
        MuiAppBar: {
            styleOverrides: {
                root: {
                    ...components.MuiAppBar.styleOverrides.root,
                    backgroundColor: 'rgba(30, 41, 59, 0.8)',
                    color: '#f1f5f9',
                    borderColor: '#334155',
                },
            },
        },
        MuiTableCell: {
            styleOverrides: {
                ...components.MuiTableCell.styleOverrides,
                root: { ...components.MuiTableCell.styleOverrides.root, borderColor: '#334155' },
            },
        }
    },
};