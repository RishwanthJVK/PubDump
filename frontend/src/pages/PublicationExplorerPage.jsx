import { useState } from "react";
import { fetchPublications } from "../api/publications";
import DataState from "../components/common/DataState";
import PageHeader from "../components/common/PageHeader";
import Pagination from "../components/common/Pagination";
import SearchBar from "../components/common/SearchBar";
import TableCard from "../components/common/TableCard";
import UploadPaperModal from "../components/publications/UploadPaperModal";
import useAsyncData from "../hooks/useAsyncData";
import { formatDate, formatLabel } from "../utils/formatters";

const publicationTypeOptions = [
  { value: "", label: "All Types" },
  { value: "JOURNAL", label: "Journal" },
  { value: "CONFERENCE", label: "Conference" },
  { value: "BOOK", label: "Book" },
  { value: "THESIS", label: "Thesis" },
  { value: "REPORT", label: "Report" },
  { value: "PREPRINT", label: "Preprint" },
  { value: "OTHER", label: "Other" },
];

function PublicationExplorerPage() {
  const [search, setSearch] = useState("");
  const [publicationType, setPublicationType] = useState("");
  const [year, setYear] = useState("");
  const [page, setPage] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const { data, loading, error, reload } = useAsyncData(
    () =>
      fetchPublications({
        page,
        limit: 8,
        search,
        publicationType,
        year,
      }),
    [page, search, publicationType, year]
  );

  return (
    <div className="page-stack">
      <PageHeader
        title="Publication Explorer"
        description="Search publication records, filter by type or year, and compare citation performance across the catalog."
        action={
          <button
            onClick={() => setIsModalOpen(true)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Upload Paper
          </button>
        }
      />

      <SearchBar
        searchValue={search}
        onSearchChange={(value) => {
          setSearch(value);
          setPage(1);
        }}
        placeholder="Search by title, venue, or DOI"
        filters={[
          {
            name: "publicationType",
            value: publicationType,
            onChange: (value) => {
              setPublicationType(value);
              setPage(1);
            },
            options: publicationTypeOptions,
          },
        ]}
        action={
          <input
            className="select-input year-input"
            type="number"
            min="1900"
            max="2100"
            placeholder="Year"
            value={year}
            onChange={(event) => {
              setYear(event.target.value);
              setPage(1);
            }}
          />
        }
      />

      <DataState loading={loading} error={error} empty={!data}>
        <>
          <TableCard
            title="Publication Results"
            columns={["Title", "Type", "Published", "Venue", "Citations"]}
            rows={data?.data || []}
            renderRow={(row) => (
              <tr key={row.PUBLICATION_ID}>
                <td>
                  <strong>
                    {row.LINK ? (
                      <a href={row.LINK} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()} className="hover-underline text-blue-600 font-medium">
                        {row.TITLE}
                      </a>
                    ) : (
                      row.TITLE
                    )}
                  </strong>
                  <p className="table-subtext">{row.DOI || "No DOI available"}</p>
                </td>
                <td>{formatLabel(row.PUBLICATION_TYPE)}</td>
                <td>{row.PUBLICATION_DATE ? formatDate(row.PUBLICATION_DATE) : row.PUBLICATION_YEAR}</td>
                <td>{row.VENUE_NAME || "N/A"}</td>
                <td>{row.CITATION_COUNT}</td>
              </tr>
            )}
          />

          <Pagination pagination={data?.pagination} onPageChange={setPage} />
        </>
      </DataState>

      <UploadPaperModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={() => reload()}
      />
    </div>
  );
}

export default PublicationExplorerPage;
