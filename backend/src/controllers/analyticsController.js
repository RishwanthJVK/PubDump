const analyticsService = require("../services/analyticsService");
const { buildPagedResponse, parsePagination } = require("../utils/pagination");

async function getTopCited(req, res) {
  const pagination = parsePagination(req.query);
  const result = await analyticsService.getTopCitedPublications({
    ...pagination,
    year: req.query.year,
  });

  res.json(buildPagedResponse(result));
}

async function getAuthorImpact(req, res) {
  const pagination = parsePagination(req.query);
  const result = await analyticsService.getAuthorImpact(pagination);
  res.json(buildPagedResponse(result));
}

async function getCollaborations(req, res) {
  const pagination = parsePagination(req.query);
  const result = await analyticsService.getCollaborations(pagination);
  res.json(buildPagedResponse(result));
}

async function getTrendingKeywords(req, res) {
  const pagination = parsePagination(req.query);
  const result = await analyticsService.getTrendingKeywords({
    ...pagination,
    startYear: req.query.startYear,
    endYear: req.query.endYear,
  });

  res.json(buildPagedResponse(result));
}

module.exports = {
  getAuthorImpact,
  getCollaborations,
  getTopCited,
  getTrendingKeywords,
};
