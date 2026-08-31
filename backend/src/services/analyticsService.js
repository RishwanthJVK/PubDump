const { execute } = require("../db/oracle");

async function getTopCitedPublications({ page, limit, offset, year }) {
  const binds = {
    offset,
    limit,
  };

  const yearFilter = year ? "WHERE publication_year = :year" : "";
  if (year) {
    binds.year = Number(year);
  }

  const dataSql = `
    SELECT *
    FROM (
      SELECT
        publication_id,
        title,
        publication_year,
        publication_type,
        venue_name,
        citation_count,
        ROW_NUMBER() OVER (ORDER BY citation_count DESC, publication_year DESC, publication_id) AS rn
      FROM vw_publication_citation_counts
      ${yearFilter}
    )
    WHERE rn > :offset
      AND rn <= :offset + :limit
  `;

  const countSql = `
    SELECT COUNT(*) AS total
    FROM vw_publication_citation_counts
    ${yearFilter}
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

async function getAuthorImpact({ page, limit, offset }) {
  const dataSql = `
    SELECT *
    FROM (
      SELECT
        author_id,
        author_name,
        publication_count,
        total_citations,
        ROW_NUMBER() OVER (ORDER BY total_citations DESC, publication_count DESC, author_id) AS rn
      FROM vw_author_impact
    )
    WHERE rn > :offset
      AND rn <= :offset + :limit
  `;

  const countSql = `
    SELECT COUNT(*) AS total
    FROM vw_author_impact
  `;

  const [dataResult, countResult] = await Promise.all([
    execute(dataSql, { offset, limit }),
    execute(countSql),
  ]);

  return {
    data: dataResult.rows,
    total: countResult.rows[0].TOTAL,
    page,
    limit,
  };
}

async function getCollaborations({ page, limit, offset }) {
  const dataSql = `
    SELECT *
    FROM (
      SELECT
        vcic.institution_id_1,
        i1.institution_name AS institution_name_1,
        vcic.institution_id_2,
        i2.institution_name AS institution_name_2,
        vcic.collaboration_count,
        ROW_NUMBER() OVER (
          ORDER BY vcic.collaboration_count DESC, i1.institution_name, i2.institution_name
        ) AS rn
      FROM vw_cross_institution_collaboration vcic
      JOIN institution i1
        ON i1.institution_id = vcic.institution_id_1
      JOIN institution i2
        ON i2.institution_id = vcic.institution_id_2
    )
    WHERE rn > :offset
      AND rn <= :offset + :limit
  `;

  const countSql = `
    SELECT COUNT(*) AS total
    FROM vw_cross_institution_collaboration
  `;

  const [dataResult, countResult] = await Promise.all([
    execute(dataSql, { offset, limit }),
    execute(countSql),
  ]);

  return {
    data: dataResult.rows,
    total: countResult.rows[0].TOTAL,
    page,
    limit,
  };
}

async function getTrendingKeywords({ page, limit, offset, startYear, endYear }) {
  const binds = {
    offset,
    limit,
  };

  const filters = [];
  if (startYear) {
    binds.startYear = Number(startYear);
    filters.push("publication_year >= :startYear");
  }
  if (endYear) {
    binds.endYear = Number(endYear);
    filters.push("publication_year <= :endYear");
  }

  const whereClause = filters.length ? `WHERE ${filters.join(" AND ")}` : "";

  const dataSql = `
    SELECT *
    FROM (
      SELECT
        keyword_id,
        keyword_name,
        publication_year,
        publication_count,
        ROW_NUMBER() OVER (
          ORDER BY publication_count DESC, publication_year DESC, keyword_name
        ) AS rn
      FROM vw_keyword_frequency_trends
      ${whereClause}
    )
    WHERE rn > :offset
      AND rn <= :offset + :limit
  `;

  const countSql = `
    SELECT COUNT(*) AS total
    FROM vw_keyword_frequency_trends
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

module.exports = {
  getAuthorImpact,
  getCollaborations,
  getTopCitedPublications,
  getTrendingKeywords,
};
