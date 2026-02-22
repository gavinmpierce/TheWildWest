// routes/auth.js
const express = require('express');
const router = express.Router();
const { db, insertUser, getUser, updateLoginAttempts, getMe } = require('../database');
const { validatePassword, hashPassword, comparePassword } = require('../modules/password-utils');
const loginTracker = require('../modules/login-tracker');
const { checkLoginLockout, getClientIP } = require('../modules/auth-middleware');
const SQLiteStore = require('../modules/sqlite-session-store');

// get the register page
router.get('/register', (req,res) => {
    res.render('register');
});

// send to login page
router.get('/login',(req,res) => {
    res.render('login');
});

// log them out
router.get('/logout',(req,res) => {
    req.session.isLoggedIn = false;
    req.session.destroy((err) => {
        if (err) {
            console.log('Error destroying session:', err);
        }
        res.redirect('/');
    });
});

/*
 POST /register - Register a new user
*/
router.post('/register', async (req, res) => {
  try {
    const { email, username, password, display_name } = req.body;
    
    if (!email || !username || !password) {
      return res.redirect('/register');
    }
    
    const validation = validatePassword(password);
    if (!validation.valid) {
      return res.redirect('/register');
    }
    
    const existingUser = db.prepare('SELECT id FROM users WHERE username = ?').get(username);
    if (existingUser) {
      return res.redirect('/register');
    }
    
    const passwordHash = await hashPassword(password);

    insertUser(
        username,
        passwordHash,
        email,
        display_name || username
    );

    console.log(`User: ${username} created`);

    return res.redirect('/login');
    
  } catch (error) {
    console.error('Registration error:', error);
    return res.redirect('/register');
  }
});

/*
 POST /login - Authenticate user
*/
router.post('/login', checkLoginLockout, async (req, res) => {
  try {
    const { username, password } = req.body;
    const ipAddress = getClientIP(req);
    
    if (!username || !password) {
      if (username) {
        loginTracker.recordAttempt(ipAddress, username, false);
      }
      return res.redirect('/login');
    }
    
    const user = getUser(username);
    
    if (!user) {
      loginTracker.recordAttempt(ipAddress, username, false);
      return res.redirect('/login');
    }

    const passwordMatch = await comparePassword(password, user.password_hash);
    
    if (!passwordMatch) {
      loginTracker.recordAttempt(ipAddress, username, false);
      return res.redirect('/login');
    }
    
    loginTracker.recordAttempt(ipAddress, username, true);
    updateLoginAttempts(user.id);
    
    req.session.userId = user.id;
    req.session.username = user.username;
    req.session.isLoggedIn = true;

    console.log(`User: ${username} signed in`);
    
    return res.redirect('/');
    
  } catch (error) {
    console.error('Login error:', error);
    return res.redirect('/login');
  }
});

/*
 POST /logout - Logout user
*/
router.post('/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      console.error('Logout error:', err);
      return res.redirect('/');
    }
    return res.redirect('/');
  });
});

/*
 GET /me - Get current user info
*/
router.get('/me', (req, res) => {
  if (!req.session || !req.session.userId) {
    return res.redirect('/login');
  }
  
  const user = getMe().get(req.session.userId);
  
  if (!user) {
    return res.redirect('/login');
  }
  
  res.json({ user });
});

module.exports = router;