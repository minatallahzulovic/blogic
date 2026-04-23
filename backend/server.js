const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const app = express();

app.use(cors());
app.use(express.json());

// Baza - kreira se automatski
const db = new sqlite3.Database('blogic.db');

// Kreiraj tabele
db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT,
    password TEXT
)`);

db.run(`CREATE TABLE IF NOT EXISTS posts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT,
    content TEXT,
    user_id INTEGER
)`);

// REGISTRACIJA
app.post('/register', (req, res) => {
    const { username, password } = req.body;
    db.run(`INSERT INTO users (username, password) VALUES (?, ?)`, [username, password], function(err) {
        if (err) {
            res.json({ success: false, message: 'Korisnik već postoji' });
        } else {
            res.json({ success: true, message: 'Registracija uspješna', userId: this.lastID });
        }
    });
});

// PRIJAVA
app.post('/login', (req, res) => {
    const { username, password } = req.body;
    db.get(`SELECT * FROM users WHERE username = ? AND password = ?`, [username, password], (err, user) => {
        if (user) {
            res.json({ success: true, message: 'Prijava uspješna', user: user });
        } else {
            res.json({ success: false, message: 'Pogrešno korisničko ime ili lozinka' });
        }
    });
});

// DOHVATI SVE POSTOVE
app.get('/posts', (req, res) => {
    db.all(`SELECT posts.*, users.username FROM posts JOIN users ON posts.user_id = users.id ORDER BY posts.id DESC`, (err, posts) => {
        res.json(posts);
    });
});

// DODAJ POST
app.post('/posts', (req, res) => {
    const { title, content, user_id } = req.body;
    db.run(`INSERT INTO posts (title, content, user_id) VALUES (?, ?, ?)`, [title, content, user_id], function(err) {
        if (err) {
            res.json({ success: false });
        } else {
            res.json({ success: true, id: this.lastID });
        }
    });
});

// OBRISI POST
app.delete('/posts/:id', (req, res) => {
    db.run(`DELETE FROM posts WHERE id = ?`, [req.params.id], () => {
        res.json({ success: true });
    });
});

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`✅ Blogić server radi na http://localhost:${PORT}`);
});