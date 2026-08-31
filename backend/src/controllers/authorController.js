const authorService = require("../services/authorService");
const { buildPagedResponse, parsePagination } = require("../utils/pagination");

async function listAuthors(req, res) {
  const pagination = parsePagination(req.query);
  const result = await authorService.getAuthors({
    ...pagination,
    search: req.query.search || "",
  });

  res.json(buildPagedResponse(result));
}

async function getAuthor(req, res) {
  const author = await authorService.getAuthorById(Number(req.params.id));
  res.json(author);
}

async function createAuthor(req, res) {
  const author = await authorService.createAuthor(req.body);
  res.status(201).json(author);
}

module.exports = {
  createAuthor,
  getAuthor,
  listAuthors,
};
