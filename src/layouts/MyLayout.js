import React from 'react';
import { Layout, AppBar, UserMenu, MenuItemLink, ToggleThemeButton, Sidebar, Menu, useLogout } from 'react-admin';
import { Box, Typography, MenuItem, ListItemIcon, ListItemText } from '@mui/material';
import SettingsIcon from '@mui/icons-material/Settings';
import PersonIcon from '@mui/icons-material/Person';
import LogoutIcon from '@mui/icons-material/Logout';
import ArticleIcon from '@mui/icons-material/Article';
import GroupIcon from '@mui/icons-material/Group';
import DashboardIcon from '@mui/icons-material/Dashboard';
import CategoryIcon from '@mui/icons-material/Category';
import CommentIcon from '@mui/icons-material/Comment';
import { LocalesMenuButton } from 'react-admin'; // Thêm import này

// Custom User Menu
const MyUserMenu = (props) => {
    const logout = useLogout();
    
    const handleLogout = () => {
        logout();
    };

    return (
        <UserMenu {...props}>
            <MenuItemLink to="/profile" primaryText="Hồ sơ cá nhân" leftIcon={<PersonIcon />} />
            <MenuItemLink to="/settings" primaryText="Cài đặt hệ thống" leftIcon={<SettingsIcon />} />
            <MenuItem onClick={handleLogout}>
                <ListItemIcon>
                    <LogoutIcon fontSize="small" />
                </ListItemIcon>
                <ListItemText>Đăng xuất</ListItemText>
            </MenuItem>
        </UserMenu>
    );
};

// Custom App Bar
const MyAppBar = (props) => (
    <AppBar 
        {...props} 
        userMenu={<MyUserMenu />}
        sx={{ 
            "& .RaAppBar-title": {
                flex: 1,
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
                overflow: "hidden",
            }
        }}
    >
        {/* Title Portal sẽ hiển thị tiêu đề trang */}
        <Box flex={1} />
        
        {/* 1. Nút chuyển đổi ngôn ngữ */}
        <LocalesMenuButton 
            languages={[
                { locale: 'vi', name: 'Tiếng Việt' },
                { locale: 'en', name: 'English' }
            ]}
            sx={{ marginRight: 1 }} // Cách nút theme ra một chút cho đẹp
        />
        {/* Nút chuyển đổi giao diện có sẵn của React-Admin */}
    </AppBar>
);

// Custom Menu (Sidebar) - Gom nhóm menu cho gọn gàng
const MyMenu = () => (
    <Menu>
        <Menu.DashboardItem primaryText="Tổng quan" leftIcon={<DashboardIcon />} />
        
        <Typography variant="overline" color="textSecondary" sx={{ px: 2, mt: 2, mb: 1, display: 'block' }}>
            Nội dung
        </Typography>
        <Menu.Item to="/posts" primaryText="Bài viết" leftIcon={<ArticleIcon />} />
        <Menu.Item to="/categories" primaryText="Danh mục" leftIcon={<CategoryIcon />} />
        <Menu.Item to="/comments" primaryText="Bình luận" leftIcon={<CommentIcon />} />
        
        <Typography variant="overline" color="textSecondary" sx={{ px: 2, mt: 2, mb: 1, display: 'block' }}>
            Hệ thống
        </Typography>
        <Menu.Item to="/users" primaryText="Người dùng" leftIcon={<GroupIcon />} />
    </Menu>
);

// Custom Sidebar (tùy chọn width)
const MySidebar = (props) => (
    <Sidebar {...props} size={240} sx={{ "& .MuiPaper-root": { borderRight: "none" } }} />
);

const MyLayout = (props) => (
    <Layout 
        {...props} 
        appBar={MyAppBar} 
        menu={MyMenu} 
        sidebar={MySidebar}
    />
);

export default MyLayout;