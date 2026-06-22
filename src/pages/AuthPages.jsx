import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  TextField,
  Button,
  Typography,
  Tabs,
  Tab,
  Avatar,
  IconButton,
  Alert,
  CircularProgress,
  InputAdornment
} from '@mui/material';
import {
  Email,
  Lock,
  Person,
  PhotoCamera,
  Visibility,
  VisibilityOff
} from '@mui/icons-material';
import { login, signup } from '../services/api';

const AuthPages = ({ onLoginSuccess }) => {
  const [tab, setTab] = useState(0); // 0 = Login, 1 = Signup
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Form Fields
  const [usernameOrEmail, setUsernameOrEmail] = useState('');
  const [password, setPassword] = useState('');

  const [signupForm, setSignupForm] = useState({
    username: '',
    email: '',
    fullName: '',
    password: '',
    avatar: ''
  });

  const handleTabChange = (event, newValue) => {
    setTab(newValue);
    setError('');
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    if (!usernameOrEmail || !password) {
      setError('Please fill in all fields');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const data = await login(usernameOrEmail, password);
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data));
      onLoginSuccess(data);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSignupChange = (e) => {
    setSignupForm({
      ...signupForm,
      [e.target.name]: e.target.value
    });
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 1024 * 1024) {
        setError('Avatar image must be smaller than 1MB');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setSignupForm({
          ...signupForm,
          avatar: reader.result
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSignupSubmit = async (e) => {
    e.preventDefault();
    const { username, email, fullName, password } = signupForm;
    if (!username || !email || !fullName || !password) {
      setError('Please fill in all required fields');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const data = await signup(signupForm);
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data));
      onLoginSuccess(data);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: (theme) =>
          theme.palette.mode === 'light'
            ? 'linear-gradient(135deg, #e0f2fe 0%, #bae6fd 100%)'
            : 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
        padding: 3
      }}
    >
      <Card
        sx={{
          maxWidth: 450,
          width: '100%',
          backdropFilter: 'blur(10px)',
          backgroundColor: (theme) =>
            theme.palette.mode === 'light'
              ? 'rgba(255, 255, 255, 0.9)'
              : 'rgba(23, 42, 69, 0.9)',
          border: '1px solid rgba(255, 255, 255, 0.2)',
          boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.15)'
        }}
      >
        <CardContent sx={{ p: 4 }}>
          {/* Header */}
          <Box display="flex" flexDirection="column" alignItems="center" mb={3}>
            <Box
              sx={{
                width: 60,
                height: 60,
                borderRadius: '50%',
                bgcolor: 'primary.main',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white',
                fontWeight: 'bold',
                fontSize: 24,
                mb: 1,
                boxShadow: '0 4px 10px rgba(0, 102, 255, 0.3)'
              }}
            >
              3W
            </Box>
            <Typography variant="h5" color="text.primary" gutterBottom>
              TaskPlanet Social
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Connect and share with our growing community
            </Typography>
          </Box>

          {/* Form Selector Tabs */}
          <Tabs
            value={tab}
            onChange={handleTabChange}
            variant="fullWidth"
            textColor="primary"
            indicatorColor="primary"
            sx={{ mb: 3 }}
          >
            <Tab label="Login" />
            <Tab label="Sign Up" />
          </Tabs>

          {error && (
            <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
              {error}
            </Alert>
          )}

          {/* Tab 0: Login Form */}
          {tab === 0 && (
            <form onSubmit={handleLoginSubmit}>
              <Box display="flex" flexDirection="column" gap={2.5}>
                <TextField
                  label="Email or Username"
                  variant="outlined"
                  fullWidth
                  value={usernameOrEmail}
                  onChange={(e) => setUsernameOrEmail(e.target.value)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Person color="action" />
                      </InputAdornment>
                    )
                  }}
                  sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3 } }}
                />

                <TextField
                  label="Password"
                  type={showPassword ? 'text' : 'password'}
                  variant="outlined"
                  fullWidth
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Lock color="action" />
                      </InputAdornment>
                    ),
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          onClick={() => setShowPassword(!showPassword)}
                          edge="end"
                        >
                          {showPassword ? <VisibilityOff /> : <Visibility />}
                        </IconButton>
                      </InputAdornment>
                    )
                  }}
                  sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3 } }}
                />

                <Button
                  type="submit"
                  variant="contained"
                  fullWidth
                  size="large"
                  disabled={loading}
                  sx={{ mt: 1, py: 1.5, fontSize: '1rem' }}
                >
                  {loading ? <CircularProgress size={24} color="inherit" /> : 'Log In'}
                </Button>
              </Box>
            </form>
          )}

          {/* Tab 1: Signup Form */}
          {tab === 1 && (
            <form onSubmit={handleSignupSubmit}>
              <Box display="flex" flexDirection="column" gap={2}>
                {/* Profile Pic Upload */}
                <Box display="flex" flexDirection="column" alignItems="center" mb={1}>
                  <Box position="relative">
                    <Avatar
                      src={signupForm.avatar}
                      sx={{ width: 80, height: 80, border: '2px solid', borderColor: 'primary.main' }}
                    />
                    <IconButton
                      color="primary"
                      aria-label="upload picture"
                      component="label"
                      sx={{
                        position: 'absolute',
                        bottom: -5,
                        right: -5,
                        bgcolor: 'background.paper',
                        boxShadow: '0 2px 5px rgba(0,0,0,0.2)',
                        '&:hover': { bgcolor: 'background.paper' }
                      }}
                    >
                      <input
                        hidden
                        accept="image/*"
                        type="file"
                        onChange={handleAvatarChange}
                      />
                      <PhotoCamera fontSize="small" />
                    </IconButton>
                  </Box>
                  <Typography variant="caption" color="text.secondary" sx={{ mt: 1 }}>
                    Upload Profile Photo (Optional)
                  </Typography>
                </Box>

                <TextField
                  label="Full Name *"
                  name="fullName"
                  variant="outlined"
                  fullWidth
                  value={signupForm.fullName}
                  onChange={handleSignupChange}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Person color="action" />
                      </InputAdornment>
                    )
                  }}
                  sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3 } }}
                />

                <TextField
                  label="Username *"
                  name="username"
                  variant="outlined"
                  fullWidth
                  value={signupForm.username}
                  onChange={handleSignupChange}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Person color="action" />
                      </InputAdornment>
                    )
                  }}
                  sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3 } }}
                />

                <TextField
                  label="Email Address *"
                  name="email"
                  type="email"
                  variant="outlined"
                  fullWidth
                  value={signupForm.email}
                  onChange={handleSignupChange}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Email color="action" />
                      </InputAdornment>
                    )
                  }}
                  sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3 } }}
                />

                <TextField
                  label="Password *"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  variant="outlined"
                  fullWidth
                  value={signupForm.password}
                  onChange={handleSignupChange}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Lock color="action" />
                      </InputAdornment>
                    ),
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          onClick={() => setShowPassword(!showPassword)}
                          edge="end"
                        >
                          {showPassword ? <VisibilityOff /> : <Visibility />}
                        </IconButton>
                      </InputAdornment>
                    )
                  }}
                  sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3 } }}
                />

                <Button
                  type="submit"
                  variant="contained"
                  fullWidth
                  size="large"
                  disabled={loading}
                  sx={{ mt: 1, py: 1.5, fontSize: '1rem' }}
                >
                  {loading ? <CircularProgress size={24} color="inherit" /> : 'Create Account'}
                </Button>
              </Box>
            </form>
          )}
        </CardContent>
      </Card>
    </Box>
  );
};

export default AuthPages;
