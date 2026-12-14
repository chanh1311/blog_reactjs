import React from 'react';
import { Admin, Resource } from 'react-admin';
import { lightTheme, darkTheme } from './theme/theme'; // Import theme đã tách
import MyLayout from './layouts/MyLayout';
 // Import Layout đã tách
import dataProvider from './dataProvider';
import authProvider from './authProvider';
import MyLoginPage from './components/MyLoginPage';
import Dashboard from './components/DashboardNew';
import i18nProvider from './language/i18nProvider';
// Resources
import { UserList, UserShow, UserEdit, UserCreate } from './resources/Users';
import { PostList, PostShow, PostEdit, PostCreate } from './resources/Posts';
import { CategoryList, CategoryShow, CategoryEdit, CategoryCreate } from './resources/Categories';
import { CommentList, CommentShow, CommentEdit, CommentCreate } from './resources/Comments';

// Icon cho Resource (hiển thị ở Breadcrumb hoặc Menu mobile)
import GroupIcon from '@mui/icons-material/Group';
import ArticleIcon from '@mui/icons-material/Article';
import CategoryIcon from '@mui/icons-material/Category';
import CommentIcon from '@mui/icons-material/Comment';

const App = () => (
    <Admin
        title="Blog Admin Pro"
        dataProvider={dataProvider}
        authProvider={authProvider}
        dashboard={Dashboard}
        loginPage={MyLoginPage}
        i18nProvider={i18nProvider} // Truyền vào đây
        layout={MyLayout}
        
        // Cấu hình Theme chuẩn
        theme={lightTheme}
        darkTheme={darkTheme}
        defaultTheme="light"
    >
        <Resource
            name="users"
            list={UserList}
            show={UserShow}
            edit={UserEdit}
            create={UserCreate}
            icon={GroupIcon}
            options={{ label: 'Người dùng' }}
        />
        <Resource
            name="posts"
            list={PostList}
            show={PostShow}
            edit={PostEdit}
            create={PostCreate}
            icon={ArticleIcon}
            options={{ label: 'Bài viết' }}
        />
        <Resource
            name="categories"
            list={CategoryList}
            show={CategoryShow}
            edit={CategoryEdit}
            create={CategoryCreate}
            icon={CategoryIcon}
            options={{ label: 'Danh mục' }}
        />
        <Resource
            name="comments"
            list={CommentList}
            show={CommentShow}
            edit={CommentEdit}
            create={CommentCreate}
            icon={CommentIcon}
            options={{ label: 'Bình luận' }}
        />
    </Admin>
);

export default App;