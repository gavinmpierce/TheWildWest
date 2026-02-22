const express = require('express');
const session = require('express-session');

const SQLiteStore = require('./modules/sqlite-session-store');
const authRoutes = require('./routes/auth')
const userRoutes = require('./routes/users')
const { handleError, notFound } = require('./modules/error-handler');
const { validatePassword, hashPassword, comparePassword } = require('./modules/password-utils');
const loginTracker = require('./modules/login-tracker');
const { requireAuth, checkLoginLockout, getClientIP } = require('./modules/auth-middleware');
const { db, insertUser, insertComments, returnComments, getUser } = require('./database');


const app = express();
const path = require('path');
const hbs = require('hbs');
const cookieParser = require('cookie-parser');

app.set('view engine', 'hbs');
// find the views
app.set('views', path.join(__dirname, 'views'));

app.set('trust proxy', 1);


// find the partials
hbs.registerPartials(path.join(__dirname, 'views', 'partials'));

// Middleware
app.use(express.json()); // Parse JSON bodies
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));

const sessionStore = new SQLiteStore({
  db: path.join(__dirname, 'myapp.db'),
  table: 'sessions'
});

// parses form submissions
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser()); 


const PORT = process.env.PORT || 4444;

app.use(express.static('public'));

// session cookie with max age and secret
app.use(session({
  store: sessionStore,
  secret: process.env.SESSION_SECRET || 'scooby',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: true, // Set to true if using HTTPS
    maxAge: 24 * 60 * 60 * 1000 // 24 hours
  }
}));


// Routes
app.use('/api/auth', authRoutes);
app.use('/api/user', userRoutes)

// Protected route example (doing this manually by sending)
app.get('/api/protected', requireAuth, (req, res) => {
  res.send(`Protected route that needs authentication. User: ${req.session.username} ID: ${req.session.userId}`);
});

app.get('/',(req,res) => {
    if(req.session.isLoggedIn){
        res.render('main',{users: req.session.username});
    } else {
        res.render('main');
    }
});

// get the comments page with the comments
app.get('/comments', (req, res) => {
    const comments = returnComments();

    if (req.session.isLoggedIn) {
        res.render('comments', {users: req.session.username, comments});
    } else {
        res.render('comments', { comments });
    }
});

// get the new comment page if they arent logged in send them home
app.get('/comment/new',(req,res) => {
    if(req.session.isLoggedIn){
        res.render('newcomment',{users: req.session.username});
    } else {
        res.render('/');
    }
})

// gets the infromation they enter and creates a comment
app.post('/comment/new',(req,res) => {
    // set what they enter into a variable
    const title = req.body.title;
    const content = req.body.content;
    
    // get information for comments
    if (title && content && req.session.isLoggedIn) {
        // Set comment
        // Insert new comment into database

        const user = getUser(req.session.username)

        insertComments(title, user.username, user.display_name , content);

        res.redirect('/comments');
    }
    else{
        res.json({ message: 'error in posting new comment' });
    }
})


let server = app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`)
});

process.on('SIGTERM', () => {
    server.close(() => {
        console.log('Server closed, exiting')
        process.exit()
    })
})