import React from 'react';
import { 
    Grid, 
    Box, 
    Typography, 
    Button,
    Chip
} from '@mui/material';

import {
    List,
    Datagrid,
    TextField,
    EmailField,
    DateField,
    Edit,
    SimpleForm,
    TextInput,
    Create,
    EditButton,
    DeleteButton,
    Show,
    SimpleShowLayout,
    Filter,
    SearchInput,
    required,
    email,
    Toolbar,
    SaveButton,
    useResourceContext,
    FunctionField,
    SelectInput,
    BooleanInput,
} from 'react-admin';
import { useNavigate } from 'react-router-dom';
import GroupIcon from '@mui/icons-material/Group';
import EmptyState from '../components/EmptyState';
import csvExporter from '../helpers/csvExporter';
import VietnamDateField from '../components/VietnamDateField';

const CancelButton = () => {
    const navigate = useNavigate();
    const resource = useResourceContext();
    
    const handleCancel = () => {
        navigate(`/${resource}`);
    };
    
    return (
        <Button
            variant="contained"
            color="error"
            onClick={handleCancel}
            sx={{ ml: 1 }}
        >
            Hủy
        </Button>
    );
};

const UserFilter = (props) => (
    <Filter {...props}>
        <SearchInput source="q" placeholder="Tìm kiếm tên, email..." alwaysOn />
    </Filter>
);

const UserFormContent = ({ mode = 'edit' }) => (
    <Grid container spacing={2}>
        {/* CỘT CHÍNH: Thông tin người dùng */}
        <Grid item xs={12} md={8}>
            <Box p={2} border="1px solid #eee" borderRadius={1}>
                <Typography variant="h6" gutterBottom>Thông tin cá nhân</Typography>
                <TextInput 
                    source="fullName" 
                    label="Họ và tên" 
                    fullWidth 
                    validate={required()} 
                />
                <Box height={2} />
                <TextInput 
                    source="displayName" 
                    label="Tên hiển thị" 
                    fullWidth 
                    validate={required()} 
                />
                <Box height={2} />
                <TextInput 
                    source="email" 
                    label="Email" 
                    fullWidth 
                    validate={[required(), email()]} 
                />
            </Box>
        </Grid>

        {/* CỘT PHỤ: Bảo mật & Quyền */}
        <Grid item xs={12} md={4}>
            {mode === 'create' && (
                <Box p={2} border="1px solid #eee" borderRadius={1} mb={2}>
                    <Typography variant="h6" gutterBottom>Bảo mật</Typography>
                    <TextInput 
                        source="password" 
                        label="Mật khẩu" 
                        type="password" 
                        fullWidth 
                        validate={required()}
                    />
                </Box>
            )}
            <Box p={2} border="1px solid #eee" borderRadius={1}>
                <Typography variant="h6" gutterBottom>Quyền & Trạng thái</Typography>
                <SelectInput 
                    source="utility" 
                    label="Vai trò" 
                    choices={[
                        { id: 'user', name: 'Người dùng' },
                        { id: 'admin', name: 'Quản trị viên' }
                    ]}
                    fullWidth 
                    validate={required()}
                />
                <Box height={2} />
                <BooleanInput 
                    source="status" 
                    label="Kích hoạt" 
                    fullWidth
                />
            </Box>
        </Grid>
    </Grid>
);

// --- PHẦN 3: CÁC VIEW (LIST, EDIT, CREATE, SHOW) ---

export const UserList = (props) => (
    <List 
        {...props} 
        filters={<UserFilter />}
        exporter={csvExporter}
        sort={{ field: 'createdAt', order: 'DESC' }}
        empty={
            <EmptyState
                title="Chưa có người dùng"
                description="Hãy tạo người dùng đầu tiên cho hệ thống."
                icon={<GroupIcon sx={{ fontSize: 80 }} />}
            />
        }
    >
        <Datagrid rowClick="edit" sx={{ '& .column-email': { fontWeight: 'bold' } }}>
            <TextField source="id" label="ID" />
            <TextField source="fullName" label="Họ và tên" />
            <TextField source="displayName" label="Tên hiển thị" />
            <EmailField source="email" label="Email" />
            <FunctionField 
                label="Vai trò" 
                render={(record) => {
                    const utility = record?.utility;
                    if (utility === 'admin') {
                        return 'Quản trị viên';
                    } else if (utility === 'user') {
                        return 'Người dùng';
                    }
                    return '-';
                }}
            />
            <FunctionField 
                label="Trạng thái" 
                render={(record) => {
                    const status = record?.status;
                    if (status === 1 || status === true) {
                        return (
                            <Chip 
                                label="Đã kích hoạt" 
                                color="success" 
                                size="small"
                                sx={{ fontWeight: 600 }}
                            />
                        );
                    } else if (status === 0 || status === false) {
                        return (
                            <Chip 
                                label="Chưa kích hoạt" 
                                color="default" 
                                size="small"
                                sx={{ fontWeight: 600 }}
                            />
                        );
                    }
                    return '-';
                }}
            />
            <VietnamDateField source="createdAt" label="Ngày tạo" showTime />
            <VietnamDateField source="updatedAt" label="Ngày cập nhật" showTime />
            <EditButton label="" />
            <DeleteButton label="" />
        </Datagrid>
    </List>
);

export const UserEdit = (props) => {
    // Transform data trước khi submit: loại bỏ password nếu rỗng hoặc không có
    const transform = (data) => {
        const transformedData = { ...data };
        
        // Loại bỏ password nếu rỗng hoặc không có (không gửi password khi update)
        if (!transformedData.password || transformedData.password.trim() === '') {
            delete transformedData.password;
        }
        
        return transformedData;
    };

    return (
        <Edit {...props}>
            <SimpleForm 
                toolbar={<Toolbar><SaveButton /><CancelButton /></Toolbar>}
                transform={transform}
            >
                <UserFormContent mode="edit" />
            </SimpleForm>
        </Edit>
    );
};

export const UserCreate = (props) => (
    <Create {...props} redirect="list">
        <SimpleForm toolbar={<Toolbar><SaveButton /><CancelButton /></Toolbar>}>
            <UserFormContent mode="create" />
        </SimpleForm>
    </Create>
);

export const UserShow = (props) => (
    <Show {...props}>
        <SimpleShowLayout>
            <TextField source="id" label="ID" />
            <TextField source="fullName" label="Họ và tên" />
            <TextField source="displayName" label="Tên hiển thị" />
            <EmailField source="email" label="Email" />
            <FunctionField 
                label="Vai trò" 
                render={(record) => {
                    const utility = record?.utility;
                    if (utility === 'admin') {
                        return 'Quản trị viên';
                    } else if (utility === 'user') {
                        return 'Người dùng';
                    }
                    return '-';
                }}
            />
            <FunctionField 
                label="Trạng thái" 
                render={(record) => {
                    const status = record?.status;
                    if (status === 1 || status === true) {
                        return (
                            <Chip 
                                label="Đã kích hoạt" 
                                color="success" 
                                size="small"
                                sx={{ fontWeight: 600 }}
                            />
                        );
                    } else if (status === 0 || status === false) {
                        return (
                            <Chip 
                                label="Chưa kích hoạt" 
                                color="default" 
                                size="small"
                                sx={{ fontWeight: 600 }}
                            />
                        );
                    }
                    return '-';
                }}
            />
            <VietnamDateField source="createdAt" label="Ngày tạo" showTime />
            <VietnamDateField source="updatedAt" label="Ngày cập nhật" showTime />
        </SimpleShowLayout>
    </Show>
);