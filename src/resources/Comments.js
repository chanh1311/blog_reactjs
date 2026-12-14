import React from 'react';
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
    ReferenceField,
    ReferenceInput,
    SelectInput,
    BooleanField,
    BooleanInput,
    Toolbar,
    SaveButton,
    useResourceContext,
    FunctionField,
    useGetIdentity,
} from 'react-admin';
import { Button, Grid, Typography, Card, CardContent, Stack, Container } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import CommentIcon from '@mui/icons-material/Comment';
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

const CommentFilter = (props) => (
    <Filter {...props}>
        <SearchInput source="q" alwaysOn />
    </Filter>
);

export const CommentList = (props) => (
    <List 
        {...props} 
        filters={<CommentFilter />}
        exporter={csvExporter}
        empty={
            <EmptyState
                title="Chưa có bình luận"
                description="Hiện tại chưa có bình luận nào. Bình luận từ người dùng sẽ xuất hiện ở đây."
                icon={<CommentIcon sx={{ fontSize: 80 }} />}
            />
        }
    >
        <Datagrid rowClick="show">
            <TextField source="id" />
            <TextField source="content" label="Nội dung" />
            <FunctionField 
                label="Bài viết" 
                render={(record) => record?.post?.title || '-'}
            />
            <FunctionField 
                label="Người bình luận" 
                render={(record) => {
                    const user = record?.user;
                    if (!user) return '-';
                    return user.fullName || user.displayName || user.email || '-';
                }}
            />
            <VietnamDateField source="createdAt" label="Ngày tạo" showTime />
            <VietnamDateField source="updatedAt" label="Ngày cập nhật" showTime />
            <EditButton />
            <DeleteButton />
        </Datagrid>
    </List>
);

export const CommentShow = (props) => (
    <Show {...props}>
        <SimpleShowLayout>
            <TextField source="id" />
            <TextField source="content" label="Nội dung" />
            <ReferenceField source="postId" reference="posts" label="Bài viết">
                <TextField source="title" />
            </ReferenceField>
            <ReferenceField source="userId" reference="users" label="Người bình luận">
                <TextField source="email" />
            </ReferenceField>
            <BooleanField source="status" label="Trạng thái" />
            <VietnamDateField source="createdAt" label="Ngày tạo" showTime />
            <VietnamDateField source="updatedAt" label="Ngày cập nhật" showTime />
        </SimpleShowLayout>
    </Show>
);

export const CommentEdit = (props) => {
    // Transform data trước khi submit: đảm bảo postId và parentId được gửi đúng
    const transform = (data) => {
        const transformedData = {
            content: data.content,
            postId: data.postId, // Đảm bảo postId được gửi
        };
        
        // Chỉ thêm parentId nếu có giá trị (không phải undefined, null, hoặc empty string)
        if (data.parentId !== undefined && data.parentId !== null && data.parentId !== '') {
            transformedData.parentId = data.parentId;
        } else {
            transformedData.parentId = null; // Gửi null nếu không có parent
        }
        
        return transformedData;
    };

    return (
        <Edit {...props} redirect="list">
            <SimpleForm 
                toolbar={<Toolbar><SaveButton /><CancelButton /></Toolbar>}
                transform={transform}
            >
                <Container maxWidth="xl" sx={{ py: 2 }}>
                    <Grid container spacing={3}>
                        {/* CỘT CHÍNH: Nội dung bình luận */}
                        <Grid item xs={12} md={8}>
                            <Card sx={{ boxShadow: 2, height: '100%', display: 'flex', flexDirection: 'column' }}>
                                <CardContent sx={{ p: 3, flex: 1, display: 'flex', flexDirection: 'column' }}>
                                    <Typography variant="h6" gutterBottom sx={{ mb: 3, fontWeight: 600 }}>
                                        Nội dung bình luận
                                    </Typography>
                                    <TextInput 
                                        source="content" 
                                        label="Nội dung" 
                                        multiline 
                                        rows={15} 
                                        fullWidth 
                                        validate={required()}
                                        sx={{ flex: 1 }}
                                    />
                                </CardContent>
                            </Card>
                        </Grid>

                        {/* CỘT PHỤ: Cấu hình */}
                        <Grid item xs={12} md={4}>
                            <Card sx={{ boxShadow: 2, height: '100%', display: 'flex', flexDirection: 'column' }}>
                                <CardContent sx={{ p: 3, flex: 1, display: 'flex', flexDirection: 'column' }}>
                                    <Typography variant="h6" gutterBottom sx={{ mb: 3, fontWeight: 600 }}>
                                        Cấu hình
                                    </Typography>
                                    <Stack spacing={3} sx={{ flex: 1 }}>
                                        <ReferenceInput source="postId" reference="posts" label="Bài viết">
                                            <SelectInput optionText="title" fullWidth validate={required()} />
                                        </ReferenceInput>
                                        <ReferenceInput source="parentId" reference="comments" label="Bình luận cha (tùy chọn)">
                                            <SelectInput 
                                                optionText={(record) => `${record.id} - ${record.content?.substring(0, 50)}${record.content?.length > 50 ? '...' : ''}`}
                                                fullWidth 
                                            />
                                        </ReferenceInput>
                                    </Stack>
                                </CardContent>
                            </Card>
                        </Grid>
                    </Grid>
                </Container>
            </SimpleForm>
        </Edit>
    );
};

export const CommentCreate = (props) => {
    const { identity } = useGetIdentity();
    
    // Transform data trước khi submit: tự động thêm userId từ user đang đăng nhập
    const transform = (data) => {
        return {
            ...data,
            userId: identity?.id || data.userId, // Tự động lấy userId từ user đang đăng nhập
        };
    };

    return (
        <Create {...props} redirect="list">
            <SimpleForm 
                toolbar={<Toolbar><SaveButton /><CancelButton /></Toolbar>}
                transform={transform}
            >
                <Container maxWidth="xl" sx={{ py: 2 }}>
                    <Grid container spacing={3}>
                        {/* CỘT CHÍNH: Nội dung bình luận */}
                        <Grid item xs={12} md={8}>
                            <Card sx={{ boxShadow: 2, height: '100%', display: 'flex', flexDirection: 'column' }}>
                                <CardContent sx={{ p: 3, flex: 1, display: 'flex', flexDirection: 'column' }}>
                                    <Typography variant="h6" gutterBottom sx={{ mb: 3, fontWeight: 600 }}>
                                        Nội dung bình luận
                                    </Typography>
                                    <TextInput 
                                        source="content" 
                                        label="Nội dung" 
                                        multiline 
                                        rows={15} 
                                        fullWidth 
                                        validate={required()}
                                        sx={{ flex: 1 }}
                                    />
                                </CardContent>
                            </Card>
                        </Grid>

                        {/* CỘT PHỤ: Cấu hình */}
                        <Grid item xs={12} md={4}>
                            <Card sx={{ boxShadow: 2, height: '100%', display: 'flex', flexDirection: 'column' }}>
                                <CardContent sx={{ p: 3, flex: 1, display: 'flex', flexDirection: 'column' }}>
                                    <Typography variant="h6" gutterBottom sx={{ mb: 3, fontWeight: 600 }}>
                                        Cấu hình
                                    </Typography>
                                    <Stack spacing={3} sx={{ flex: 1 }}>
                                        <ReferenceInput source="postId" reference="posts" label="Bài viết">
                                            <SelectInput optionText="title" fullWidth validate={required()} />
                                        </ReferenceInput>
                                        <ReferenceInput source="parentId" reference="comments" label="Bình luận cha (tùy chọn)">
                                            <SelectInput 
                                                optionText={(record) => `${record.id} - ${record.content?.substring(0, 50)}${record.content?.length > 50 ? '...' : ''}`}
                                                fullWidth 
                                            />
                                        </ReferenceInput>
                                    </Stack>
                                </CardContent>
                            </Card>
                        </Grid>
                    </Grid>
                </Container>
            </SimpleForm>
        </Create>
    );
};

