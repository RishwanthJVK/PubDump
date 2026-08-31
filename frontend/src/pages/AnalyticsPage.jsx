import { useState } from "react";
import {
  fetchAuthorImpact,
  fetchCollaborations,
  fetchTopCited,
} from "../api/analytics";
import DataState from "../components/common/DataState";
import PageHeader from "../components/common/PageHeader";
import TableCard from "../components/common/TableCard";
import useAsyncData from "../hooks/useAsyncData";

function AnalyticsPage() {
  const [year, setYear] = useState("");

  const { data, loading, error } = useAsyncData(async () => {
    const [topCited, authorImpact, collaborations] = await Promise.all([
      fetchTopCited({ page: 1, limit: 10, year }),
      fetchAuthorImpact({ page: 1, limit: 10 }),
      fetchCollaborations({ page: 1, limit: 10 }),
    ]);

    return { topCited, authorImpact, collaborations };
  }, [year]);

  return (
    <div className="page-stack">
      <PageHeader
        title="Analytics"
        description="Compare publication influence, author impact, institutional partnerships, and topic trends across the research landscape."
      />

      <section className="panel filter-panel">
        <div className="analytics-filters">
          <input
            className="select-input year-input"
            type="number"
            placeholder="Top cited year"
            value={year}
            onChange={(event) => setYear(event.target.value)}
          />
        </div>
      </section>

      <DataState loading={loading} error={error} empty={!data}>
        <div className="analytics-grid">
          <TableCard
            title="Top Cited Publications"
            columns={["Title", "Year", "Venue", "Citations"]}
            rows={data?.topCited.data || []}
            renderRow={(row) => (
              <tr key={row.PUBLICATION_ID}>
                <td>{row.TITLE}</td>
                <td>{row.PUBLICATION_YEAR}</td>
                <td>{row.VENUE_NAME || "N/A"}</td>
                <td>{row.CITATION_COUNT}</td>
              </tr>
            )}
          />

          <TableCard
            title="Author Impact"
            columns={["Author", "Publications", "Citations"]}
            rows={data?.authorImpact.data || []}
            renderRow={(row) => (
              <tr key={row.AUTHOR_ID}>
                <td>{row.AUTHOR_NAME}</td>
                <td>{row.PUBLICATION_COUNT}</td>
                <td>{row.TOTAL_CITATIONS}</td>
              </tr>
            )}
          />

          <TableCard
            title="Cross-Institution Collaborations"
            columns={["Institution A", "Institution B", "Joint Publications"]}
            rows={data?.collaborations.data || []}
            renderRow={(row, index) => (
              <tr key={`${row.INSTITUTION_ID_1}-${row.INSTITUTION_ID_2}-${index}`}>
                <td>{row.INSTITUTION_NAME_1}</td>
                <td>{row.INSTITUTION_NAME_2}</td>
                <td>{row.COLLABORATION_COUNT}</td>
              </tr>
            )}
          />

        </div>
      </DataState>
    </div>
  );
}

export default AnalyticsPage;
