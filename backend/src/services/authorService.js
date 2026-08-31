const { execute, oracledb } = require("../db/oracle");
const ApiError = require("../utils/apiError");

async function getAuthors({ page, limit, offset, search }) {
  const binds = {
    offset,
    limit,
  };

  let whereClause = "";

  if (search) {
    binds.search = `%${search.toLowerCase()}%`;
    whereClause = `
      WHERE LOWER(a.first_name) LIKE :search
         OR LOWER(a.last_name) LIKE :search
         OR LOWER(a.full_name) LIKE :search
         OR LOWER(NVL(a.email, '')) LIKE :search
    `;
  }

  const dataSql = `
    SELECT *
    FROM (
      SELECT
        a.author_id,
        a.first_name,
        a.last_name,
        a.full_name,
        a.email,
        a.orcid,
        a.country_code,
        a.created_at,
        COUNT(DISTINCT au.publication_id) AS publication_count,
        COUNT(c.citing_publication_id) AS citation_count,
        ROW_NUMBER() OVER (ORDER BY a.last_name, a.first_name, a.author_id) AS rn
      FROM author a
      LEFT JOIN authorship au
        ON au.author_id = a.author_id
      LEFT JOIN citation c
        ON c.cited_publication_id = au.publication_id
      ${whereClause}
      GROUP BY
        a.author_id,
        a.first_name,
        a.last_name,
        a.full_name,
        a.email,
        a.orcid,
        a.country_code,
        a.created_at
    )
    WHERE rn > :offset
      AND rn <= :offset + :limit
  `;

  const countSql = `
    SELECT COUNT(*) AS total
    FROM author a
    ${whereClause}
  `;

  const [dataResult, countResult] = await Promise.all([
    execute(dataSql, binds),
    execute(countSql, binds),
  ]);

  return {
    data: dataResult.rows,
    total: countResult.rows[0].TOTAL,
    page,
    limit,
  };
}

async function getAuthorById(authorId) {
  const authorSql = `
    SELECT
      a.author_id,
      a.first_name,
      a.last_name,
      a.full_name,
      a.email,
      a.orcid,
      a.country_code,
      a.created_at,
      COUNT(DISTINCT au.publication_id) AS publication_count,
      COUNT(c.citing_publication_id) AS citation_count
    FROM author a
    LEFT JOIN authorship au
      ON au.author_id = a.author_id
    LEFT JOIN citation c
      ON c.cited_publication_id = au.publication_id
    WHERE a.author_id = :authorId
    GROUP BY
      a.author_id,
      a.first_name,
      a.last_name,
      a.full_name,
      a.email,
      a.orcid,
      a.country_code,
      a.created_at
  `;

  const publicationsSql = `
    SELECT
      p.publication_id,
      p.title,
      p.publication_year,
      p.publication_type,
      p.venue_name,
      au.author_order,
      au.corresponding_author,
      COUNT(c.citing_publication_id) AS citation_count
    FROM authorship au
    JOIN publication p
      ON p.publication_id = au.publication_id
    LEFT JOIN citation c
      ON c.cited_publication_id = p.publication_id
    WHERE au.author_id = :authorId
    GROUP BY
      p.publication_id,
      p.title,
      p.publication_year,
      p.publication_type,
      p.venue_name,
      au.author_order,
      au.corresponding_author
    ORDER BY p.publication_year DESC, p.title
  `;

  const affiliationsSql = `
    SELECT
      af.affiliation_id,
      af.start_date,
      af.end_date,
      af.role_title,
      af.is_primary_affiliation,
      i.institution_id,
      i.institution_name,
      i.institution_type,
      i.country_code,
      i.city
    FROM affiliation af
    JOIN institution i
      ON i.institution_id = af.institution_id
    WHERE af.author_id = :authorId
    ORDER BY af.start_date DESC, af.affiliation_id DESC
  `;

  const [authorResult, publicationsResult, affiliationsResult] = await Promise.all([
    execute(authorSql, { authorId }),
    execute(publicationsSql, { authorId }),
    execute(affiliationsSql, { authorId }),
  ]);

  if (!authorResult.rows.length) {
    throw new ApiError(404, "Author not found.");
  }

  return {
    ...authorResult.rows[0],
    publications: publicationsResult.rows,
    affiliations: affiliationsResult.rows,
  };
}

async function createAuthor(payload) {
  const { firstName, lastName, email, orcid, countryCode } = payload;

  if (!firstName || !lastName) {
    throw new ApiError(400, "firstName and lastName are required.");
  }

  const insertSql = `
    INSERT INTO author (first_name, last_name, email, orcid, country_code)
    VALUES (:firstName, :lastName, :email, :orcid, :countryCode)
    RETURNING author_id INTO :authorId
  `;

  const result = await execute(
    insertSql,
    {
      firstName,
      lastName,
      email: email || null,
      orcid: orcid || null,
      countryCode: countryCode || null,
      authorId: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER },
    },
    { autoCommit: true }
  );

  return getAuthorById(result.outBinds.authorId[0]);
}

module.exports = {
  createAuthor,
  getAuthorById,
  getAuthors,
};
