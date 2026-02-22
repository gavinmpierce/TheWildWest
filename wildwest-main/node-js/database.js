const Database = require('better-sqlite3');
const path = require('path');

// Connect to database file
const dbPath = path.join(__dirname, 'databases', 'myapp.db');
console.log("happening")
const db = new Database(dbPath);

// creates a user
function insertUser(username, password_hash, email, display_name) {
  const stmt = db.prepare(`INSERT INTO users (username, password_hash, email, display_name) VALUES (?, ?, ?, ?)`);

  const result = stmt.run(username, password_hash, email, display_name);
  return result.lastInsertRowid;
}

// gets a user
function getUser(username){
  const user = db.prepare('SELECT * FROM users WHERE username = ?').get(username);
  return user
}

// inserts a comment
function insertComments(title, author, author_display, content) {
  const stmt = db.prepare('INSERT INTO comments (title, author, author_display, content) VALUES (?, ?, ?, ?)');
  stmt.run(title, author, author_display, content);
}

// returns a comment
function returnComments(){
  const stmt = db.prepare(`SELECT id, name_color, title, author, author_display, content, date FROM comments ORDER BY date DESC`);
  return stmt.all();
}

// updates your login attempts
function updateLoginAttempts(user) {
  db.prepare('UPDATE users SET last_login = CURRENT_TIMESTAMP WHERE id = ?').run(user);
}

// gets you
function getMe(){
  const user = db.prepare('SELECT id, username, created_at, last_login FROM users WHERE id = ?')
  return user
}

// updates username
function updateUsername(newUsername,username){
  const updateStmt = db.prepare(`UPDATE users SET username = ? WHERE username = ?`);
  updateStmt.run(newUsername, username);
}

// updates password
function updatePassword(username,hashPass){
  const updateStmt = db.prepare(`UPDATE users SET password_hash = ? WHERE username = ?`);
  updateStmt.run(hashPass, username);
}

// updates email
function updateEmail(username,email){
  const updateStmt = db.prepare(`UPDATE users SET email = ? WHERE username = ?`);
  updateStmt.run(email, username);
}

// updates comment's author
function updateCommentAuthor(newUsername, username) {
  const updateStmt = db.prepare(`UPDATE comments SET author = ? WHERE author = ?`);
  updateStmt.run(newUsername, username);
}

// updates the comments authors display name
function updateCommentDisplay(newDisplay, username) {
  const updateStmt = db.prepare(`UPDATE comments SET author_display = ? WHERE author = ?`);
  updateStmt.run(newDisplay, username);
}

// update the color of the comment name display
function updateCommentColors(color,username) {
  const updateStmt = db.prepare(`UPDATE users SET name_color = ? WHERE username = ?`);
  updateStmt.run(color,username)

  const userStmt = db.prepare(`SELECT name_color FROM users WHERE username = ?`);
  const user = userStmt.get(username);

  const commentStmt = db.prepare(`UPDATE comments SET name_color = ? WHERE author = ?`);
  commentStmt.run(user.name_color, username);
}

// get comments by a username
function getCommentsByUser(username) {
  const stmt = db.prepare(`SELECT id, name_color, title, author, author_display, content, date FROM comments WHERE author = ? ORDER BY date DESC`);
  return stmt.all(username);
}


// Create tables if they don't exist
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    display_name TEXT NOT NULL,
    name_color TEXT DEFAULT '#000000',
    last_login DATETIME DEFAULT CURRENT_TIMESTAMP,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

db.exec(`
  CREATE TABLE IF NOT EXISTS comments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name_color TEXT DEFAULT '#000000',
    title TEXT NOT NULL,
    author TEXT NOT NULL,
    author_display TEXT NOT NULL,
    content TEXT NOT NULL,
    date DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

db.exec(`
  CREATE TABLE IF NOT EXISTS sessions (
    sid TEXT PRIMARY KEY,
    sess TEXT NOT NULL,
    expire INTEGER NOT NULL
  )
`);

// Create login_attempts table for tracking failed login attempts by IP and username
db.exec(`
  CREATE TABLE IF NOT EXISTS login_attempts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ip_address TEXT NOT NULL,
    username TEXT NOT NULL,
    attempt_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    success INTEGER DEFAULT 0
  )
`);

// Create index for faster lookups on IP address and username combination
db.exec(`
  CREATE INDEX IF NOT EXISTS idx_login_attempts_ip_username 
  ON login_attempts(ip_address, username, attempt_time)
`);

module.exports = {
  db,
  insertUser,
  getUser,
  insertComments,
  returnComments,
  updateLoginAttempts,
  getMe,
  updateEmail,
  updateUsername,
  updatePassword,
  updateCommentAuthor,
  updateCommentDisplay,
  updateCommentColors,
  getCommentsByUser
};
