import React from 'react';
import { Box, Typography } from '@mui/material';
import { useRecordContext } from 'react-admin';

/**
 * Component để hiển thị nội dung HTML
 */
const HTMLContentField = ({ source = 'content', label, ...props }) => {
    const record = useRecordContext();
    
    if (!record || !record[source]) {
        return null;
    }

    const htmlContent = record[source];

    return (
        <Box {...props}>
            {label && (
                <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 600, color: 'text.secondary' }}>
                    {label}
                </Typography>
            )}
            <Box
                sx={{
                    fontSize: '1.1rem',
                    lineHeight: 1.9,
                    color: 'text.primary',
                    '& img': {
                        maxWidth: '100%',
                        height: 'auto',
                        borderRadius: 2,
                        my: 3,
                        boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                        display: 'block',
                        mx: 'auto'
                    },
                    '& p': {
                        mb: 2,
                        lineHeight: 1.9,
                        fontSize: '1.05rem',
                        textAlign: 'justify'
                    },
                    '& h1': {
                        mt: 4,
                        mb: 2,
                        fontWeight: 700,
                        fontSize: '2rem',
                        lineHeight: 1.3
                    },
                    '& h2': {
                        mt: 3.5,
                        mb: 1.5,
                        fontWeight: 700,
                        fontSize: '1.75rem',
                        lineHeight: 1.3
                    },
                    '& h3': {
                        mt: 3,
                        mb: 1.5,
                        fontWeight: 600,
                        fontSize: '1.5rem',
                        lineHeight: 1.4
                    },
                    '& h4, & h5, & h6': {
                        mt: 2.5,
                        mb: 1,
                        fontWeight: 600
                    },
                    '& ul, & ol': {
                        pl: 4,
                        mb: 2,
                        '& li': {
                            mb: 0.75,
                            lineHeight: 1.8
                        }
                    },
                    '& a': {
                        color: 'primary.main',
                        textDecoration: 'none',
                        fontWeight: 500,
                        '&:hover': {
                            textDecoration: 'underline'
                        }
                    },
                    '& blockquote': {
                        borderLeft: '4px solid',
                        borderColor: 'primary.main',
                        pl: 3,
                        py: 2,
                        my: 3,
                        bgcolor: 'action.hover',
                        fontStyle: 'italic',
                        borderRadius: '0 4px 4px 0',
                        fontSize: '1.05rem'
                    },
                    '& code': {
                        bgcolor: 'action.hover',
                        px: 1,
                        py: 0.5,
                        borderRadius: 1,
                        fontFamily: 'monospace',
                        fontSize: '0.95em',
                        color: 'error.main'
                    },
                    '& pre': {
                        bgcolor: 'action.hover',
                        p: 2.5,
                        borderRadius: 2,
                        overflow: 'auto',
                        mb: 3,
                        border: '1px solid',
                        borderColor: 'divider',
                        '& code': {
                            bgcolor: 'transparent',
                            color: 'text.primary',
                            px: 0
                        }
                    },
                    '& table': {
                        width: '100%',
                        borderCollapse: 'collapse',
                        mb: 3,
                        '& th, & td': {
                            border: '1px solid',
                            borderColor: 'divider',
                            p: 1.5,
                            textAlign: 'left'
                        },
                        '& th': {
                            bgcolor: 'action.hover',
                            fontWeight: 600
                        }
                    },
                    '& hr': {
                        my: 3,
                        border: 'none',
                        borderTop: '2px solid',
                        borderColor: 'divider'
                    }
                }}
                dangerouslySetInnerHTML={{ __html: htmlContent }}
            />
        </Box>
    );
};

export default HTMLContentField;

