import {
  fetchAuthorImpact,
  fetchCitationCount,
  fetchCollaborations,
  fetchCoauthors,
  fetchHIndex,
  fetchPublicationsPerYear,
  fetchTopAuthorsProcedure,
  fetchTopCited,
  fetchSummary,
} from "../api/analytics";
import { fetchAuthors, fetchAuthorById, deleteAuthor } from "../api/authors";
import ChartCard from "../components/common/ChartCard";
import DataState from "../components/common/DataState";
import PageHeader from "../components/common/PageHeader";
import TableCard from "../components/common/TableCard";
import StatsGrid from "../components/common/StatsGrid";
import useAsyncData from "../hooks/useAsyncData";
import useSortedData from "../hooks/useSortedData";
import { useAuth } from "../context/AuthContext";
import { useState } from "react";

function AnalyticsDashboardPage() {
  const { user } = useAuth();
  const [authorQuery, setAuthorQuery] = useState("");
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [selectedAuthorId, setSelectedAuthorId] = useState(null);

  const { data, loading, error } = useAsyncData(async () => {
    const [
      summary,
      topCited,
      authorImpact,
      collaborations,
      publicationsPerYear,
      hIndex,
      citationProcedure,
      topAuthorsProcedure,
      coauthors,
    ] = await Promise.all([
      fetchSummary(),
      fetchTopCited(),
      fetchAuthorImpact(),
      fetchCollaborations(),
      fetchPublicationsPerYear(),
      fetchHIndex(),
      fetchCitationCount(1),
      fetchTopAuthorsProcedure(5),
      fetchCoauthors(1),
    ]);

    return {
      summary,
      topCited,
      authorImpact,
      collaborations,
      publicationsPerYear,
      hIndex,
      citationProcedure,
      topAuthorsProcedure,
      coauthors,
    };
  }, [refreshTrigger]);

  const { data: authors, loading: authorsLoading } = useAsyncData(async () => {
    return fetchAuthors({ query: authorQuery });
  }, [authorQuery, refreshTrigger]);

  const { data: selectedAuthor, loading: authorDetailLoading } = useAsyncData(async () => {
    if (!selectedAuthorId) return null;
    return fetchAuthorById(selectedAuthorId);
  }, [selectedAuthorId]);

  const handleDeleteAuthor = async (authorId) => {
    if (window.confirm("Are you sure you want to delete this author?")) {
      try {
        await deleteAuthor(authorId);
        if (selectedAuthorId === authorId) setSelectedAuthorId(null);
        setRefreshTrigger(p => p + 1);
      } catch (e) {
        alert("Failed to delete author: " + e.message);
      }
    }
  };

  // Sort hooks
  const topCitedSort = useSortedData(data?.topCited || []);
  const authorImpactSort = useSortedData(data?.authorImpact || []);
  const collabSort = useSortedData(data?.collaborations || []);
  const hIndexSort = useSortedData(data?.hIndex || []);
  const topAuthorsSort = useSortedData(data?.topAuthorsProcedure || []);
  const coauthorSort = useSortedData(data?.coauthors || []);
  const authorSort = useSortedData(authors || []);

  const stats = data?.summary ? [
    { label: "Authors", value: data.summary.authors, helper: "Registered researchers" },
    { label: "Publications", value: data.summary.publications, helper: "Tracked scholarly outputs" },
    { label: "Institutions", value: data.summary.institutions, helper: "Connected affiliations" },
    { label: "Citations", value: data.summary.citations, helper: "Recursive publication links" },
  ] : [];

  // Chart data transformations
  const pubsByYearChart = data?.publicationsPerYear
    ?.slice()
    .sort((a, b) => a.PUBLICATION_YEAR - b.PUBLICATION_YEAR)
    .map(r => ({ year: String(r.PUBLICATION_YEAR), count: r.PUBLICATIONS_COUNT }));

  const topAuthorsChart = data?.topAuthorsProcedure
    ?.slice(0, 7)
    .map(r => ({ name: r.AUTHOR_NAME?.split(" ").pop(), citations: r.TOTAL_CITATIONS }));

  return (
    <div className="page-stack">
      <PageHeader
        title="Analytics"
        description="Explore research impact, publication trends, and collaboration networks across the platform."
      />

      <DataState loading={loading} error={error} empty={!data}>
        <>
          <StatsGrid items={stats} />
          
          {user?.role === "ADMIN" && (
            <section className="panel" style={{ marginBottom: '1.5rem' }}>
              <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                <input
                  type="text"
                  className="search-input"
                  placeholder="🔍  Search authors by name or email (Admin Management)..."
                  value={authorQuery}
                  onChange={(e) => setAuthorQuery(e.target.value)}
                />
                <DataState loading={authorsLoading} empty={!authors}>
                  <TableCard
                    title="Registered Author Management"
                    columns={[
                      { label: "Author", key: "FULL_NAME" },
                      { label: "Email", key: "EMAIL" },
                      { label: "Country", key: "COUNTRY_CODE" },
                      { label: "Publications", key: "PUBLICATION_COUNT" },
                      { label: "" },
                    ]}
                    rows={authorSort.sorted}
                    sortKey={authorSort.sortKey}
                    sortDir={authorSort.sortDir}
                    onSort={authorSort.requestSort}
                    renderRow={(row) => (
                      <>
                        <tr
                          key={row.AUTHOR_ID}
                          className="clickable-row"
                          onClick={() => setSelectedAuthorId(prev => prev === row.AUTHOR_ID ? null : row.AUTHOR_ID)}
                          style={selectedAuthorId === row.AUTHOR_ID ? { background: "rgba(37,99,235,0.06)" } : {}}
                        >
                          <td style={{ fontWeight: 500 }}>{row.FULL_NAME}</td>
                          <td>{row.EMAIL || "—"}</td>
                          <td>{row.COUNTRY_CODE || "—"}</td>
                          <td>{row.PUBLICATION_COUNT}</td>
                          <td>
                            <button
                              title="Delete author"
                              onClick={(e) => { e.stopPropagation(); handleDeleteAuthor(row.AUTHOR_ID); }}
                              style={{ backgroundColor: "transparent", color: "#e11d48", border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", padding: "4px", borderRadius: "6px", transition: "background 0.2s" }}
                            >
                              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M3 6h18" /><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" /><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
                              </svg>
                            </button>
                          </td>
                        </tr>
                        {selectedAuthorId === row.AUTHOR_ID && (
                          <tr key={`detail-${row.AUTHOR_ID}`}>
                            <td colSpan={5} style={{ padding: 0 }}>
                              <div style={{ padding: "1rem 1.25rem", background: "rgba(37,99,235,0.03)", borderTop: "1px solid rgba(37,99,235,0.1)", borderBottom: "1px solid rgba(37,99,235,0.1)" }}>
                                {authorDetailLoading ? (
                                  <p style={{ margin: 0, color: "var(--text-muted)" }}>Loading profile…</p>
                                ) : selectedAuthor ? (
                                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: "0.75rem 1.5rem" }}>
                                    <div>
                                      <p className="stat-label" style={{ fontSize: "0.75rem", marginBottom: "0.2rem" }}>Full Name</p>
                                      <strong>{selectedAuthor.FULL_NAME}</strong>
                                    </div>
                                    {selectedAuthor.EMAIL && <div>
                                      <p className="stat-label" style={{ fontSize: "0.75rem", marginBottom: "0.2rem" }}>Email</p>
                                      <span>{selectedAuthor.EMAIL}</span>
                                    </div>}
                                    {selectedAuthor.ORCID && <div>
                                      <p className="stat-label" style={{ fontSize: "0.75rem", marginBottom: "0.2rem" }}>ORCID</p>
                                      <span style={{ fontFamily: "monospace", fontSize: "0.85rem" }}>{selectedAuthor.ORCID}</span>
                                    </div>}
                                    {selectedAuthor.COUNTRY_CODE && <div>
                                      <p className="stat-label" style={{ fontSize: "0.75rem", marginBottom: "0.2rem" }}>Country</p>
                                      <span>{selectedAuthor.COUNTRY_CODE}</span>
                                    </div>}
                                  </div>
                                ) : null}
                              </div>
                            </td>
                          </tr>
                        )}
                      </>
                    )}
                  />
                </DataState>
              </div>
            </section>
          )}


          {/* Charts row */}
          <div className="analytics-grid">
            <ChartCard
              title="Publications Per Year"
              data={pubsByYearChart}
              xKey="year"
              yKey="count"
              height={220}
            />
            <ChartCard
              title="Top Authors by Citations"
              data={topAuthorsChart}
              xKey="citations"
              yKey="name"
              horizontal
              height={220}
            />
          </div>

          {/* Data tables */}
          <div className="analytics-grid">
            <TableCard
              title="Top Cited Publications"
              columns={[
                { label: "Title", key: "TITLE" },
                { label: "Year", key: "PUBLICATION_YEAR" },
                { label: "Citations", key: "CITATION_COUNT" },
              ]}
              rows={topCitedSort.sorted}
              sortKey={topCitedSort.sortKey}
              sortDir={topCitedSort.sortDir}
              onSort={topCitedSort.requestSort}
              renderRow={(row) => (
                <tr key={row.PUBLICATION_ID}>
                  <td>
                    {row.LINK ? (
                      <a href={row.LINK} target="_blank" rel="noreferrer" className="hover-underline text-blue-600 font-medium">
                        {row.TITLE}
                      </a>
                    ) : (
                      row.TITLE
                    )}
                  </td>
                  <td>{row.PUBLICATION_YEAR}</td>
                  <td>{row.CITATION_COUNT}</td>
                </tr>
              )}
            />

            <TableCard
              title="Author Impact Metrics"
              columns={[
                { label: "Author", key: "AUTHOR_NAME" },
                { label: "Publications", key: "PUBLICATION_COUNT" },
                { label: "Citations", key: "TOTAL_CITATIONS" },
                { label: "h-index", key: "H_INDEX" },
              ]}
              rows={authorImpactSort.sorted}
              sortKey={authorImpactSort.sortKey}
              sortDir={authorImpactSort.sortDir}
              onSort={authorImpactSort.requestSort}
              renderRow={(row) => (
                <tr key={row.AUTHOR_ID}>
                  <td>{row.AUTHOR_NAME}</td>
                  <td>{row.PUBLICATION_COUNT}</td>
                  <td>{row.TOTAL_CITATIONS}</td>
                  <td>{row.H_INDEX}</td>
                </tr>
              )}
            />

            <TableCard
              title="Institution Collaborations"
              columns={[
                { label: "Institution A", key: "INSTITUTION_NAME_1" },
                { label: "Institution B", key: "INSTITUTION_NAME_2" },
                { label: "Joint Pubs", key: "JOINT_PUBLICATION_COUNT" },
              ]}
              rows={collabSort.sorted}
              sortKey={collabSort.sortKey}
              sortDir={collabSort.sortDir}
              onSort={collabSort.requestSort}
              renderRow={(row, index) => (
                <tr key={`${row.INSTITUTION_ID_1}-${row.INSTITUTION_ID_2}-${index}`}>
                  <td>{row.INSTITUTION_NAME_1}</td>
                  <td>{row.INSTITUTION_NAME_2}</td>
                  <td>{row.JOINT_PUBLICATION_COUNT}</td>
                </tr>
              )}
            />

            <TableCard
              title="Top Authors (Procedure)"
              columns={[
                { label: "Author", key: "AUTHOR_NAME" },
                { label: "Publications", key: "PUBLICATION_COUNT" },
                { label: "Citations", key: "TOTAL_CITATIONS" },
              ]}
              rows={topAuthorsSort.sorted}
              sortKey={topAuthorsSort.sortKey}
              sortDir={topAuthorsSort.sortDir}
              onSort={topAuthorsSort.requestSort}
              renderRow={(row) => (
                <tr key={row.AUTHOR_ID}>
                  <td>{row.AUTHOR_NAME}</td>
                  <td>{row.PUBLICATION_COUNT}</td>
                  <td>{row.TOTAL_CITATIONS}</td>
                </tr>
              )}
            />

            <TableCard
              title="h-index Ranking"
              columns={[
                { label: "Author", key: "AUTHOR_NAME" },
                { label: "h-index", key: "H_INDEX" },
              ]}
              rows={hIndexSort.sorted}
              sortKey={hIndexSort.sortKey}
              sortDir={hIndexSort.sortDir}
              onSort={hIndexSort.requestSort}
              renderRow={(row) => (
                <tr key={row.AUTHOR_ID}>
                  <td>{row.AUTHOR_NAME}</td>
                  <td>{row.H_INDEX}</td>
                </tr>
              )}
            />

            <TableCard
              title="Co-author Network (Procedure)"
              columns={[
                { label: "Co-author", key: "COAUTHOR_NAME" },
                { label: "Collaborations", key: "COLLABORATION_COUNT" },
                { label: "Shared Pubs", key: "SHARED_PUBLICATIONS" },
              ]}
              rows={coauthorSort.sorted}
              sortKey={coauthorSort.sortKey}
              sortDir={coauthorSort.sortDir}
              onSort={coauthorSort.requestSort}
              renderRow={(row) => (
                <tr key={row.COAUTHOR_ID}>
                  <td>{row.COAUTHOR_NAME}</td>
                  <td>{row.COLLABORATION_COUNT}</td>
                  <td>{row.SHARED_PUBLICATIONS}</td>
                </tr>
              )}
            />
          </div>
        </>
      </DataState>
    </div>
  );
}

export default AnalyticsDashboardPage;
