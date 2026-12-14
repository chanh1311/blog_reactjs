import React from 'react';
import { Grid, Box, Typography, Paper, Divider, Chip, Avatar, Stack } from '@mui/material'; // Import từ MUI
import { 
    Article as ArticleIcon, 
    Person as PersonIcon, 
    Category as CategoryIcon,
    CheckCircle as CheckCircleIcon,
    Schedule as ScheduleIcon,
    Edit as EditIcon
} from '@mui/icons-material';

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
    minLength,
    maxLength,
    ImageField,
    ImageInput,
    BooleanField,
    BooleanInput,
    ReferenceField,
    SelectInput,
    ReferenceInput,
    Toolbar,
    SaveButton,
    useResourceContext,
    FunctionField,
} from 'react-admin';
import { Button } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { RichTextInput } from 'ra-input-rich-text';
import EmptyState from '../components/EmptyState';
import csvExporter from '../helpers/csvExporter';
import CustomImageField from '../components/CustomImageField';
import ImagePreviewField from '../components/ImagePreviewField';
import HTMLContentField from '../components/HTMLContentField';
import getImageUrl from '../helpers/imageHelper';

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

const PostFilter = (props) => (
    <Filter {...props}>
        <SearchInput source="q" alwaysOn />
    </Filter>
);

export const PostList = (props) => (
    <List 
        {...props} 
        filters={<PostFilter />}
        exporter={csvExporter}
        empty={
            <EmptyState
                title="Chưa có bài viết"
                description="Hiện tại chưa có bài viết nào. Hãy tạo bài viết mới để bắt đầu chia sẻ nội dung."
                icon={<ArticleIcon sx={{ fontSize: 80 }} />}
            />
        }
    >
        <Datagrid rowClick="show">
            <TextField source="id" />
            <TextField source="title" label="Tiêu đề" />
            <CustomImageField 
                source="thumbnail" 
                label="Hình ảnh"
                sx={{ '& img': { maxWidth: 100, maxHeight: 100 } }}
            />
            <TextField source="category.name" label="Danh mục" />
            <FunctionField 
                label="Tác giả" 
                render={(record) => record?.user?.displayName || record?.user?.fullName || '-'}
            />
            <FunctionField 
                label="Trạng thái" 
                render={(record) => {
                    const status = record?.status;
                    if (status === 1 || status === true) {
                        return (
                            <Chip 
                                label="Đã xuất bản" 
                                color="success" 
                                size="small"
                                sx={{ fontWeight: 600 }}
                            />
                        );
                    } else if (status === 0 || status === false) {
                        return (
                            <Chip 
                                label="Chưa xuất bản" 
                                color="default" 
                                size="small"
                                sx={{ fontWeight: 600 }}
                            />
                        );
                    }
                    return '-';
                }}
            />
            <FunctionField 
                label="Ngày tạo" 
                render={(record) => {
                    if (!record?.createdAt) return '-';
                    const date = new Date(record.createdAt);
                    // Chuyển đổi sang múi giờ Việt Nam (UTC+7)
                    const vietnamTime = new Date(date.getTime() + (7 * 60 * 60 * 1000));
                    return vietnamTime.toLocaleString('vi-VN', {
                        year: 'numeric',
                        month: '2-digit',
                        day: '2-digit',
                        hour: '2-digit',
                        minute: '2-digit',
                        second: '2-digit',
                        hour12: false
                    });
                }}
            />
            <FunctionField 
                label="Ngày cập nhật" 
                render={(record) => {
                    if (!record?.updatedAt) return '-';
                    const date = new Date(record.updatedAt);
                    // Chuyển đổi sang múi giờ Việt Nam (UTC+7)
                    const vietnamTime = new Date(date.getTime() + (7 * 60 * 60 * 1000));
                    return vietnamTime.toLocaleString('vi-VN', {
                        year: 'numeric',
                        month: '2-digit',
                        day: '2-digit',
                        hour: '2-digit',
                        minute: '2-digit',
                        second: '2-digit',
                        hour12: false
                    });
                }}
            />
            <EditButton />
            <DeleteButton />
        </Datagrid>
    </List>
);

export const PostShow = (props) => (
    <Show {...props}>
        <Paper 
            elevation={1} 
            sx={{ 
                p: 3, 
                borderRadius: 2,
                bgcolor: 'background.paper'
            }}
        >
            {/* Header với thông tin bài viết */}
            <FunctionField 
                render={(record) => (
                    <Box sx={{ mb: 3 }}>
                        {/* Thông tin bài viết - gộp chung */}
                        <Stack 
                            direction="row" 
                            spacing={2} 
                            sx={{ 
                                mb: 3, 
                                flexWrap: 'wrap',
                                alignItems: 'center',
                                gap: 1.5,
                                pb: 2,
                                borderBottom: '1px solid',
                                borderColor: 'divider'
                            }}
                        >
                            <Chip 
                                label={`ID: ${record?.id || '-'}`}
                                size="small"
                                variant="outlined"
                            />
                            {record?.category && (
                                <Chip 
                                    icon={<CategoryIcon />}
                                    label={record.category.name} 
                                    color="primary" 
                                    variant="outlined"
                                    size="small"
                                />
                            )}
                            <Stack direction="row" spacing={0.5} alignItems="center">
                                <PersonIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
                                <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                                    {record?.user?.displayName || record?.user?.fullName || '-'}
                                </Typography>
                            </Stack>
                            <FunctionField 
                                render={(r) => {
                                    const status = r?.status;
                                    if (status === 1 || status === true) {
                                        return (
                                            <Chip 
                                                icon={<CheckCircleIcon />}
                                                label="Đã xuất bản" 
                                                color="success" 
                                                size="small"
                                            />
                                        );
                                    }
                                    return (
                                        <Chip 
                                            label="Chưa xuất bản" 
                                            color="default" 
                                            size="small"
                                        />
                                    );
                                }}
                            />
                            <Stack direction="row" spacing={0.5} alignItems="center">
                                <ScheduleIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
                                <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                                    Tạo: {record?.createdAt ? (() => {
                                        const date = new Date(record.createdAt);
                                        const vietnamTime = new Date(date.getTime() + (7 * 60 * 60 * 1000));
                                        return vietnamTime.toLocaleString('vi-VN', {
                                            year: 'numeric',
                                            month: '2-digit',
                                            day: '2-digit',
                                            hour: '2-digit',
                                            minute: '2-digit',
                                            hour12: false
                                        });
                                    })() : '-'}
                                </Typography>
                            </Stack>
                            <Stack direction="row" spacing={0.5} alignItems="center">
                                <EditIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
                                <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                                    Cập nhật: {record?.updatedAt ? (() => {
                                        const date = new Date(record.updatedAt);
                                        const vietnamTime = new Date(date.getTime() + (7 * 60 * 60 * 1000));
                                        return vietnamTime.toLocaleString('vi-VN', {
                                            year: 'numeric',
                                            month: '2-digit',
                                            day: '2-digit',
                                            hour: '2-digit',
                                            minute: '2-digit',
                                            hour12: false
                                        });
                                    })() : '-'}
                                </Typography>
                            </Stack>
                        </Stack>
                        
                        {/* Tiêu đề */}
                        <Typography 
                            variant="h4" 
                            gutterBottom 
                            sx={{ 
                                fontWeight: 600, 
                                mb: 3,
                                fontSize: { xs: '1.5rem', md: '2rem' },
                                lineHeight: 1.4
                            }}
                        >
                            {record?.title || '-'}
                        </Typography>
                    </Box>
                )}
            />
            
            {/* Thumbnail */}
            <Box sx={{ mb: 3 }}>
                <CustomImageField 
                    source="thumbnail" 
                    sx={{ 
                        '& img': { 
                            width: '100%', 
                            maxHeight: 400, 
                            objectFit: 'cover',
                            borderRadius: 1
                        } 
                    }} 
                />
            </Box>

            {/* Mô tả */}
            <Box sx={{ mb: 3 }}>
                <FunctionField 
                    render={(record) => (
                        <Typography variant="body1" sx={{ color: 'text.secondary', lineHeight: 1.8, fontSize: '1rem' }}>
                            {record?.description || '-'}
                        </Typography>
                    )}
                />
            </Box>

            <Divider sx={{ my: 3 }} />

            {/* Nội dung */}
            <Box>
                <HTMLContentField source="content" />
            </Box>
        </Paper>
    </Show>
);

export const PostEdit = (props) => (
    <Edit {...props} redirect="list">
        <SimpleForm toolbar={<Toolbar><SaveButton /><CancelButton /></Toolbar>}>
            <Grid container spacing={2}>
                {/* CỘT CHÍNH: Nội dung bài viết */}
                <Grid item xs={12} md={8}>
                    <Box p={2} border="1px solid #eee" borderRadius={1}>
                        <Typography variant="h6" gutterBottom>Nội dung chính</Typography>
                        <TextInput 
                            source="title" 
                            label="Tiêu đề" 
                            fullWidth 
                            validate={[
                                required('Vui lòng nhập tiêu đề'),
                                minLength(5, 'Tiêu đề phải có ít nhất 5 ký tự'),
                                maxLength(200, 'Tiêu đề không được vượt quá 200 ký tự')
                            ]} 
                        />
                        <Box height={2} />
                        <TextInput 
                            source="description" 
                            label="Mô tả ngắn (SEO)" 
                            multiline 
                            rows={3} 
                            fullWidth 
                            validate={[
                                required('Vui lòng nhập mô tả'),
                                minLength(10, 'Mô tả phải có ít nhất 10 ký tự'),
                                maxLength(500, 'Mô tả không được vượt quá 500 ký tự')
                            ]}
                            helperText="Nên viết khoảng 150-160 ký tự để tốt cho SEO"
                        />
                        <Box height={13} />
                        <RichTextInput 
                            source="content" 
                            label="Nội dung chi tiết" 
                            validate={[
                                required('Vui lòng nhập nội dung'),
                                (value) => {
                                    if (!value) return 'Vui lòng nhập nội dung';
                                    // Loại bỏ HTML tags để kiểm tra độ dài text thực tế
                                    const textContent = value.replace(/<[^>]*>/g, '').trim();
                                    if (textContent.length < 20) {
                                        return 'Nội dung phải có ít nhất 20 ký tự';
                                    }
                                    return undefined;
                                }
                            ]}
                        />
                    </Box>
                </Grid>

                {/* CỘT PHỤ: Cấu hình & Media */}
                <Grid item xs={12} md={4}>
                    <Box p={2} border="1px solid #eee" borderRadius={1} mb={2}>
                        <Typography variant="h6" gutterBottom>Cấu hình</Typography>
                        <BooleanInput source="status" label="Xuất bản ngay" />
                        <Box height={2} />
                        <ReferenceInput 
                            source="categoryId" 
                            reference="categories" 
                            label="Danh mục"
                            format={(value, record) => {
                                // Nếu có category object (khi edit), lấy id từ đó
                                if (record?.category?.id) {
                                    return record.category.id;
                                }
                                // Nếu không, trả về value hiện tại (categoryId)
                                return value;
                            }}
                        >
                            <SelectInput optionText="name" fullWidth validate={required()} />
                        </ReferenceInput>
                    </Box>

                    <Box p={2} border="1px solid #eee" borderRadius={1}>
                        <Typography variant="h6" gutterBottom>Media</Typography>
                        <ImageInput 
                            source="thumbnail" 
                            label="Ảnh đại diện" 
                            accept="image/*"
                            validate={[
                                required('Vui lòng chọn ảnh đại diện'),
                                (value) => {
                                    if (!value) return 'Vui lòng chọn ảnh đại diện';
                                    // Kiểm tra nếu có file mới (rawFile)
                                    if (value && typeof value === 'object' && value.rawFile instanceof File) {
                                        return undefined; // Hợp lệ
                                    }
                                    // Kiểm tra nếu có src (ảnh hiện có)
                                    if (value && typeof value === 'object' && value.src) {
                                        return undefined; // Hợp lệ
                                    }
                                    // Kiểm tra nếu là string URL
                                    if (typeof value === 'string' && value.trim() !== '') {
                                        return undefined; // Hợp lệ
                                    }
                                    return 'Vui lòng chọn ảnh đại diện';
                                }
                            ]}
                            format={(value) => {
                                if (!value) return null;
                                // Nếu là string (URL tương đối), transform thành object với src đầy đủ
                                if (typeof value === 'string') {
                                    const imageUrl = getImageUrl(value);
                                    return imageUrl ? { src: imageUrl, title: '' } : null;
                                }
                                // Nếu là object có src, transform src
                                if (value && typeof value === 'object' && value.src) {
                                    const imageUrl = getImageUrl(value.src);
                                    return imageUrl ? { ...value, src: imageUrl } : value;
                                }
                                return value;
                            }}
                        >
                            <ImagePreviewField source="src" title="title" />
                        </ImageInput>
                    </Box>
                </Grid>
            </Grid>
        </SimpleForm>
    </Edit>
);




export const PostCreate = () => (
    <Create redirect="list">
        <SimpleForm toolbar={<Toolbar><SaveButton /><CancelButton /></Toolbar>}>
            <Grid container spacing={2}>
                {/* CỘT CHÍNH: Nội dung bài viết */}
                <Grid item xs={12} md={8}>
                    <Box p={2} border="1px solid #eee" borderRadius={1}>
                        <Typography variant="h6" gutterBottom>Nội dung chính</Typography>
                        <TextInput 
                            source="title" 
                            label="Tiêu đề" 
                            fullWidth 
                            validate={[
                                required('Vui lòng nhập tiêu đề'),
                                minLength(5, 'Tiêu đề phải có ít nhất 5 ký tự'),
                                maxLength(200, 'Tiêu đề không được vượt quá 200 ký tự')
                            ]} 
                        />
                        <Box height={13} />
                        <TextInput 
                            source="description" 
                            label="Mô tả ngắn (SEO)" 
                            multiline 
                            rows={3} 
                            fullWidth 
                            validate={[
                                required('Vui lòng nhập mô tả'),
                                minLength(10, 'Mô tả phải có ít nhất 10 ký tự'),
                                maxLength(500, 'Mô tả không được vượt quá 500 ký tự')
                            ]}
                            helperText="Nên viết khoảng 150-160 ký tự để tốt cho SEO"
                        />
                        <Box height={13} />
                        <RichTextInput 
                            source="content" 
                            label="Nội dung chi tiết" 
                            validate={[
                                required('Vui lòng nhập nội dung'),
                                (value) => {
                                    if (!value) return 'Vui lòng nhập nội dung';
                                    // Loại bỏ HTML tags để kiểm tra độ dài text thực tế
                                    const textContent = value.replace(/<[^>]*>/g, '').trim();
                                    if (textContent.length < 20) {
                                        return 'Nội dung phải có ít nhất 20 ký tự';
                                    }
                                    return undefined;
                                }
                            ]}
                        />
                    </Box>
                </Grid>

                {/* CỘT PHỤ: Cấu hình & Media */}
                <Grid item xs={12} md={4}>
                    <Box p={2} border="1px solid #eee" borderRadius={1} mb={2}>
                        <Typography variant="h6" gutterBottom>Cấu hình</Typography>
                        <BooleanInput source="status" label="Xuất bản ngay" />
                        <Box height={2} />
                        <ReferenceInput 
                            source="categoryId" 
                            reference="categories" 
                            label="Danh mục"
                            format={(value, record) => {
                                // Nếu có category object (khi edit), lấy id từ đó
                                if (record?.category?.id) {
                                    return record.category.id;
                                }
                                // Nếu không, trả về value hiện tại (categoryId)
                                return value;
                            }}
                        >
                            <SelectInput optionText="name" fullWidth validate={required()} />
                        </ReferenceInput>
                    </Box>

                    <Box p={2} border="1px solid #eee" borderRadius={1}>
                        <Typography variant="h6" gutterBottom>Media</Typography>
                        <ImageInput 
                            source="thumbnail" 
                            label="Ảnh đại diện" 
                            accept="image/*"
                            validate={[
                                required('Vui lòng chọn ảnh đại diện'),
                                (value) => {
                                    if (!value) return 'Vui lòng chọn ảnh đại diện';
                                    // Kiểm tra nếu có file mới (rawFile)
                                    if (value && typeof value === 'object' && value.rawFile instanceof File) {
                                        return undefined; // Hợp lệ
                                    }
                                    // Kiểm tra nếu có src (ảnh hiện có)
                                    if (value && typeof value === 'object' && value.src) {
                                        return undefined; // Hợp lệ
                                    }
                                    // Kiểm tra nếu là string URL
                                    if (typeof value === 'string' && value.trim() !== '') {
                                        return undefined; // Hợp lệ
                                    }
                                    return 'Vui lòng chọn ảnh đại diện';
                                }
                            ]}
                            format={(value) => {
                                if (!value) return null;
                                // Nếu là string (URL tương đối), transform thành object với src đầy đủ
                                if (typeof value === 'string') {
                                    const imageUrl = getImageUrl(value);
                                    return imageUrl ? { src: imageUrl, title: '' } : null;
                                }
                                // Nếu là object có src, transform src
                                if (value && typeof value === 'object' && value.src) {
                                    const imageUrl = getImageUrl(value.src);
                                    return imageUrl ? { ...value, src: imageUrl } : value;
                                }
                                return value;
                            }}
                        >
                            <ImagePreviewField source="src" title="title" />
                        </ImageInput>
                    </Box>
                </Grid>
            </Grid>
        </SimpleForm>
    </Create>
);

