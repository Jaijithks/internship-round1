import React, { useState, useEffect, useRef } from 'react';
import {
  Box,
  Container,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  IconButton,
  Avatar,
  Tab,
  Tabs,
  Chip,
  CircularProgress,
  AppBar,
  Toolbar,
  Tooltip,
  Paper,
  InputBase,
  Menu,
  MenuItem,
  Badge,
  useTheme,
  Divider,
  Grid,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  ListItemSecondaryAction
} from '@mui/material';
import {
  PhotoLibrary,
  InsertEmoticon,
  FormatListBulleted,
  Campaign,
  Send,
  Search,
  Notifications,
  DarkMode,
  LightMode,
  Close,
  ExitToApp,
  Home,
  Assignment,
  Public,
  Leaderboard,
  Chat,
  Instagram,
  Facebook,
  Twitter,
  YouTube,
  Telegram,
  CardGiftcard,
  Star,
  AccountBalanceWallet,
  EmojiEvents,
  PlayArrow,
  GroupAdd,
  Cached,
  ArrowForwardIos,
  MonetizationOn
} from '@mui/icons-material';
import { getPosts, createPost } from '../services/api';
import PostCard from '../components/PostCard';

const EMOJIS = ['😊', '😂', '🔥', '❤️', '👍', '🙌', '🎉', '💡', '🚀', '👀'];

const SocialFeed = ({ currentUser, onLogout, toggleColorMode }) => {
  const muiTheme = useTheme();
  
  // Bottom tab state (0: Home, 1: Tasks, 2: Social, 3: Leader Board, 4: Chat)
  const [activeTab, setActiveTab] = useState(2); 

  // Feed posts state
  const [posts, setPosts] = useState([]);
  const [loadingFeed, setLoadingFeed] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [filter, setFilter] = useState('all'); // all, liked, commented

  // Post creation state
  const [postText, setPostText] = useState('');
  const [postImage, setPostImage] = useState('');
  const [creating, setCreating] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // UI state
  const [emojiAnchor, setEmojiAnchor] = useState(null);
  const fileInputRef = useRef(null);
  const [createPostTab, setCreatePostTab] = useState(0);

  // Profile Menu state
  const [profileAnchor, setProfileAnchor] = useState(null);

  // Custom Leaderboard follow state
  const [followedUsers, setFollowedUsers] = useState(new Set());

  // Custom Chat state
  const [activeChatIndex, setActiveChatIndex] = useState(0);
  const [chats, setChats] = useState({
    'kumar6hwh': [
      { sender: 'them', text: 'Hey there! How is the internship assignment going?', time: '10:05 AM' },
      { sender: 'me', text: 'Hey! It is going great. I am building the TaskPlanet clone with full functionality.', time: '10:06 AM' },
      { sender: 'them', text: 'Awesome! Remember to make sure likes and comments reflect instantly.', time: '10:07 AM' },
      { sender: 'them', text: 'Great job with the leaderboard boost!', time: '10:08 AM' }
    ],
    'hr_triplew': [
      { sender: 'them', text: 'Hello! Make sure to upload your submission before the deadline on 23 June.', time: 'Yesterday' },
      { sender: 'me', text: 'Yes, I am working on it. Will submit the repo and deploy links.', time: 'Yesterday' },
      { sender: 'them', text: 'Thank you for submitting the task.', time: 'Yesterday' }
    ],
    'amit_v': [
      { sender: 'them', text: 'Hey mate, what tools did you use for base64 compression?', time: '2 days ago' },
      { sender: 'me', text: 'I used a HTML canvas utility on the client side.', time: '2 days ago' },
      { sender: 'them', text: 'Do you want to pair program?', time: '2 days ago' }
    ]
  });
  const [newMessage, setNewMessage] = useState('');

  // Fetch posts from API
  const fetchFeed = async (pageNumber = 1, append = false) => {
    setLoadingFeed(true);
    try {
      const data = await getPosts(pageNumber, 5); // Page limit of 5 for visible pagination
      if (append) {
        setPosts((prev) => {
          // Prevent duplicates
          const existingIds = new Set(prev.map((p) => p._id));
          const newPosts = data.posts.filter((p) => !existingIds.has(p._id));
          return [...prev, ...newPosts];
        });
      } else {
        setPosts(data.posts);
      }
      setTotalPages(data.pages);
      setPage(data.page);
    } catch (err) {
      console.error('Failed to load feed:', err);
    } finally {
      setLoadingFeed(false);
    }
  };

  useEffect(() => {
    fetchFeed(1, false);
  }, []);

  // Filter posts client-side for "Most Liked" or "Most Commented"
  const getFilteredPosts = () => {
    let result = [...posts];
    if (filter === 'liked') {
      result.sort((a, b) => b.likes.length - a.likes.length);
    } else if (filter === 'commented') {
      result.sort((a, b) => b.comments.length - a.comments.length);
    }
    return result;
  };

  // Image Selection and Compression
  const handleImageSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      setErrorMsg('');
      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
          // Compress using canvas
          const canvas = document.createElement('canvas');
          const MAX_WIDTH = 800;
          const MAX_HEIGHT = 800;
          let width = img.width;
          let height = img.height;

          if (width > height) {
            if (width > MAX_WIDTH) {
              height *= MAX_WIDTH / width;
              width = MAX_WIDTH;
            }
          } else {
            if (height > MAX_HEIGHT) {
              width *= MAX_HEIGHT / height;
              height = MAX_HEIGHT;
            }
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);

          // Get base64 string with compressed quality
          const compressedBase64 = canvas.toDataURL('image/jpeg', 0.7);
          setPostImage(compressedBase64);
        };
        img.src = event.target.result;
      };
      reader.readAsDataURL(file);
    }
  };

  const handlePostSubmit = async (e) => {
    e.preventDefault();
    if (!postText.trim() && !postImage) {
      setErrorMsg('Please write something or add an image.');
      return;
    }

    setCreating(true);
    setErrorMsg('');
    try {
      const newPost = await createPost({ text: postText, image: postImage });
      // Prepend the new post to feed
      setPosts((prev) => [newPost, ...prev]);
      setPostText('');
      setPostImage('');
    } catch (err) {
      console.error(err);
      setErrorMsg(err.response?.data?.message || 'Failed to create post. Try again.');
    } finally {
      setCreating(false);
    }
  };

  // Update a single post in feed state (for likes/comments)
  const handlePostUpdate = (updatedPost) => {
    setPosts((prev) =>
      prev.map((post) => (post._id === updatedPost._id ? updatedPost : post))
    );
  };

  const handleEmojiClick = (emoji) => {
    setPostText((prev) => prev + emoji);
    setEmojiAnchor(null);
  };

  const loadMorePosts = () => {
    if (page < totalPages) {
      fetchFeed(page + 1, true);
    }
  };

  // --- Sub-Tab Render Methods ---

  // 0. Home Tab Content
  const renderHomeContent = () => (
    <Box sx={{ mt: 1, pb: 4 }}>
      {/* Update Notice */}
      <Paper
        elevation={0}
        sx={{
          p: 1.5,
          bgcolor: 'secondary.main',
          color: 'white',
          borderRadius: 2,
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          mb: 3
        }}
      >
        <Campaign />
        <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
          Update: Free Spin Every Hour. Spin now to earn extra points!
        </Typography>
      </Paper>

      {/* Referral Code Card */}
      <Card
        sx={{
          mb: 3,
          background: 'linear-gradient(135deg, #1e50d6 0%, #0066ff 100%)',
          color: 'white'
        }}
      >
        <CardContent sx={{ p: 3 }}>
          <Typography variant="subtitle2" sx={{ opacity: 0.8, textTransform: 'uppercase', letterSpacing: 1 }}>
            Invite Code
          </Typography>
          <Typography variant="h4" fontWeight="bold" sx={{ my: 1, letterSpacing: 2 }}>
            JAIJITOQZ8
          </Typography>
          <Typography variant="body2" sx={{ mb: 2, opacity: 0.9 }}>
            Invite Friends & Earn Daily! Earn up to ₹500 per active referral.
          </Typography>
          <Box display="flex" gap={2}>
            <Button
              variant="contained"
              color="secondary"
              size="small"
              onClick={() => alert('Invite Link Copied!')}
              sx={{ fontWeight: 'bold', bgcolor: '#ff9900', color: 'white' }}
            >
              Invite Now
            </Button>
            <Button
              variant="outlined"
              color="inherit"
              size="small"
              onClick={() => {
                navigator.clipboard.writeText('JAIJITOQZ8');
                alert('Invite Code Copied!');
              }}
              sx={{ borderColor: 'rgba(255,255,255,0.5)' }}
            >
              Copy Link
            </Button>
          </Box>
        </CardContent>
      </Card>

      {/* Stats Cards Row */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={4}>
          <Paper elevation={0} sx={{ p: 2, textAlign: 'center', border: (theme) => `1px solid ${theme.palette.divider}`, bgcolor: 'background.paper' }}>
            <AccountBalanceWallet color="success" sx={{ fontSize: 32 }} />
            <Typography variant="h6" fontWeight="bold" sx={{ mt: 1 }}>
              ₹0.00
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Wallet
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={4}>
          <Paper elevation={0} sx={{ p: 2, textAlign: 'center', border: (theme) => `1px solid ${theme.palette.divider}`, bgcolor: 'background.paper' }}>
            <Star color="secondary" sx={{ fontSize: 32 }} />
            <Typography variant="h6" fontWeight="bold" sx={{ mt: 1 }}>
              109
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Points
            </Typography>
          </Paper>
        </Grid>
        <Grid item xs={4}>
          <Paper elevation={0} sx={{ p: 2, textAlign: 'center', border: (theme) => `1px solid ${theme.palette.divider}`, bgcolor: 'background.paper' }}>
            <GroupAdd color="primary" sx={{ fontSize: 32 }} />
            <Typography variant="h6" fontWeight="bold" sx={{ mt: 1 }}>
              0
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Referrals
            </Typography>
          </Paper>
        </Grid>
      </Grid>

      {/* Users Joined Notice */}
      <Chip
        label="🔥 624 users joined today! Resets at 12 AM"
        color="info"
        variant="outlined"
        sx={{ width: '100%', py: 2.5, mb: 3, borderRadius: 2, fontWeight: 600, justifyContent: 'center' }}
      />

      {/* Spin Wheel Card */}
      <Card sx={{ mb: 3 }}>
        <CardContent sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', p: 3 }}>
          <Box>
            <Typography variant="h6" fontWeight="bold" gutterBottom>
              Claim Free Spin Every Hour
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Spin with Points to get Extra Rewards up to 75 Points.
            </Typography>
            <Button
              variant="contained"
              startIcon={<PlayArrow />}
              size="small"
              onClick={() => alert('Launching spin wheel... Watch a short promo to get 5 points!')}
            >
              Watch & get 5 pts
            </Button>
          </Box>
          <Box
            sx={{
              width: 80,
              height: 80,
              borderRadius: '50%',
              bgcolor: 'background.default',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: '4px dashed',
              borderColor: 'secondary.main',
              animation: 'spin 10s linear infinite',
              '@keyframes spin': {
                '0%': { transform: 'rotate(0deg)' },
                '100%': { transform: 'rotate(360deg)' }
              }
            }}
          >
            <Cached color="secondary" sx={{ fontSize: 32 }} />
          </Box>
        </CardContent>
      </Card>

      {/* Active Referrals Card */}
      <Card sx={{ mb: 3 }}>
        <CardContent sx={{ p: 3 }}>
          <Box display="flex" justifyContent="space-between" alignItems="center">
            <Box>
              <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
                Active Referrals Reward
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Track rewards earned from your active referrals.
              </Typography>
            </Box>
            <Chip
              icon={<Star style={{ color: '#ff9900' }} />}
              label="Earn Up to 100 ⭐ Daily"
              variant="outlined"
              size="small"
              sx={{ fontWeight: 'bold' }}
            />
          </Box>
        </CardContent>
      </Card>

      {/* Leaderboard booster card */}
      <Card sx={{ mb: 3, bgcolor: muiTheme.palette.mode === 'light' ? '#fffde7' : '#1e344d', border: '1px solid #fff59d' }}>
        <CardContent sx={{ p: 3 }}>
          <Typography variant="subtitle1" fontWeight="bold" color="warning.dark" gutterBottom>
            Earn Up to 10,00,000 ⭐/Month!
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Complete Tasks and Boost your Leaderboard Rank and Earning instantly.
          </Typography>
          <Button variant="contained" color="warning" size="small" sx={{ fontWeight: 'bold', bgcolor: '#ff9900' }} onClick={() => setActiveTab(1)}>
            Start Earning
          </Button>
        </CardContent>
      </Card>
    </Box>
  );

  // 1. Tasks Tab Content
  const renderTasksContent = () => {
    const categories = [
      { name: 'Instagram', tasks: 12, points: 120, icon: <Instagram sx={{ color: '#e1306c', fontSize: 32 }} />, color: 'rgba(225, 48, 108, 0.1)' },
      { name: 'Facebook', tasks: 3, points: 30, icon: <Facebook sx={{ color: '#1877f2', fontSize: 32 }} />, color: 'rgba(24, 119, 242, 0.1)' },
      { name: 'Twitter', tasks: 3, points: 30, icon: <Twitter sx={{ color: muiTheme.palette.mode === 'light' ? '#000000' : '#ffffff', fontSize: 32 }} />, color: 'rgba(128, 128, 128, 0.1)' },
      { name: 'Social', tasks: 1, points: 10, icon: <Public sx={{ color: '#00ba37', fontSize: 32 }} />, color: 'rgba(0, 186, 55, 0.1)' },
      { name: 'Youtube', tasks: 2, points: 5010, icon: <YouTube sx={{ color: '#ff0000', fontSize: 32 }} />, color: 'rgba(255, 0, 0, 0.1)' },
      { name: 'Telegram', tasks: 2, points: 20, icon: <Telegram sx={{ color: '#0088cc', fontSize: 32 }} />, color: 'rgba(0, 136, 204, 0.1)' },
      { name: 'Refer And Earn', tasks: 4, points: 17100, icon: <CardGiftcard sx={{ color: '#ff9900', fontSize: 32 }} />, color: 'rgba(255, 153, 0, 0.1)' }
    ];

    return (
      <Box sx={{ mt: 1, pb: 4 }}>
        <Typography variant="h6" fontWeight="bold" sx={{ mb: 2 }}>
          Explore Categories
        </Typography>

        <Grid container spacing={2} sx={{ mb: 3 }}>
          {categories.map((cat, idx) => (
            <Grid item xs={6} sm={4} key={idx}>
              <Card
                sx={{
                  textAlign: 'center',
                  p: 2,
                  cursor: 'pointer',
                  '&:hover': {
                    transform: 'translateY(-2px)',
                    transition: 'all 0.2s',
                    boxShadow: `0 4px 12px ${muiTheme.palette.divider}`
                  }
                }}
                onClick={() => alert(`Opening tasks for ${cat.name}...`)}
              >
                <Box
                  sx={{
                    width: 60,
                    height: 60,
                    borderRadius: '50%',
                    bgcolor: cat.color,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    mx: 'auto',
                    mb: 1.5
                  }}
                >
                  {cat.icon}
                </Box>
                <Typography variant="subtitle2" fontWeight="bold">
                  {cat.name}
                </Typography>
                <Chip
                  label={`+${cat.tasks} tasks`}
                  color="primary"
                  size="small"
                  sx={{ height: 20, fontSize: '0.7rem', mt: 1, mb: 0.5, bgcolor: 'primary.light', color: 'primary.main', fontWeight: 'bold' }}
                />
                <Typography variant="caption" display="block" color="success.main" fontWeight="bold">
                  +{cat.points} points
                </Typography>
              </Card>
            </Grid>
          ))}
        </Grid>

        {/* Watch & Earn Card */}
        <Card sx={{ bgcolor: 'primary.main', color: 'white' }}>
          <CardContent sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 3 }}>
            <Box>
              <Typography variant="h6" fontWeight="bold" gutterBottom>
                Watch & Earn
              </Typography>
              <Typography variant="body2" sx={{ opacity: 0.9 }}>
                Get 15 ⭐ every 10 minutes — keep earning!
              </Typography>
            </Box>
            <Button
              variant="contained"
              color="secondary"
              startIcon={<PlayArrow />}
              onClick={() => alert('Starting video... Complete watching to get 15 points!')}
              sx={{ fontWeight: 'bold', bgcolor: '#ff9900', color: 'white' }}
            >
              Watch & get 15 pts
            </Button>
          </CardContent>
        </Card>
      </Box>
    );
  };

  // 2. Social Tab Content (the existing feed flow)
  const renderSocialContent = () => (
    <>
      {/* Search Bar Row matching Image 5 */}
      <Box display="flex" alignItems="center" gap={1.5} mb={3}>
        <Paper
          elevation={0}
          sx={{
            p: '2px 8px',
            display: 'flex',
            alignItems: 'center',
            flex: 1,
            borderRadius: 6,
            border: `1px solid ${muiTheme.palette.divider}`,
            bgcolor: 'background.paper'
          }}
        >
          <InputBase
            sx={{ ml: 1, flex: 1, fontSize: '0.85rem' }}
            placeholder="Search promotions, users, posts..."
            inputProps={{ 'aria-label': 'search posts' }}
          />
          <IconButton
            sx={{
              p: '6px',
              bgcolor: 'primary.main',
              color: 'white',
              '&:hover': { bgcolor: 'primary.dark' }
            }}
          >
            <Search fontSize="small" />
          </IconButton>
        </Paper>

        {/* Theme Mode Toggle icon (moon/sun) */}
        <IconButton onClick={toggleColorMode} size="small" sx={{ border: `1px solid ${muiTheme.palette.divider}`, p: 1, bgcolor: 'background.paper' }}>
          {muiTheme.palette.mode === 'dark' ? <LightMode fontSize="small" /> : <DarkMode fontSize="small" />}
        </IconButton>

        {/* Small Avatar next to it */}
        <Avatar
          src={currentUser?.avatar}
          sx={{ width: 34, height: 34, bgcolor: 'primary.main', border: '1.5px solid #0066ff' }}
        >
          {currentUser?.username?.substring(0, 2).toUpperCase()}
        </Avatar>
      </Box>

      {/* Create Post Section */}
      <Card sx={{ mb: 4 }}>
        <Tabs
          value={createPostTab}
          onChange={(e, v) => setCreatePostTab(v)}
          sx={{ px: 2, pt: 1, borderBottom: `1px solid ${muiTheme.palette.divider}` }}
        >
          <Tab label="Create Post" sx={{ fontWeight: 600 }} />
          <Tab label="Promotions" sx={{ fontWeight: 600 }} disabled />
        </Tabs>

        <CardContent sx={{ p: 3 }}>
          <form onSubmit={handlePostSubmit}>
            <Box display="flex" gap={2} alignItems="flex-start" mb={2}>
              <Avatar
                src={currentUser?.avatar}
                sx={{ width: 44, height: 44, bgcolor: 'primary.main' }}
              >
                {currentUser?.username?.substring(0, 2).toUpperCase()}
              </Avatar>
              <TextField
                placeholder="What's on your mind?"
                multiline
                rows={3}
                fullWidth
                variant="standard"
                value={postText}
                onChange={(e) => setPostText(e.target.value)}
                InputProps={{ disableUnderline: true }}
                sx={{ mt: 0.5 }}
              />
            </Box>

            {/* Image Preview */}
            {postImage && (
              <Box position="relative" sx={{ mb: 2, borderRadius: 2, overflow: 'hidden' }}>
                <img
                  src={postImage}
                  alt="Preview"
                  style={{ width: '100%', maxHeight: 250, objectFit: 'cover' }}
                />
                <IconButton
                  sx={{
                    position: 'absolute',
                    top: 8,
                    right: 8,
                    bgcolor: 'rgba(0,0,0,0.6)',
                    color: 'white',
                    '&:hover': { bgcolor: 'rgba(0,0,0,0.8)' }
                  }}
                  size="small"
                  onClick={() => setPostImage('')}
                >
                  <Close fontSize="small" />
                </IconButton>
              </Box>
            )}

            {errorMsg && (
              <Typography variant="body2" color="error" sx={{ mb: 2 }}>
                {errorMsg}
              </Typography>
            )}

            <Divider sx={{ mb: 2 }} />

            <Box display="flex" justifyContent="space-between" alignItems="center">
              {/* Formatting Tools */}
              <Box display="flex" gap={0.5}>
                {/* Photo Upload Icon */}
                <IconButton
                  color="primary"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <input
                    type="file"
                    hidden
                    accept="image/*"
                    ref={fileInputRef}
                    onChange={handleImageSelect}
                  />
                  <PhotoLibrary />
                </IconButton>

                {/* Emojis Icon */}
                <IconButton
                  color="primary"
                  onClick={(e) => setEmojiAnchor(e.currentTarget)}
                >
                  <InsertEmoticon />
                </IconButton>

                {/* Bullet Lists Icon */}
                <IconButton color="primary" sx={{ display: { xs: 'none', sm: 'inline-flex' } }}>
                  <FormatListBulleted />
                </IconButton>

                {/* Promote Label Button */}
                <Button
                  startIcon={<Campaign />}
                  size="small"
                  sx={{ color: 'text.secondary', fontWeight: 500, display: { xs: 'none', sm: 'inline-flex' } }}
                >
                  Promote
                </Button>
              </Box>

              {/* Submit Post Button */}
              <Button
                type="submit"
                variant="contained"
                disabled={creating || (!postText.trim() && !postImage)}
                endIcon={creating ? <CircularProgress size={16} color="inherit" /> : <Send />}
                sx={{ px: 3 }}
              >
                Post
              </Button>
            </Box>
          </form>
        </CardContent>
      </Card>

      {/* Emojis Dropdown Menu */}
      <Menu
        anchorEl={emojiAnchor}
        open={Boolean(emojiAnchor)}
        onClose={() => setEmojiAnchor(null)}
        sx={{ '& .MuiPaper-root': { p: 1 } }}
      >
        <Box display="flex" flexWrap="wrap" maxWidth={200} gap={1} p={1}>
          {EMOJIS.map((emoji) => (
            <IconButton
              key={emoji}
              size="small"
              onClick={() => handleEmojiClick(emoji)}
              sx={{ fontSize: '1.25rem' }}
            >
              {emoji}
            </IconButton>
          ))}
        </Box>
      </Menu>

      {/* Feed Tab Filters */}
      <Box display="flex" gap={1} mb={3} overflow="auto" sx={{ py: 0.5 }}>
        <Chip
          label="All Post"
          clickable
          color={filter === 'all' ? 'primary' : 'default'}
          onClick={() => setFilter('all')}
        />
        <Chip
          label="Most Liked"
          clickable
          color={filter === 'liked' ? 'primary' : 'default'}
          onClick={() => setFilter('liked')}
        />
        <Chip
          label="Most Commented"
          clickable
          color={filter === 'commented' ? 'primary' : 'default'}
          onClick={() => setFilter('commented')}
        />
      </Box>

      {/* Feed Posts */}
      {getFilteredPosts().map((post) => (
        <PostCard
          key={post._id}
          post={post}
          currentUser={currentUser}
          onPostUpdate={handlePostUpdate}
        />
      ))}

      {/* Empty State */}
      {!loadingFeed && posts.length === 0 && (
        <Paper sx={{ p: 4, textAlign: 'center', borderStyle: 'dashed' }}>
          <Typography variant="h6" color="text.secondary" gutterBottom>
            No posts in your feed
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Be the first to share something with the community!
          </Typography>
        </Paper>
      )}

      {/* Pagination: Load More */}
      {page < totalPages && (
        <Box display="flex" justifyContent="center" mt={3}>
          <Button
            variant="outlined"
            onClick={loadMorePosts}
            disabled={loadingFeed}
            endIcon={loadingFeed && <CircularProgress size={16} />}
            sx={{ px: 4 }}
          >
            {loadingFeed ? 'Loading...' : 'Load More'}
          </Button>
        </Box>
      )}

      {/* Feed Loading Spinner */}
      {loadingFeed && posts.length === 0 && (
        <Box display="flex" justifyContent="center" py={4}>
          <CircularProgress />
        </Box>
      )}
    </>
  );

  // 3. Leaderboard Tab Content
  const renderLeaderboardContent = () => {
    const topUsers = [
      { name: 'Shashi Shekhar Kumar', points: '1,25,000 ⭐', username: 'kumar6hwh', rank: 1, avatar: '' },
      { name: 'Amit Verma', points: '98,000 ⭐', username: 'amit_v', rank: 2, avatar: '' },
      { name: 'Priya Sharma', points: '85,000 ⭐', username: 'priya_sh', rank: 3, avatar: '' }
    ];

    const otherUsers = [
      { name: 'Rahul Gupta', points: '72,500 ⭐', username: 'rahul_g', rank: 4, avatar: '' },
      { name: 'Sneha Patel', points: '69,800 ⭐', username: 'sneha_p', rank: 5, avatar: '' },
      { name: 'Vikram Singh', points: '61,200 ⭐', username: 'vikram_s', rank: 6, avatar: '' },
      { name: 'Ananya Roy', points: '58,400 ⭐', username: 'ananya_r', rank: 7, avatar: '' }
    ];

    const toggleFollow = (username) => {
      setFollowedUsers((prev) => {
        const next = new Set(prev);
        if (next.has(username)) {
          next.delete(username);
        } else {
          next.add(username);
        }
        return next;
      });
    };

    return (
      <Box sx={{ mt: 1, pb: 4 }}>
        <Typography variant="h6" fontWeight="bold" sx={{ mb: 2 }}>
          Monthly Leaderboard
        </Typography>

        {/* Podium Top 3 */}
        <Grid container spacing={2} sx={{ mb: 4, alignItems: 'flex-end', justifyContent: 'center' }}>
          {/* Rank 2 */}
          <Grid item xs={4}>
            <Paper elevation={0} sx={{ p: 2, textAlign: 'center', border: `1px solid ${muiTheme.palette.divider}`, display: 'flex', flexDirection: 'column', alignItems: 'center', bgcolor: 'background.paper' }}>
              <Badge badgeContent="2" color="primary">
                <Avatar sx={{ width: 50, height: 50, bgcolor: 'grey.400' }}>AV</Avatar>
              </Badge>
              <Typography variant="subtitle2" fontWeight="bold" sx={{ mt: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', width: '100%' }}>
                {topUsers[1].name}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                @{topUsers[1].username}
              </Typography>
              <Typography variant="body2" color="primary.main" fontWeight="bold" sx={{ mt: 0.5 }}>
                {topUsers[1].points}
              </Typography>
            </Paper>
          </Grid>

          {/* Rank 1 */}
          <Grid item xs={4}>
            <Paper elevation={0} sx={{ p: 2.5, textAlign: 'center', border: '2px solid #ff9900', display: 'flex', flexDirection: 'column', alignItems: 'center', scale: '1.05', bgcolor: 'background.paper' }}>
              <Badge badgeContent={<EmojiEvents style={{ color: '#ff9900', fontSize: 20 }} />}>
                <Avatar sx={{ width: 60, height: 60, border: '3px solid #ff9900' }} src={topUsers[0].avatar}>SS</Avatar>
              </Badge>
              <Typography variant="subtitle1" fontWeight="bold" sx={{ mt: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', width: '100%' }}>
                {topUsers[0].name}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                @{topUsers[0].username}
              </Typography>
              <Typography variant="body1" color="secondary.main" fontWeight="bold" sx={{ mt: 0.5 }}>
                {topUsers[0].points}
              </Typography>
            </Paper>
          </Grid>

          {/* Rank 3 */}
          <Grid item xs={4}>
            <Paper elevation={0} sx={{ p: 2, textAlign: 'center', border: `1px solid ${muiTheme.palette.divider}`, display: 'flex', flexDirection: 'column', alignItems: 'center', bgcolor: 'background.paper' }}>
              <Badge badgeContent="3" color="secondary">
                <Avatar sx={{ width: 50, height: 50, bgcolor: 'brown.400' }}>PS</Avatar>
              </Badge>
              <Typography variant="subtitle2" fontWeight="bold" sx={{ mt: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', width: '100%' }}>
                {topUsers[2].name}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                @{topUsers[2].username}
              </Typography>
              <Typography variant="body2" color="secondary.main" fontWeight="bold" sx={{ mt: 0.5 }}>
                {topUsers[2].points}
              </Typography>
            </Paper>
          </Grid>
        </Grid>

        {/* Other Users List */}
        <Paper elevation={0} sx={{ border: `1px solid ${muiTheme.palette.divider}`, bgcolor: 'background.paper' }}>
          <List disablePadding>
            {otherUsers.map((u, idx) => (
              <React.Fragment key={u.username}>
                <ListItem sx={{ py: 1.5 }}>
                  <Typography variant="subtitle2" sx={{ mr: 2, fontWeight: 'bold', width: 20 }}>
                    #{u.rank}
                  </Typography>
                  <ListItemAvatar>
                    <Avatar sx={{ bgcolor: 'primary.light', color: 'primary.main', fontSize: '0.9rem' }}>
                      {u.name.substring(0,2).toUpperCase()}
                    </Avatar>
                  </ListItemAvatar>
                  <ListItemText
                    primary={<Typography variant="subtitle2" fontWeight="bold">{u.name}</Typography>}
                    secondary={`@${u.username} • ${u.points}`}
                  />
                  <ListItemSecondaryAction sx={{ right: 16 }}>
                    <Button
                      size="small"
                      variant={followedUsers.has(u.username) ? 'outlined' : 'contained'}
                      onClick={() => toggleFollow(u.username)}
                      sx={{ borderRadius: 12, px: 2, py: 0.5, fontSize: '0.75rem' }}
                    >
                      {followedUsers.has(u.username) ? 'Following' : 'Follow'}
                    </Button>
                  </ListItemSecondaryAction>
                </ListItem>
                {idx < otherUsers.length - 1 && <Divider />}
              </React.Fragment>
            ))}
          </List>
        </Paper>
      </Box>
    );
  };

  // 4. Chat Tab Content
  const renderChatContent = () => {
    const contacts = [
      { name: 'Shashi Shekhar Kumar', username: 'kumar6hwh', lastMessage: 'Great job with the leaderboard boost!', active: true, unread: 2 },
      { name: 'HR TripleW Solutions', username: 'hr_triplew', lastMessage: 'Thank you for submitting the task.', active: false, unread: 0 },
      { name: 'Amit Verma', username: 'amit_v', lastMessage: 'Do you want to pair program?', active: false, unread: 0 }
    ];

    const handleSendMessage = (e) => {
      e.preventDefault();
      if (!newMessage.trim()) return;

      const activeUser = contacts[activeChatIndex].username;
      const timeNow = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

      setChats((prev) => ({
        ...prev,
        [activeUser]: [
          ...prev[activeUser],
          { sender: 'me', text: newMessage, time: timeNow }
        ]
      }));
      setNewMessage('');
    };

    const currentContact = contacts[activeChatIndex];
    const messageList = chats[currentContact.username] || [];

    return (
      <Box sx={{ mt: 1, pb: 4, display: 'flex', flexDirection: 'column', height: 'calc(100vh - 200px)' }}>
        {/* Contact Selector Tabs */}
        <Box display="flex" gap={1} overflow="auto" sx={{ py: 1, mb: 1, borderBottom: `1px solid ${muiTheme.palette.divider}` }}>
          {contacts.map((contact, idx) => (
            <Chip
              key={contact.username}
              avatar={
                <Avatar sx={{ bgcolor: 'primary.main', fontSize: '0.8rem', color: 'white' }}>
                  {contact.name.substring(0, 2).toUpperCase()}
                </Avatar>
              }
              label={
                <Box display="flex" alignItems="center" gap={0.5}>
                  <Typography variant="body2" fontWeight={activeChatIndex === idx ? 'bold' : 'normal'}>
                    {contact.name.split(' ')[0]}
                  </Typography>
                  {contact.unread > 0 && activeChatIndex !== idx && (
                    <Badge badgeContent={contact.unread} color="error" sx={{ '& .MuiBadge-badge': { fontSize: '0.6rem', height: 16, minWidth: 16 } }} />
                  )}
                </Box>
              }
              clickable
              color={activeChatIndex === idx ? 'primary' : 'default'}
              variant={activeChatIndex === idx ? 'default' : 'outlined'}
              onClick={() => setActiveChatIndex(idx)}
              sx={{ px: 1 }}
            />
          ))}
        </Box>

        {/* Active Chat Window */}
        <Paper
          elevation={0}
          sx={{
            flexGrow: 1,
            display: 'flex',
            flexDirection: 'column',
            border: `1px solid ${muiTheme.palette.divider}`,
            borderRadius: 3,
            overflow: 'hidden',
            bgcolor: muiTheme.palette.mode === 'light' ? '#f8f9fa' : '#14253d'
          }}
        >
          {/* Chat Header */}
          <Box sx={{ p: 1.5, borderBottom: `1px solid ${muiTheme.palette.divider}`, bgcolor: 'background.paper', display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Avatar sx={{ bgcolor: 'primary.main' }}>
              {currentContact.name.substring(0, 2).toUpperCase()}
            </Avatar>
            <Box>
              <Typography variant="subtitle2" fontWeight="bold">
                {currentContact.name}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                @{currentContact.username}
              </Typography>
            </Box>
          </Box>

          {/* Chat Message List */}
          <Box sx={{ flexGrow: 1, p: 2, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 2 }}>
            {messageList.map((msg, index) => {
              const isMe = msg.sender === 'me';
              return (
                <Box
                  key={index}
                  sx={{
                    alignSelf: isMe ? 'flex-end' : 'flex-start',
                    maxWidth: '75%',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: isMe ? 'flex-end' : 'flex-start'
                  }}
                >
                  <Paper
                    elevation={0}
                    sx={{
                      p: 1.25,
                      borderRadius: isMe ? '12px 12px 0px 12px' : '0px 12px 12px 12px',
                      bgcolor: isMe ? 'primary.main' : (theme) => theme.palette.mode === 'light' ? 'white' : '#1e3453',
                      color: isMe ? 'white' : 'text.primary',
                      border: isMe ? 'none' : `1px solid ${muiTheme.palette.divider}`
                    }}
                  >
                    <Typography variant="body2">{msg.text}</Typography>
                  </Paper>
                  <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, fontSize: '0.65rem', px: 0.5 }}>
                    {msg.time}
                  </Typography>
                </Box>
              );
            })}
          </Box>

          {/* Message Input Box */}
          <Box
            component="form"
            onSubmit={handleSendMessage}
            sx={{ p: 1.5, bgcolor: 'background.paper', borderTop: `1px solid ${muiTheme.palette.divider}`, display: 'flex', gap: 1, alignItems: 'center' }}
          >
            <TextField
              size="small"
              placeholder="Type your message..."
              fullWidth
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 6
                }
              }}
            />
            <IconButton type="submit" color="primary" disabled={!newMessage.trim()}>
              <Send fontSize="small" />
            </IconButton>
          </Box>
        </Paper>
      </Box>
    );
  };

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default', pb: 12 }}>
      {/* Top Navbar */}
      <AppBar
        position="sticky"
        color="inherit"
        elevation={0}
        sx={{
          borderBottom: (theme) => `1px solid ${theme.palette.divider}`,
          bgcolor: 'background.paper'
        }}
      >
        <Container maxWidth="md">
          <Toolbar disableGutters sx={{ justifyContent: 'space-between' }}>
            <Typography variant="h5" color="primary.main" fontWeight="bold">
              {activeTab === 0 && 'Task Home'}
              {activeTab === 1 && 'Task Explorer'}
              {activeTab === 2 && 'Social'}
              {activeTab === 3 && 'Leader Board'}
              {activeTab === 4 && 'Chat'}
            </Typography>

            {/* Top Right Badges */}
            <Box display="flex" alignItems="center" gap={{ xs: 1, sm: 2 }}>
              {/* Coins Badge */}
              <Chip
                avatar={<Avatar sx={{ bgcolor: 'secondary.main', color: 'white', fontSize: '0.85rem' }}>⭐</Avatar>}
                label="109"
                variant="outlined"
                color="secondary"
                size="small"
                sx={{ fontWeight: 600, display: 'flex' }}
              />

              {/* Wallet Balance */}
              <Chip
                label="₹0.00"
                variant="outlined"
                color="success"
                size="small"
                sx={{ fontWeight: 600, display: 'flex' }}
              />

              {/* Notifications */}
              <IconButton size="small">
                <Badge badgeContent={4} color="error">
                  <Notifications />
                </Badge>
              </IconButton>

              {/* Profile Avatar */}
              <Tooltip title="Profile Menu">
                <IconButton
                  onClick={(e) => setProfileAnchor(e.currentTarget)}
                  size="small"
                  sx={{ p: 0 }}
                >
                  <Avatar
                    src={currentUser?.avatar}
                    sx={{ width: 36, height: 36, bgcolor: 'primary.main' }}
                  >
                    {currentUser?.username?.substring(0, 2).toUpperCase()}
                  </Avatar>
                </IconButton>
              </Tooltip>

              {/* Profile Dropdown Menu */}
              <Menu
                anchorEl={profileAnchor}
                open={Boolean(profileAnchor)}
                onClose={() => setProfileAnchor(null)}
                anchorOrigin={{
                  vertical: 'bottom',
                  horizontal: 'right'
                }}
                transformOrigin={{
                  vertical: 'top',
                  horizontal: 'right'
                }}
              >
                <Box px={2} py={1.5} minWidth={150}>
                  <Typography variant="subtitle2" fontWeight="bold">
                    {currentUser?.fullName}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" display="block">
                    @{currentUser?.username}
                  </Typography>
                </Box>
                <Divider />
                <MenuItem onClick={() => { setProfileAnchor(null); onLogout(); }} sx={{ color: 'error.main' }}>
                  <ExitToApp fontSize="small" sx={{ mr: 1 }} /> Logout
                </MenuItem>
              </Menu>
            </Box>
          </Toolbar>
        </Container>
      </AppBar>

      {/* Main Container */}
      <Container maxWidth="sm" sx={{ mt: 3 }}>
        {activeTab === 0 && renderHomeContent()}
        {activeTab === 1 && renderTasksContent()}
        {activeTab === 2 && renderSocialContent()}
        {activeTab === 3 && renderLeaderboardContent()}
        {activeTab === 4 && renderChatContent()}
      </Container>

      {/* Bottom Navigation Bar styled like TaskPlanet */}
      <Paper
        elevation={10}
        sx={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          height: 65,
          bgcolor: '#0066ff',
          display: 'flex',
          justifyContent: 'space-around',
          alignItems: 'center',
          zIndex: 1100,
          borderRadius: '0px',
          border: 'none',
          boxShadow: '0px -4px 20px rgba(0, 0, 0, 0.15)'
        }}
      >
        {[
          { label: 'Home', icon: <Home />, id: 0 },
          { label: 'Tasks', icon: <Assignment />, id: 1 },
          { label: 'Social', icon: <Public />, id: 2 },
          { label: 'Leader Board', icon: <Leaderboard />, id: 3 },
          { label: 'Chat', icon: <Chat />, id: 4 }
        ].map((tabItem) => {
          const isActive = activeTab === tabItem.id;
          return (
            <Box
              key={tabItem.id}
              onClick={() => setActiveTab(tabItem.id)}
              sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                transition: 'all 0.2s ease-in-out',
                ...(isActive
                  ? {
                      bgcolor: 'white',
                      color: '#0066ff',
                      px: 2,
                      py: 0.75,
                      borderRadius: '16px',
                      minWidth: 80,
                      transform: 'scale(1.05)',
                      boxShadow: '0px 4px 10px rgba(0,0,0,0.1)'
                    }
                  : {
                      color: 'white',
                      opacity: 0.85,
                      '&:hover': {
                        opacity: 1,
                        transform: 'scale(1.05)'
                      }
                    })
              }}
            >
              {React.cloneElement(tabItem.icon, {
                fontSize: isActive ? 'small' : 'medium',
                style: { marginBottom: isActive ? 2 : 4 }
              })}
              <Typography
                variant="caption"
                sx={{
                  fontWeight: isActive ? 'bold' : 'normal',
                  fontSize: isActive ? '0.7rem' : '0.65rem'
                }}
              >
                {tabItem.label}
              </Typography>
            </Box>
          );
        })}
      </Paper>
    </Box>
  );
};

export default SocialFeed;
