const ApiError = require("./apiError");

function parsePagination(query) {
  const page = Number.parseInt(query.page, 10) || 1;
  const limit = Number.parseInt(query.limit, 10) || 10;

  if (page < 1 || limit < 1 || limit > 100) {
    throw new ApiError(400, "Pagination parameters must use page >= 1 and limit between 1 and 100.");
  }

  return {
    page,
    limit,
    offset: (page - 1) * limit,
  };
}

function buildPagedResponse({ data, page, limit, total }) {
  return {
    data,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

module.exports = {
  buildPagedResponse,
  parsePagination,
};
