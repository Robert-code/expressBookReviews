const express = require('express');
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

public_users.get('/', async function (req, res) {
  const getBooks = () => new Promise((resolve) => resolve(books));
  const allBooks = await getBooks();
  return res.status(200).send(JSON.stringify(allBooks, null, 4));
});

public_users.get('/isbn/:isbn', function (req, res) {
  const isbn = req.params.isbn;
  new Promise((resolve, reject) => books[isbn] ? resolve(books[isbn]) : reject("Book not found"))
    .then((book) => res.status(200).send(JSON.stringify(book, null, 4)))
    .catch((err) => res.status(404).json({ message: err }));
});
public_users.get('/author/:author', async function (req, res) {
  const author = req.params.author;
  const result = await new Promise((resolve) => resolve(Object.values(books).filter((b) => b.author === author)));
  return res.status(200).send(JSON.stringify({ booksbyauthor: result }, null, 4));
});

public_users.get('/title/:title', async function (req, res) {
  const title = req.params.title;
  const result = await new Promise((resolve) => resolve(Object.values(books).filter((b) => b.title === title)));
  return res.status(200).send(JSON.stringify({ booksbytitle: result }, null, 4));
});

public_users.get('/review/:isbn', function (req, res) {
  const isbn = req.params.isbn;
  if (books[isbn]) return res.status(200).send(JSON.stringify(books[isbn].reviews, null, 4));
  return res.status(404).json({ message: "Book not found" });
});

module.exports.general = public_users;
