import React from 'react';
import { 
    Grid, 
    Typography, 
    Card, 
    CardContent, 
    Stack, 
    Button,
    Chip // Import Chip của MUI
} from '@mui/material';

import {
    List,
    Datagrid,
    TextField,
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
    BooleanInput,
    BooleanField,
    Toolbar,
    SaveButton,
    useResourceContext,
    FunctionField,
} from 'react-admin';
import { useNavigate } from 'react-router-dom';
import CategoryIcon from '@mui/icons-material/Category';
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

const CategoryFilter = (props) => (
    <Filter {...props}>
        <SearchInput source="q" placeholder="Tìm kiếm..." alwaysOn />
    </Filter>
);

// --- PHẦN 2: NỘI DUNG FORM (LAYOUT 2 CỘT) ---

const CategoryFormContent = () => (
    <Grid container spacing={3}>
        {/* CỘT TRÁI (NỘI DUNG) */}
        <Grid item xs={12} md={8}>
            <Stack spacing={3}>
                <Card>
                    <CardContent>
                        <Stack spacing={2}>
                            <Typography variant="h6" color="primary">Thông tin chính</Typography>
                            
                            <TextInput 
                                source="name" 
                                label="Tên danh mục" 
                                fullWidth 
                                validate={required()} 
                                variant="outlined" 
                            />

                            <TextInput 
                                source="description" 
                                label="Mô tả" 
                                multiline 
                                rows={6} 
                                fullWidth 
                                variant="outlined"
                                helperText="Mô tả ngắn gọn về nội dung của danh mục này."
                            />
                        </Stack>
                    </CardContent>
                </Card>
            </Stack>
        </Grid>

        {/* CỘT PHẢI (CẤU HÌNH) */}
        <Grid item xs={12} md={4}>
            <Stack spacing={3}>
                <Card>
                    <CardContent>
                        <Stack spacing={2}>
                            <Typography variant="h6" color="primary">Cấu hình</Typography>
                            <BooleanInput source="status" label="Hiển thị trên Menu" />
                        </Stack>
                    </CardContent>
                </Card>
            </Stack>
        </Grid>
    </Grid>
);

// --- PHẦN 3: CÁC TRANG (LIST, EDIT, CREATE) ---

export const CategoryList = (props) => (
    <List 
        {...props} 
        filters={<CategoryFilter />}
        exporter={csvExporter}
        sort={{ field: 'createdAt', order: 'DESC' }}
        empty={
            <EmptyState
                title="Chưa có danh mục"
                description="Hãy tạo danh mục đầu tiên để tổ chức nội dung."
                icon={<CategoryIcon sx={{ fontSize: 80 }} />}
            />
        }
    >
        <Datagrid rowClick="edit" sx={{ '& .column-name': { fontWeight: 'bold' } }}>
            <TextField source="name" label="Tên danh mục" />
            <TextField source="description" label="Mô tả" />
            <FunctionField 
                label="Trạng thái" 
                render={(record) => {
                    const status = record?.status;
                    if (status === 1 || status === true) {
                        return (
                            <Chip 
                                label="Hiển thị" 
                                color="success" 
                                size="small"
                                sx={{ fontWeight: 600 }}
                            />
                        );
                    } else if (status === 0 || status === false) {
                        return (
                            <Chip 
                                label="Không hiển thị" 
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
            <EditButton label="" />
            <DeleteButton label="" />
        </Datagrid>
    </List>
);

export const CategoryEdit = (props) => (
    <Edit {...props} redirect="list">
        <SimpleForm toolbar={<Toolbar><SaveButton /><CancelButton /></Toolbar>} component="div">
            <CategoryFormContent />
        </SimpleForm>
    </Edit>
);

export const CategoryCreate = (props) => (
    <Create {...props} redirect="list">
        <SimpleForm toolbar={<Toolbar><SaveButton /><CancelButton /></Toolbar>} component="div">
            <CategoryFormContent />
        </SimpleForm>
    </Create>
);

export const CategoryShow = (props) => (
    <Show {...props}>
        <SimpleShowLayout>
            <TextField source="name" label="Tên danh mục" />
            <TextField source="description" label="Mô tả" />
            <FunctionField 
                label="Trạng thái" 
                render={(record) => {
                    const status = record?.status;
                    if (status === 1 || status === true) {
                        return (
                            <Chip 
                                label="Hiển thị" 
                                color="success" 
                                size="small"
                                sx={{ fontWeight: 600 }}
                            />
                        );
                    } else if (status === 0 || status === false) {
                        return (
                            <Chip 
                                label="Không hiển thị" 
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
        </SimpleShowLayout>
    </Show>
);