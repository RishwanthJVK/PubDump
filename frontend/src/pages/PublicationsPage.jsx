import { useState } from "react";
import { fetchCitations, fetchPublicationById, fetchPublications, deletePublication } from "../api/publications";
import DataState from "../components/common/DataState";
import PageHeader from "../components/common/PageHeader";
import TableCard from "../components/common/TableCard";
import useAsyncData from "../hooks/useAsyncData";

import { useAuth } from "../context/AuthContext";

function PublicationsPage() {
  const [selectedId, setSelectedId] = useState(null);
  const [pubQuery, setPubQuery] = useState("");
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const { user } = useAuth(); // NEW Auth integration

  const { data: citations, loading: citLoading, error: citError } = useAsyncData(async () => {
    return fetchCitations();
  }, [refreshTrigger]);

  const { data: publications, loading: pubLoading, error: pubError } = useAsyncData(async () => {
    return fetchPublications({ query: pubQuery });
  }, [pubQuery, refreshTrigger]);

  const {
    data: publicationDetail,
    loading: detailLoading,
    error: detailError,
  } = useAsyncData(async () => {
    if (!selectedId) return null;
    return fetchPublicationById(selectedId);
  }, [selectedId, refreshTrigger]);

  const handleDeletePublication = async (e, id) => {
    e.stopPropagation(); // prevent opening details
    if (window.confirm("Are you sure you want to delete this publication? This will cascade delete its citations and authorship links.")) {
      try {
        await deletePublication(id);
        if (selectedId === id) setSelectedId(null);
        setRefreshTrigger(p => p + 1);
      } catch (err) {
        alert("Failed to delete publication: " + err.message);
      }
    }
  };

  const canDelete = (row) => {
    if (user?.role === "ADMIN") return true;
    if (user?.role === "AUTHOR" && user?.authorId) {
      if (row.AUTHOR_IDS) {
         const authorIds = row.AUTHOR_IDS.split(',').map(s => s.trim());
         return authorIds.includes(String(user.authorId));
      }
    }
    return false;
  };

  return (
    <div className="page-stack">
      <PageHeader
        title="Manage Publications"
        description="Browse publication records, inspect recursive citation links, and open a detailed view showing authorship and keyword assignments."
      />

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <input
          type="text"
          className="search-input"
          placeholder="Search publications by title, venue, or type..."
          value={pubQuery}
          onChange={(e) => setPubQuery(e.target.value)}
        />
        <div className="two-column-grid">
          <DataState loading={pubLoading} error={pubError} empty={!publications}>
            <TableCard
              title="Publication Register"
              columns={["Title", "Year", "Type", "Citations", ""]}
              rows={publications || []}
              renderRow={(row) => (
                <tr key={row.PUBLICATION_ID} onClick={() => setSelectedId(row.PUBLICATION_ID)} className="clickable-row">
                  <td>
                    {row.LINK ? (
                      <a href={row.LINK} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()} className="hover-underline text-blue-600 font-medium">
                        {row.TITLE}
                      </a>
                    ) : (
                      row.TITLE
                    )}
                  </td>
                  <td>{row.PUBLICATION_YEAR}</td>
                  <td>{row.PUBLICATION_TYPE}</td>
                  <td>{row.CITATION_COUNT}</td>
                  <td>
                    {canDelete(row) && (
                      <button title="Delete" onClick={(e) => handleDeletePublication(e, row.PUBLICATION_ID)} style={{ backgroundColor: 'transparent', color: '#ff4d4f', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M3 6h18"></path>
                          <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path>
                          <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path>
                        </svg>
                      </button>
                    )}
                  </td>
                </tr>
              )}
            />
          </DataState>

          <section className="panel">
            <div className="panel-header">
              <h3>Publication Detail</h3>
            </div>
            {!selectedId ? <p>Select a publication to inspect its full normalized record.</p> : null}
            {detailLoading ? <p>Loading publication detail...</p> : null}
            {detailError ? <p className="error-text">{detailError}</p> : null}
            {publicationDetail ? (
              <div className="detail-stack">
                <div>
                  <strong>
                    {publicationDetail.LINK ? (
                      <a href={publicationDetail.LINK} target="_blank" rel="noreferrer" className="hover-underline text-blue-600 font-medium">
                        {publicationDetail.TITLE}
                      </a>
                    ) : (
                      publicationDetail.TITLE
                    )}
                  </strong>
                  <span className={`ml-3 px-2 py-1 rounded-full text-xs font-bold ${publicationDetail.GLOBAL_STATUS === "PENDING" ? "bg-yellow-100 text-yellow-800" : "bg-green-100 text-green-800"}`}>
                    {publicationDetail.GLOBAL_STATUS === "PENDING" ? "⏳ Pending" : "✓ Approved"}
                  </span>
                  <p className="table-subtext">
                    {publicationDetail.PUBLICATION_TYPE} | {publicationDetail.PUBLICATION_YEAR} | {publicationDetail.CITATION_COUNT} citations
                  </p>
                </div>
                <p>{publicationDetail.ABSTRACT || "No abstract provided."}</p>
                <div>
                  <p className="detail-label">Authors</p>
                  <ul className="plain-list">
                    {publicationDetail.authors.map((author) => (
                      <li key={author.AUTHOR_ID}>
                        {author.AUTHOR_ORDER}. {author.AUTHOR_NAME}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : null}
          </section>
        </div>

        <DataState loading={citLoading} error={citError} empty={!citations}>
          <TableCard
            title="Citation Relationships"
            columns={["Citing Publication", "Cited Publication", "Context"]}
            rows={citations || []}
            renderRow={(row, index) => (
              <tr key={`${row.CITING_PUBLICATION_ID}-${row.CITED_PUBLICATION_ID}-${index}`}>
                <td>{row.CITING_TITLE}</td>
                <td>{row.CITED_TITLE}</td>
                <td>{row.CITATION_CONTEXT || "N/A"}</td>
              </tr>
            )}
          />
        </DataState>
      </div>
    </div>
  );
}

export default PublicationsPage;
