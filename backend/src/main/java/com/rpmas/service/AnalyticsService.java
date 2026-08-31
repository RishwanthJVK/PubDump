package com.rpmas.service;

import java.sql.CallableStatement;
import java.sql.Connection;
import java.sql.ResultSet;
import java.sql.ResultSetMetaData;
import java.sql.Types;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import javax.sql.DataSource;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

@Service
public class AnalyticsService {

    private final JdbcTemplate jdbcTemplate;
    private final DataSource dataSource;

    public AnalyticsService(JdbcTemplate jdbcTemplate, DataSource dataSource) {
        this.jdbcTemplate = jdbcTemplate;
        this.dataSource = dataSource;
    }

    public Map<String, Object> getSummary() {
        Map<String, Object> summary = new LinkedHashMap<>();
        summary.put("authors", jdbcTemplate.queryForObject("SELECT COUNT(*) FROM author", Integer.class));
        summary.put("publications", jdbcTemplate.queryForObject("SELECT COUNT(*) FROM publication", Integer.class));
        summary.put("institutions", jdbcTemplate.queryForObject("SELECT COUNT(*) FROM institution", Integer.class));
        summary.put("citations", jdbcTemplate.queryForObject("SELECT COUNT(*) FROM citation", Integer.class));
        return summary;
    }

    public List<Map<String, Object>> topCitedPublications() {
        return jdbcTemplate.queryForList("""
            SELECT publication_id, title, link, publication_year, publication_type, venue_name, citation_count, citation_rank
            FROM vw_top_cited_publications
            ORDER BY citation_rank, title
            """);
    }

    public List<Map<String, Object>> authorImpactMetrics() {
        return jdbcTemplate.queryForList("""
            SELECT author_id, author_name, publication_count, total_citations, h_index
            FROM vw_author_impact_metrics
            ORDER BY total_citations DESC, publication_count DESC, author_name
            """);
    }

    public List<Map<String, Object>> institutionCollaborations() {
        return jdbcTemplate.queryForList("""
            SELECT institution_id_1, institution_name_1, institution_id_2, institution_name_2, joint_publication_count
            FROM vw_institution_collaboration_stats
            ORDER BY joint_publication_count DESC, institution_name_1, institution_name_2
            """);
    }

    public List<Map<String, Object>> keywordTrends() {
        return jdbcTemplate.queryForList("""
            SELECT publication_year, keyword_id, keyword_name, publication_count, avg_relevance
            FROM vw_keyword_research_trends
            ORDER BY publication_year DESC, publication_count DESC, keyword_name
            """);
    }

    public List<Map<String, Object>> publicationsPerYear() {
        return jdbcTemplate.queryForList("""
            SELECT publication_year, COUNT(*) AS publications_count
            FROM publication
            GROUP BY publication_year
            ORDER BY publication_year
            """);
    }

    public List<Map<String, Object>> hIndex() {
        return jdbcTemplate.queryForList("""
            SELECT author_id, author_name, h_index
            FROM vw_author_impact_metrics
            ORDER BY h_index DESC, author_name
            """);
    }

    public Map<String, Object> getCitationCountByProcedure(Long publicationId) {
        try (Connection connection = dataSource.getConnection();
             CallableStatement statement = connection.prepareCall("{call publication_analytics_pkg.get_publication_citation_count(?, ?)}")) {
            statement.setLong(1, publicationId);
            statement.registerOutParameter(2, Types.NUMERIC);
            statement.execute();

            Map<String, Object> response = new LinkedHashMap<>();
            response.put("publicationId", publicationId);
            response.put("citationCount", statement.getInt(2));
            return response;
        } catch (Exception ex) {
            throw new IllegalStateException("Unable to execute citation count procedure: " + ex.getMessage(), ex);
        }
    }

    public List<Map<String, Object>> getTopAuthorsByProcedure(Integer limit) {
        return executeCursorProcedure("{call publication_analytics_pkg.get_top_authors_by_publication_count(?, ?)}", limit == null ? 10 : limit);
    }

    public List<Map<String, Object>> getCoauthorNetwork(Long authorId) {
        return executeCursorProcedure("{call publication_analytics_pkg.get_coauthor_network(?, ?)}", authorId);
    }

    private List<Map<String, Object>> executeCursorProcedure(String sql, Object inputParameter) {
        try (Connection connection = dataSource.getConnection();
             CallableStatement statement = connection.prepareCall(sql)) {
            if (inputParameter instanceof Integer value) {
                statement.setInt(1, value);
            } else if (inputParameter instanceof Long value) {
                statement.setLong(1, value);
            } else {
                throw new IllegalArgumentException("Unsupported procedure parameter.");
            }

            statement.registerOutParameter(2, Types.REF_CURSOR);
            statement.execute();

            try (ResultSet resultSet = (ResultSet) statement.getObject(2)) {
                return mapResultSet(resultSet);
            }
        } catch (Exception ex) {
            throw new IllegalStateException("Unable to execute procedure: " + ex.getMessage(), ex);
        }
    }

    private List<Map<String, Object>> mapResultSet(ResultSet resultSet) throws Exception {
        List<Map<String, Object>> rows = new ArrayList<>();
        ResultSetMetaData metaData = resultSet.getMetaData();

        while (resultSet.next()) {
            Map<String, Object> row = new LinkedHashMap<>();
            for (int index = 1; index <= metaData.getColumnCount(); index++) {
                row.put(metaData.getColumnLabel(index), resultSet.getObject(index));
            }
            rows.add(row);
        }

        return rows;
    }
}
