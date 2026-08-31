const publicationService = require("../services/publicationService");
const { buildPagedResponse, parsePagination } = require("../utils/pagination");

async function listPublications(req, res) {
  const pagination = parsePagination(req.query);
  const result = await publicationService.getPublications({
    ...pagination,
    search: req.query.search || "",
    year: req.query.year,
    publicationType: req.query.publicationType,
  });

  res.json(buildPagedResponse(result));
}

async function getPublication(req, res) {
  const publication = await publicationService.getPublicationById(Number(req.params.id));
  res.json(publication);
}

async function createPublication(req, res) {
  const publicationData = {
    ...req.body,
    uploader_id: req.user.id,
    file_path: req.file ? req.file.path : null,
  };
  const publication = await publicationService.createPublication(publicationData);
  res.status(201).json(publication);
}

module.exports = {
  createPublication,
  getPublication,
  listPublications,
};
