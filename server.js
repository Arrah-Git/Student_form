const express = require('express');
const mysql = require('mysql2');
const path = require('path');
const cors = require('cors');
const bcrypt = require('bcrypt');
const saltRounds = 10;

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(express.static(path.join(__dirname, 'public')));

const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'student_db'
});

db.connect((err) => {
    if (err) {
        console.error('Database connection failed:', err.message);
    } else {
        console.log('Database Connected Successfully!');
    }
});

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/users', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'user.html'));
});

app.post('/addstudent', (req, res) => {
    console.log('Received Form Data:', req.body);

    const { 
        firstname, lastname, department, idno, session, 
        semester, bloodgroup, dob, mobile_no, email, 
        password, permanentaddress, presentaddress 
    } = req.body;

    if (!password) {
        return res.status(400).send("Password field is required!");
    }

    bcrypt.hash(password, saltRounds, (err, hash) => {
        if (err) {
            console.error('Error hashing password:', err);
            return res.status(500).send('Error hashing password');
        }

        const query = `INSERT INTO users 
        (firstname, lastname, department, idno, session, semester, bloodgroup, dob, mobile_no, email, password, permanentaddress, presentaddress) 
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

        db.query(query, [firstname, lastname, department, idno, session, semester, bloodgroup, dob, mobile_no, email, hash, permanentaddress, presentaddress], (dbErr, result) => {
            if (dbErr) {
                console.error('Database Error details:', dbErr);
                return res.status(500).send(`
                    <div style="color: red; text-align: center; margin-top: 50px; font-family: sans-serif;">
                        <h2>Database Error!</h2>
                        <p><b>Reason:</b> ${dbErr.sqlMessage}</p>
                        <a href="/">Go back and try again</a>
                    </div>
                `);
            } else {
                console.log('Data inserted successfully!');
                return res.status(200).send(`
                    <div style="color: green; text-align: center; margin-top: 50px; font-family: sans-serif;">
                        <h2>Data Inserted Successfully!</h2>
                        <a href="/">Go Back to Form</a>
                    </div>
                `);
            }
        });
    });
});

app.get('/info', (req, res) => {
    const query = 'SELECT * FROM users';
    db.query(query, (err, results) => {
        if (err) {
            console.error('Error fetching data from database:', err);
            return res.status(500).send('Error fetching data from database');
        } else {
            console.log('Data fetched successfully');
            console.log(results);

            if (results.length > 0) {
                bcrypt.compare("abcd", results[0].password).then(function(result) {
                    console.log('password match:' + result);
                });
            }

            return res.status(200).json(results);
        }
    });
});

const port = 3000;
app.listen(port, () => {
    console.log(`Server is running at http://localhost:${port}`);
});