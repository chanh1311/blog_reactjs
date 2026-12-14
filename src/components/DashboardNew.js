import React, { useState, useEffect } from 'react';
import { 
    Grid, 
    Box, 
    Typography, 
    List, 
    ListItem, 
    ListItemText,
    ListItemSecondaryAction,
    Chip,
    LinearProgress,
    Paper,
    ToggleButtonGroup,
    ToggleButton,
    useTheme,
} from '@mui/material';
import { 
    Visibility as VisibilityIcon, 
    Article as ArticleIcon, 
    Comment as CommentIcon, 
    PersonAdd as PersonAddIcon, 
    TrendingUp,
    TrendingDown
} from '@mui/icons-material';
import { Link } from 'react-admin';
import { 
    AreaChart, 
    Area, 
    XAxis, 
    YAxis, 
    CartesianGrid, 
    Tooltip, 
    ResponsiveContainer 
} from 'recharts';
import requestApi from '../helpers/api';

// --- Component KPI Card ---
const KpiCard = ({ title, value, icon, color, trend, trendValue }) => {
    const theme = useTheme();
    const isDark = theme.palette.mode === 'dark';
    
    return (
        <Paper 
            elevation={0} 
            sx={{ 
                p: 3, 
                height: '100%', 
                border: 1,
                borderColor: 'divider',
                borderRadius: 2,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                transition: 'all 0.3s ease',
                '&:hover': {
                    borderColor: color,
                    boxShadow: (theme) => theme.shadows[4],
                    transform: 'translateY(-2px)'
                }
            }}
        >
            <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={1}>
                <Box 
                    sx={{ 
                        bgcolor: isDark ? `${color}20` : `${color}10`,
                        color: color, 
                        borderRadius: 2, 
                        p: 1.5,
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'center'
                    }}
                >
                    {icon}
                </Box>
                {trend && (
                    <Chip 
                        label={trendValue} 
                        size="small" 
                        icon={trend === 'up' ? <TrendingUp sx={{ fontSize: '1rem !important' }} /> : <TrendingDown sx={{ fontSize: '1rem !important' }} />}
                        color={trend === 'up' ? 'success' : 'error'}
                        sx={{ 
                            fontWeight: 600,
                            height: 24,
                            fontSize: '0.75rem'
                        }}
                    />
                )}
            </Box>
            <Box>
                <Typography variant="h4" fontWeight="700" sx={{ color: 'text.primary', mb: 0.5 }}>
                    {value}
                </Typography>
                <Typography variant="body2" color="text.secondary" fontWeight="500">
                    {title}
                </Typography>
            </Box>
        </Paper>
    );
};

const Dashboard = () => {
    const theme = useTheme();
    const isDark = theme.palette.mode === 'dark';
    
    // --- State cho bộ lọc thời gian ---
    const [timeRange, setTimeRange] = useState('7d');

    // --- State cho dữ liệu từ API ---
    const [stats, setStats] = useState({
        totalViews: 0,
        totalPosts: 0,
        totalComments: 0,
        totalUsers: 0,
        newUsers: 0,
        newPosts: 0,
        commentsChange: '0'
    });
    const [chartData, setChartData] = useState([]);
    const [topPosts, setTopPosts] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isLoadingChart, setIsLoadingChart] = useState(false);

    // --- Fetch Initial Data (Stats + Top Posts) - Gọi song song để tối ưu hiệu suất ---
    useEffect(() => {
        const fetchInitialData = async () => {
            setIsLoading(true);
            try {
                // Gọi song song 2 API không phụ thuộc nhau để giảm thời gian load
                const [statsResponse, topPostsResponse] = await Promise.all([
                    requestApi('/dashboard/stats', 'GET', []),
                    requestApi('/dashboard/top-posts?limit=5', 'GET', [])
                ]);

                // Xử lý stats response
                if (statsResponse && statsResponse.data) {
                    setStats({
                        totalViews: statsResponse.data.totalViews || 0,
                        totalPosts: statsResponse.data.totalPosts || 0,
                        totalComments: statsResponse.data.totalComments || 0,
                        totalUsers: statsResponse.data.totalUsers || 0,
                        newUsers: statsResponse.data.newUsers || 0,
                        newPosts: statsResponse.data.newPosts || 0,
                        commentsChange: statsResponse.data.commentsChange || '0'
                    });
                }

                // Xử lý top posts response
                if (topPostsResponse && topPostsResponse.data) {
                    // Đảm bảo là array
                    const posts = Array.isArray(topPostsResponse.data) 
                        ? topPostsResponse.data 
                        : [];
                    setTopPosts(posts);
                }
            } catch (error) {
                console.error('Error fetching initial data:', error);
                // Set giá trị mặc định khi có lỗi
                setStats({
                    totalViews: 0,
                    totalPosts: 0,
                    totalComments: 0,
                    totalUsers: 0,
                    newUsers: 0,
                    newPosts: 0,
                    commentsChange: '0'
                });
                setTopPosts([]);
            } finally {
                setIsLoading(false);
            }
        };

        fetchInitialData();
    }, []);

    // --- Fetch Chart Data - Giữ riêng vì phụ thuộc vào timeRange ---
    useEffect(() => {
        const fetchChartData = async () => {
            setIsLoadingChart(true);
            try {
                const response = await requestApi(`/dashboard/views-chart?range=${timeRange}`, 'GET', []);
                if (response && response.data) {
                    // Đảm bảo là array và có format đúng
                    const chartDataArray = Array.isArray(response.data) 
                        ? response.data 
                        : [];
                    setChartData(chartDataArray);
                } else {
                    setChartData([]);
                }
            } catch (error) {
                console.error('Error fetching chart data:', error);
                setChartData([]);
            } finally {
                setIsLoadingChart(false);
            }
        };

        fetchChartData();
    }, [timeRange]);

    if (isLoading) return <LinearProgress sx={{ mt: 2 }} />;

    return (
        <Box sx={{ p: 4, bgcolor: 'background.default', minHeight: '100vh', width: '100%', display: 'flex', flexDirection: 'column'}}>
            
            <Box mb={4}>
                <Typography variant="h4" fontWeight="800" sx={{ color: 'text.primary', letterSpacing: '-0.5px' }}>
                    Dashboard
                </Typography>
                <Typography variant="body1" color="text.secondary">
                    Tổng quan hiệu suất blog cá nhân của bạn.
                </Typography>
            </Box>

            {/* --- HÀNG 1: KPI CARDS --- */}
            <Grid container spacing={3} mb={4}>
                <Grid item xs={12} sm={6} md={3} lg={3}>
                    <KpiCard 
                        title="Tổng Lượt xem" 
                        value={(stats.totalViews || 0).toLocaleString('vi-VN')} 
                        icon={<VisibilityIcon />} 
                        color="#3b82f6" 
                        trend="up" 
                        trendValue="+18%" 
                    />
                </Grid>
                <Grid item xs={12} sm={6} md={3} lg={3}>
                    <KpiCard 
                        title="Bài viết" 
                        value={(stats.totalPosts || 0).toLocaleString('vi-VN')} 
                        icon={<ArticleIcon />} 
                        color="#06b6d4" 
                        trend="up" 
                        trendValue={`+${stats.newPosts || 0} mới`} 
                    />
                </Grid>
                <Grid item xs={12} sm={6} md={3} lg={3}>
                    <KpiCard 
                        title="Bình luận" 
                        value={(stats.totalComments || 0).toLocaleString('vi-VN')} 
                        icon={<CommentIcon />} 
                        color="#f59e0b" 
                        trend={stats.commentsChange?.includes('-') ? 'down' : 'up'} 
                        trendValue={stats.commentsChange || '0'} 
                    />
                </Grid>
                <Grid item xs={12} sm={6} md={3} lg={3}>
                    <KpiCard 
                        title="Người dùng mới" 
                        value={(stats.totalUsers || 0).toLocaleString('vi-VN')} 
                        icon={<PersonAddIcon />} 
                        color="#10b981" 
                        trend="up" 
                        trendValue={`+${stats.newUsers || 0}`} 
                    />
                </Grid>
                
            </Grid>

            {/* --- HÀNG 2: BIỂU ĐỒ & LIST --- */}
            <Grid container spacing={3}>
                
                {/* Biểu đồ: Full width trên mobile, 8/12 trên tablet và desktop */}
                <Grid item xs={12} sm={12} md={8} lg={8}>
                    <Paper sx={{ p: 3, borderRadius: 2, border: 1, borderColor: 'divider', height: '100%' }}>
                        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                            <Typography variant="h6" fontWeight="700">Biểu đồ tăng trưởng lượt xem trong vòng 7 ngày | 30 ngày</Typography>
                            
                            <ToggleButtonGroup
                                value={timeRange}
                                exclusive
                                onChange={(e, newValue) => newValue && setTimeRange(newValue)}
                                size="small"
                                sx={{
                                    bgcolor: 'action.hover',
                                    borderRadius: 2,
                                    p: 0.5,
                                }}
                            >
                                <ToggleButton value="7d" sx={{ px: 1.5, py: 0.5, borderRadius: 1.5 }}>
                                    <Typography variant="caption">7 ngày</Typography>
                                </ToggleButton>
                                <ToggleButton value="30d" sx={{ px: 1.5, py: 0.5, borderRadius: 1.5 }}>
                                    <Typography variant="caption">30 ngày</Typography>
                                </ToggleButton>
                            </ToggleButtonGroup>
                        </Box>
                        
                        <Box sx={{ width: '100%', height: 400 }}>
                            {isLoadingChart ? (
                                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
                                    <LinearProgress sx={{ width: '50%' }} />
                                </Box>
                            ) : chartData && chartData.length > 0 ? (
                                <ResponsiveContainer>
                                    <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                        <defs>
                                            <linearGradient id="colorViews" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor={theme.palette.info.main} stopOpacity={0.2}/>
                                                <stop offset="95%" stopColor={theme.palette.info.main} stopOpacity={0}/>
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid 
                                            strokeDasharray="3 3" 
                                            vertical={false} 
                                            stroke={theme.palette.divider} 
                                        />
                                        <XAxis 
                                            dataKey="day" 
                                            axisLine={false} 
                                            tickLine={false} 
                                            tick={{fill: theme.palette.text.secondary, fontSize: 12}} 
                                            dy={10} 
                                        />
                                        <YAxis 
                                            axisLine={false} 
                                            tickLine={false} 
                                            tick={{fill: theme.palette.text.secondary, fontSize: 12}} 
                                        />
                                        <Tooltip 
                                            contentStyle={{ 
                                                borderRadius: '12px', 
                                                border: `1px solid ${theme.palette.divider}`, 
                                                backgroundColor: theme.palette.background.paper,
                                                color: theme.palette.text.primary,
                                                boxShadow: theme.shadows[4]
                                            }}
                                            cursor={{ stroke: theme.palette.divider, strokeWidth: 1, strokeDasharray: '4 4' }}
                                        />
                                        <Area 
                                            type="monotone" 
                                            dataKey="views" 
                                            stroke={theme.palette.info.main} 
                                            strokeWidth={3} 
                                            fillOpacity={1} 
                                            fill="url(#colorViews)" 
                                            animationDuration={1000}
                                        />
                                    </AreaChart>
                                </ResponsiveContainer>
                            ) : (
                                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
                                    <Typography variant="body2" color="text.secondary">
                                        Chưa có dữ liệu để hiển thị
                                    </Typography>
                                </Box>
                            )}
                        </Box>
                    </Paper>
                </Grid>

                {/* Top bài viết: Full width trên mobile, 4/12 trên tablet và desktop */}
                <Grid item xs={12} sm={12} md={4} lg={4}>
                    <Paper sx={{ height: '100%', borderRadius: 2, border: 1, borderColor: 'divider', overflow: 'hidden' }}>
                        <Box p={2.5} borderBottom={1} borderColor="divider">
                            <Typography variant="h6" fontWeight="700">Top Bài viết</Typography>
                        </Box>
                        <List sx={{ p: 0 }}>
                            {topPosts && topPosts.length > 0 ? (
                                topPosts.map((post, index) => (
                                    <ListItem 
                                        key={post.id} 
                                        button 
                                        component={Link} 
                                        to={`/posts/${post.id}`}
                                        sx={{ 
                                            borderBottom: 1,
                                            borderColor: 'divider',
                                            py: 2,
                                            '&:hover': { bgcolor: 'action.hover' }
                                        }}
                                    >
                                        <ListItemText
                                            primary={
                                                <Typography 
                                                    variant="subtitle2" 
                                                    fontWeight="600" 
                                                    sx={{ 
                                                        whiteSpace: 'nowrap', 
                                                        overflow: 'hidden', 
                                                        textOverflow: 'ellipsis', 
                                                        width: '100%', 
                                                        display: 'block'
                                                    }}
                                                >
                                                    {post.title}
                                                </Typography>
                                            }
                                            secondary={
                                                <Box display="flex" alignItems="center" mt={0.5}>
                                                    <VisibilityIcon sx={{ fontSize: 14, mr: 0.5, color: 'text.secondary' }} />
                                                    <Typography variant="caption" color="text.secondary">
                                                        {post.views?.toLocaleString() || 0}
                                                    </Typography>
                                                </Box>
                                            }
                                        />
                                        <ListItemSecondaryAction>
                                            <Chip 
                                                label={`#${index + 1}`}
                                                size="small"
                                                sx={{ 
                                                    fontWeight: 800,
                                                    bgcolor: index === 0 
                                                        ? theme.palette.warning.main 
                                                        : index === 1 
                                                        ? theme.palette.text.secondary 
                                                        : index === 2 
                                                        ? theme.palette.warning.dark 
                                                        : theme.palette.action.disabled,
                                                    color: index <= 2 ? 'white' : 'text.secondary'
                                                }}
                                            />
                                        </ListItemSecondaryAction>
                                    </ListItem>
                                ))
                            ) : (
                                <Box sx={{ p: 3, textAlign: 'center' }}>
                                    <Typography variant="body2" color="text.secondary">
                                        Chưa có bài viết nào
                                    </Typography>
                                </Box>
                            )}
                        </List>
                    </Paper>
                </Grid>
            </Grid>
        </Box>
    );
};

export default Dashboard;