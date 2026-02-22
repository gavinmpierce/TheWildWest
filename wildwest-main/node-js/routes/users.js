// routes/users.js
const express = require('express');
const router = express.Router();
const { validatePassword, hashPassword, comparePassword } = require('../modules/password-utils');
const { db, getUser , updateEmail, updateUsername, updatePassword, updateCommentAuthor, updateCommentDisplay, updateCommentColors, getCommentsByUser } = require('../database');


// get a profile based off a username
router.get('/profile/:username', (req, res) => {

  // grab the username to search later
  const profileUsername = req.params.username;
  const currentUser = getUser(profileUsername)

  // grab all that users comments
  const userComments = getCommentsByUser(profileUsername)
  
  // if the user is logged in show the profile else redirect home
  if(req.session.isLoggedIn){
        return res.render('user-profile',{users: req.session.username, user: currentUser, comments: userComments});
    } 
  else {
        return res.redirect('/');
    }
});

// get the user edit page
router.get('/edit/profile', (req, res) => {
  if(req.session.isLoggedIn){
        return res.render('profile',{users: req.session.username});
    } 
  else {
        return res.redirect('/');
    }
});

// if someone wants to edit their profile
router.post('/edit/profile', async (req, res) => {
  const {email, username, password, display_name, name_color} = req.body
  const currentName = req.session.username
  if(!req.session.isLoggedIn){
        return res.redirect('/');
  }

  try {
    // Make 2 separate updates because username changes must be last
    if (username){
      // double check username isn't taken
      const existingUser = db.prepare('SELECT id FROM users WHERE username = ?').get(username);
      if (existingUser){
          return res.redirect('/edit/profile');
      }

      if(email){
        // update email
        updateEmail(currentName, email)
      }
      if(password){
        // check if it follows rules
        const validation = validatePassword(password);
        if (!validation.valid) {
          return res.redirect('/edit/profile');
        }

        // Hash the password before storing
        const passwordHash = await hashPassword(password);
        updatePassword(currentName,passwordHash)
      }
      if(display_name){
        // update comment
        updateCommentDisplay(display_name,currentName)
      }
      if(name_color){
        // update comment
        updateCommentColors(name_color,currentName)
      }
      // update session comment author and username
      updateCommentAuthor(username,currentName)
      updateUsername(username,currentName)
      req.session.username = username
        
    } else {
      if(email){
        updateEmail(currentName, email)
      }
      if(password){
        const validation = validatePassword(password);
        if (!validation.valid) {
          return res.redirect('/edit/profile');
        }
        const passwordHash = await hashPassword(password);
        updatePassword(currentName,passwordHash)
      }
      if(display_name){
        updateCommentDisplay(display_name,currentName)
      }
      if(name_color){
        updateCommentColors(name_color,currentName)
      }
    }

    return res.redirect('/edit/profile');

  } catch (error) {
    console.error('Profile update error:', error);
    return res.redirect('/edit/profile');
  }
});

// GET user by ID
router.get('/:id', (req, res) => {
  try {
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.params.id);
    if (user) {
      return res.json(user);
    } else {
      return res.redirect('/'); // redirect instead of JSON error
    }
  } catch (error) {
    console.error('Error fetching user by ID:', error);
    return res.redirect('/');
  }
});

module.exports = router;