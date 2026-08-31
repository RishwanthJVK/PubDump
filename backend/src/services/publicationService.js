const { execute, getConnection, oracledb } = require("../db/oracle");
const ApiError = require("../utils/apiError");

async function getPublications({ page, limit, offset, search, year, publicationType }) {
  const binds = {
    offset,
    limit,
  };

  const filters = [];

  if (search) {
    binds.search = `%${search.toLowerCase()}%`;
    filters.push("(LOWER(p.title) LIKE :search OR LOWER(NVL(p.venue_name, '')) LIKE :search OR LOWER(NVL(p.doi, '')) LIKE :search)");
  }

  if (year) {
    binds.year = Number(year);
    filters.push("p.publication_year = :year");
  }

  if (publicationType) {
    binds.publicationType = publicationType.toUpperCase();
    filters.push("p.publication_type = :publicationType");
  }

  const whereClause = filters.length ? `WHERE ${filters.join(" AND ")}` : "";

  const dataSql = `
    SELECT *
    FROM (
      SELECT
        p.publication_id,
        p.title,
        p.abstract,
        p.publication_year,
        p.publication_date,
        p.publication_type,
        p.venue_name,
        p.doi,
        p.isbn,
        p.language_code,
        p.created_at,
        COUNT(DISTINCT c.citing_publication_id) AS citation_count,
        LISTAGG(DISTINCT k.keyword_name, ', ') WITHIN GROUP (ORDER BY k.keyword_name) AS keywords,
        ROW_NUMBER() OVER (ORDER BY p.publication_year DESC, p.title, p.publication_id) AS rn
      FROM publication p
      LEFT JOIN citation c
        ON c.cited_publication_id = p.publication_id
      LEFT JOIN publication_keyword pk
        ON pk.publication_id = p.publication_id
      LEFT JOIN keyword k
        ON k.keyword_id = pk.keyword_id
      ${whereClause}
      GROUP BY
        p.publication_id,
        p.title,
        p.abstract,
        p.publication_year,
        p.publication_date,
        p.publication_type,
        p.venue_name,
        p.doi,
        p.isbn,
        p.language_code,
        p.created_at
    )
    WHERE rn > :offset
      AND rn <= :offset + :limit
  `;

  const countSql = `
    SELECT COUNT(*) AS total
    FROM publication p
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

async function getPublicationById(publicationId) {
  const publicationSql = `
    SELECT
      p.publication_id,
      p.title,
      p.abstract,
      p.publication_year,
      p.publication_date,
      p.publication_type,
      p.venue_name,
      p.doi,
      p.isbn,
      p.language_code,
      p.created_at,
      COUNT(DISTINCT c.citing_publication_id) AS citation_count
    FROM publication p
    LEFT JOIN citation c
      ON c.cited_publication_id = p.publication_id
    WHERE p.publication_id = :publicationId
    GROUP BY
      p.publication_id,
      p.title,
      p.abstract,
      p.publication_year,
      p.publication_date,
      p.publication_type,
      p.venue_name,
      p.doi,
      p.isbn,
      p.language_code,
      p.created_at
  `;

  const authorsSql = `
    SELECT
      a.author_id,
      a.full_name,
      au.author_order,
      au.corresponding_author
    FROM authorship au
    JOIN author a
      ON a.author_id = au.author_id
    WHERE au.publication_id = :publicationId
    ORDER BY au.author_order
  `;

  const keywordsSql = `
    SELECT
      k.keyword_id,
      k.keyword_name,
      pk.relevance_score
    FROM publication_keyword pk
    JOIN keyword k
      ON k.keyword_id = pk.keyword_id
    WHERE pk.publication_id = :publicationId
    ORDER BY k.keyword_name
  `;

  const citationsSql = `
    SELECT
      c.cited_publication_id,
      p.title,
      p.publication_year,
      p.publication_type
    FROM citation c
    JOIN publication p
      ON p.publication_id = c.cited_publication_id
    WHERE c.citing_publication_id = :publicationId
    ORDER BY p.publication_year DESC, p.title
  `;

  const citedBySql = `
    SELECT
      c.citing_publication_id,
      p.title,
      p.publication_year,
      p.publication_type
    FROM citation c
    JOIN publication p
      ON p.publication_id = c.citing_publication_id
    WHERE c.cited_publication_id = :publicationId
    ORDER BY p.publication_year DESC, p.title
  `;

  const [publicationResult, authorsResult, keywordsResult, citationsResult, citedByResult] =
    await Promise.all([
      execute(publicationSql, { publicationId }),
      execute(authorsSql, { publicationId }),
      execute(keywordsSql, { publicationId }),
      execute(citationsSql, { publicationId }),
      execute(citedBySql, { publicationId }),
    ]);

  if (!publicationResult.rows.length) {
    throw new ApiError(404, "Publication not found.");
  }

  return {
    ...publicationResult.rows[0],
    authors: authorsResult.rows,
    keywords: keywordsResult.rows,
    references: citationsResult.rows,
    cited_by: citedByResult.rows,
  };
}

async function createPublication(payload) {
  const {
    title,
    abstract,
    publicationYear,
    publicationDate,
    publicationType,
    venueName,
    doi,
    isbn,
    languageCode,
    uploader_id,
    file_path,
    authors = [],
    keywordIds = [],
    citations = [],
  } = payload;

  if (!title || !publicationYear) {
    throw new ApiError(400, "title and publicationYear are required.");
  }

  if (!Array.isArray(authors) || !authors.length) {
    throw new ApiError(400, "At least one author is required for a publication.");
  }

  const connection = await getConnection();

  try {
    const publicationInsertSql = `
      INSERT INTO publication (
        title,
        abstract,
        publication_year,
        publication_date,
        publication_type,
        venue_name,
        doi,
        isbn,
        language_code,
        uploader_id,
        file_path
      )
      VALUES (
        :title,
        :abstract,
        :publicationYear,
        :publicationDate,
        :publicationType,
        :venueName,
        :doi,
        :isbn,
        :languageCode,
        :uploader_id,
        :file_path
      )
      RETURNING publication_id INTO :publicationId
    `;

    const publicationResult = await connection.execute(
      publicationInsertSql,
      {
        title,
        abstract: abstract || null,
        publicationYear,
        publicationDate: publicationDate ? new Date(publicationDate) : null,
        publicationType: (publicationType || "JOURNAL").toUpperCase(),
        venueName: venueName || null,
        doi: doi || null,
        isbn: isbn || null,
        languageCode: languageCode || "en",
        uploader_id: uploader_id || null,
        file_path: file_path || null,
        publicationId: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER },
      }
    );

    const publicationId = publicationResult.outBinds.publicationId[0];

    for (const author of authors) {
      if (!author.authorId || !author.authorOrder) {
        throw new ApiError(400, "Each author entry requires authorId and authorOrder.");
      }

      await connection.execute(
        `
          INSERT INTO authorship (
            publication_id,
            author_id,
            author_order,
            corresponding_author,
            contribution_note
          )
          VALUES (
            :publicationId,
            :authorId,
            :authorOrder,
            :correspondingAuthor,
            :contributionNote
          )
        `,
        {
          publicationId,
          authorId: author.authorId,
          authorOrder: author.authorOrder,
          correspondingAuthor: author.correspondingAuthor === "Y" ? "Y" : "N",
          contributionNote: author.contributionNote || null,
        }
      );
    }

    for (const keywordId of keywordIds) {
      await connection.execute(
        `
          INSERT INTO publication_keyword (
            publication_id,
            keyword_id
          )
          VALUES (
            :publicationId,
            :keywordId
          )
        `,
        {
          publicationId,
          keywordId,
        }
      );
    }

    for (const citedPublicationId of citations) {
      await connection.execute(
        `
          INSERT INTO citation (
            citing_publication_id,
            cited_publication_id
          )
          VALUES (
            :publicationId,
            :citedPublicationId
          )
        `,
        {
          publicationId,
          citedPublicationId,
        }
      );
    }

    await connection.commit();
    return getPublicationById(publicationId);
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    await connection.close();
  }
}

module.exports = {
  createPublication,
  getPublicationById,
  getPublications,
};
