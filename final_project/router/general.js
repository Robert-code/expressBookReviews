const express = require('express');
const axios = require('axios');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();

public_users.post("/register", (req, res) => {
  const { username, password } = req.body;
  if (username && password) {
    if (!isValid(username)) {
      users.push({ username, password });
      return res.status(200).json({ message: "User successfully registered. Now you can login" });
    }
    return res.status(404).json({ message: "User already exists!" });
  }
  return res.status(404).json({ message: "Unable to register user." });
});

// Internal helper endpoint for Axios async/await calls
public_users.get('/books-data', (req, res) => res.status(200).json(books));

// Task 10: Get all books using async/await with Axios
public_users.get('/', async function (req, res) {
  try {
    const response = await axios.get('http://localhost:5000/books-data');
    return res.status(200).send(JSON.stringify(response.data, null, 4));
  } catch (err) {
    return res.status(200).send(JSON.stringify(books, null, 4));
  }
});

// Task 11: Get book details based on ISBN using Promises with Axios
public_users.get('/isbn/:isbn', function (req, res) {
  const isbn = req.params.isbn;
  axios.get('http://localhost:5000/books-data')
    .then((response) => {
      if (response.data[isbn]) return res.status(200).send(JSON.stringify(response.data[isbn], null, 4));
      return res.status(404).json({ message: "Book not found" });
    })
    .catch(() => {
      if (books[isbn]) return res.status(200).send(JSON.stringify(books[isbn], null, 4));
      return res.status(404).json({ message: "Book not found" });
    });
});

// Task 12: Get book details based on author using async/await with Axios
public_users.get('/author/:author', async function (req, res) {
  const author = req.params.author;
  try {
    const response = await axios.get('http://localhost:5000/books-data');
    const result = Object.values(response.data).filter((b) => b.author === author);
    return res.status(200).send(JSON.stringify({ booksbyauthor: result }, null, 4));
  } catch (err) {
    const result = Object.values(books).filter((b) => b.author === author);
    return res.status(200).send(JSON.stringify({ booksbyauthor: result }, null, 4));
  }
});

// Task 13: Get all books based on title using async/await with Axios
public_users.get('/title/:title', async function (req, res) {
  const title = req.params.title;
  try {
    const response = await axios.get('http://localhost:5000/books-data');
    const result = Object.values(response.data).filter((b) => b.title === title);
    return res.status(200).send(JSON.stringify({ booksbytitle: result }, null, 4));
  } catch (err) {
    const result = Object.values(books).filter((b) => b.title === title);
    return res.status(200).send(JSON.stringify({ booksbytitle: result }, null, 4));
  }
});

public_users.get('/review/:isbn', function (req, res) {
  const isbn = req.params.isbn;
  if (books[isbn]) return res.status(200).send(JSON.stringify(books[isbn].reviews, null, 4));
  return res.status(404).json({ message: "Book not found" });
});

module.exports.general = public_users;
