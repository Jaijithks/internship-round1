import React, { useState } from 'react';
import {
  Card,
  CardHeader,
  CardContent,
  CardActions,
  Avatar,
  Typography,
  IconButton,
  Button,
  Box,
  Divider,
  TextField,
  Tooltip,
  Paper
} from '@mui/material';
import {
  Favorite,
  FavoriteBorder,
  ChatBubbleOutlined,
  ShareOutlined,
  Send
} from '@mui/icons-material';
import { likePost, commentPost } from '../services/api';

// Time formatter helper
const formatTimeAgo = (dateString) => {
  const date = new Date(dateString);
  const now = new Date();
  const seconds = Math.floor((now - date) / 1000);
  
  if (seconds < 60) return 'Just now';
  
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
};

// Hashtag highlighter helper
const renderTextWithHashtags = (text) => {
  if (!text) return '';
  const words = text.split(/(\s+)/);
  return words.map((word, index) => {
    if (word.startsWith('#')) {
      return (
        <Typography
          key={index}
          component="span"
          color="primary.main"
          sx={{ fontWeight: 500, cursor: 'pointer', '&:hover': { textDecoration: 'underline' } }}
        >
          {word}
        </Typography>
      );
    }
    return word;
  });
};

const PostCard = ({ post, currentUser, onPostUpdate }) => {
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);

  // Check if current user liked this post
  const isLiked = post.likes.some((like) => like.user === currentUser?._id);

  const handleLikeToggle = async () => {
    try {
      // Optimistic UI updates
      const updatedPost = await likePost(post._id);
      onPostUpdate(updatedPost);
    } catch (error) {
      console.error('Error toggling like:', error);
    }
  };

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;

    setSubmittingComment(true);
    try {
      const updatedPost = await commentPost(post._id, commentText);
      onPostUpdate(updatedPost);
      setCommentText('');
    } catch (error) {
      console.error('Error posting comment:', error);
    } finally {
      setSubmittingComment(false);
    }
  };

  // Create tooltip label for likes
  const likesTooltip = post.likes.length > 0
    ? `Liked by: ${post.likes.map((l) => l.username).join(', ')}`
    : 'No likes yet';

  return (
    <Card sx={{ mb: 3 }}>
      {/* Post Header */}
      <CardHeader
        avatar={
          <Avatar
            src={post.userAvatar || post.user?.avatar}
            sx={{ bgcolor: 'primary.main', width: 44, height: 44 }}
          >
            {post.username?.substring(0, 2).toUpperCase()}
          </Avatar>
        }
        title={
          <Box display="flex" alignItems="center" gap={1}>
            <Typography variant="subtitle1" fontWeight="bold">
              {post.user?.fullName || post.username}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              @{post.username}
            </Typography>
          </Box>
        }
        subheader={formatTimeAgo(post.createdAt)}
        action={
          currentUser?._id !== post.user?._id && (
            <Button
              size="small"
              variant="text"
              sx={{ color: 'primary.main', fontWeight: 600 }}
            >
              Follow
            </Button>
          )
        }
      />

      {/* Post Content */}
      <CardContent sx={{ pt: 0, pb: 1 }}>
        <Typography variant="body1" color="text.primary" sx={{ mb: post.image ? 2 : 0, whiteSpace: 'pre-wrap' }}>
          {renderTextWithHashtags(post.text)}
        </Typography>

        {post.image && (
          <Box
            component="img"
            src={post.image}
            alt="Post content"
            sx={{
              width: '100%',
              maxHeight: 400,
              objectFit: 'cover',
              borderRadius: 2,
              border: (theme) => `1px solid ${theme.palette.divider}`,
              display: 'block'
            }}
          />
        )}
      </CardContent>

      {/* Post Action Metrics bar */}
      <Box display="flex" justifyContent="space-between" px={3} py={1}>
        <Tooltip title={likesTooltip} arrow>
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ cursor: 'pointer', '&:hover': { textDecoration: 'underline' } }}
          >
            {post.likes.length} {post.likes.length === 1 ? 'Like' : 'Likes'}
          </Typography>
        </Tooltip>
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ cursor: 'pointer', '&:hover': { textDecoration: 'underline' } }}
          onClick={() => setShowComments(!showComments)}
        >
          {post.comments.length} {post.comments.length === 1 ? 'Comment' : 'Comments'}
        </Typography>
      </Box>

      <Divider sx={{ mx: 2 }} />

      {/* Post Actions */}
      <CardActions sx={{ justifyContent: 'space-between', px: 2, py: 0.5 }}>
        <Button
          startIcon={isLiked ? <Favorite color="error" /> : <FavoriteBorder />}
          onClick={handleLikeToggle}
          color={isLiked ? 'error' : 'inherit'}
          fullWidth
          sx={{ borderRadius: 1.5, py: 1 }}
        >
          Like
        </Button>
        <Button
          startIcon={<ChatBubbleOutlined />}
          onClick={() => setShowComments(!showComments)}
          color="inherit"
          fullWidth
          sx={{ borderRadius: 1.5, py: 1 }}
        >
          Comment
        </Button>
        <Button
          startIcon={<ShareOutlined />}
          color="inherit"
          fullWidth
          sx={{ borderRadius: 1.5, py: 1 }}
        >
          Share
        </Button>
      </CardActions>

      {/* Comments Section */}
      {showComments && (
        <Box sx={{ bgcolor: (theme) => theme.palette.mode === 'light' ? '#fafafa' : '#1b2f4a', p: 2 }}>
          <Divider sx={{ mb: 2 }} />

          {/* Comments List */}
          <Box display="flex" flexDirection="column" gap={2} mb={2}>
            {post.comments.length === 0 ? (
              <Typography variant="body2" color="text.secondary" align="center" sx={{ py: 1 }}>
                No comments yet. Be the first to share your thoughts!
              </Typography>
            ) : (
              post.comments.map((comment, index) => (
                <Box key={index} display="flex" gap={1.5} alignItems="flex-start">
                  <Avatar
                    src={comment.userAvatar}
                    sx={{ width: 32, height: 32, bgcolor: 'primary.main', fontSize: '0.8rem' }}
                  >
                    {comment.username?.substring(0, 2).toUpperCase()}
                  </Avatar>
                  <Paper
                    elevation={0}
                    sx={{
                      p: 1.5,
                      borderRadius: '0px 12px 12px 12px',
                      flexGrow: 1,
                      border: (theme) => `1px solid ${theme.palette.divider}`,
                      bgcolor: (theme) => theme.palette.mode === 'light' ? '#f0f2f5' : '#1e3453'
                    }}
                  >
                    <Box display="flex" justifyContent="space-between" alignItems="center" mb={0.5}>
                      <Typography variant="subtitle2" fontWeight="bold">
                        {comment.username}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {formatTimeAgo(comment.createdAt)}
                      </Typography>
                    </Box>
                    <Typography variant="body2" color="text.primary">
                      {comment.text}
                    </Typography>
                  </Paper>
                </Box>
              ))
            )}
          </Box>

          {/* New Comment Input */}
          <Box component="form" onSubmit={handleCommentSubmit} display="flex" gap={1} alignItems="center">
            <Avatar
              src={currentUser?.avatar}
              sx={{ width: 32, height: 32, bgcolor: 'primary.main', fontSize: '0.8rem' }}
            >
              {currentUser?.username?.substring(0, 2).toUpperCase()}
            </Avatar>
            <TextField
              size="small"
              placeholder="Write a comment..."
              fullWidth
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              disabled={submittingComment}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 6,
                  bgcolor: (theme) => theme.palette.mode === 'light' ? 'white' : 'transparent'
                }
              }}
            />
            <IconButton
              type="submit"
              color="primary"
              disabled={!commentText.trim() || submittingComment}
            >
              <Send fontSize="small" />
            </IconButton>
          </Box>
        </Box>
      )}
    </Card>
  );
};

export default PostCard;
