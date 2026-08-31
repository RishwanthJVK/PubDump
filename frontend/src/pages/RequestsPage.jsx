import { useEffect, useState } from "react";
import PageHeader from "../components/common/PageHeader";
import { apiGet, apiPost } from "../api/client";
import { useAuth } from "../context/AuthContext";

function RequestsPage() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { user } = useAuth();

  useEffect(() => {
    fetchRequests();
  }, [user]);

  const fetchRequests = async () => {
    try {
      setLoading(true);
      if (user?.authorId) {
        const data = await apiGet(`/requests/pending/${user.authorId}`);
        setRequests(data);
      }
    } catch (err) {
      setError("Failed to load requests.");
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (publicationId) => {
    try {
      await apiPost(`/requests/${publicationId}/approve/${user.authorId}`, {});
      fetchRequests(); // Refresh
    } catch (err) {
      alert("Failed to approve request");
    }
  };

  return (
    <div className="page-stack">
      <PageHeader 
        title="Pending Co-Author Requests" 
        description="Publications where you have been listed as a co-author. Accept them to add them to your profile." 
      />
      {error && <p className="error-text">{error}</p>}
      
      {loading ? (
        <p>Loading...</p>
      ) : requests.length === 0 ? (
        <div className="panel text-center p-8 text-gray-500">
          No pending publication requests.
        </div>
      ) : (
        <div className="stack-list">
          {requests.map((req) => (
            <div key={req.PUBLICATION_ID} className="nested-card flex justify-between items-center gap-4">
              <div>
                <h3 className="font-bold text-lg">
                  {req.LINK ? (
                    <a href={req.LINK} target="_blank" rel="noreferrer" className="hover-underline text-blue-600 font-medium">
                      {req.TITLE}
                    </a>
                  ) : (
                    req.TITLE
                  )}
                </h3>
                <p className="text-sm text-gray-600">Year: {req.PUBLICATION_YEAR} • {req.PUBLICATION_TYPE}</p>
                <div className="mt-2 text-sm text-gray-700 bg-gray-50 p-2 rounded border border-gray-100">
                  {req.VENUE_NAME && <p><span className="font-semibold">Venue:</span> {req.VENUE_NAME}</p>}
                  {req.DOI && <p><span className="font-semibold">DOI:</span> {req.DOI}</p>}
                  <p><span className="font-semibold">Authors:</span> {req.ALL_AUTHORS}</p>
                </div>
                <p className="text-sm mt-3 border-t pt-2 border-gray-100"><span className="font-semibold text-gray-700">Author Contribution Note:</span> {req.CONTRIBUTION_NOTE || 'None provided'}</p>
              </div>
              <div>
                <button 
                  onClick={() => handleApprove(req.PUBLICATION_ID)}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 shadow-md font-bold transition-all"
                >
                  Approve
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default RequestsPage;
