import { useState, useEffect, useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import { fetchAuthorById, updateAuthor } from "../api/authors";
import { fetchInstitutions } from "../api/institutions";
import { deletePublication } from "../api/publications";
import { apiPost } from "../api/client";
import { useAuth } from "../context/AuthContext";
import DataState from "../components/common/DataState";
import PageHeader from "../components/common/PageHeader";
import StatsGrid from "../components/common/StatsGrid";
import TableCard from "../components/common/TableCard";
import useAsyncData from "../hooks/useAsyncData";
import { formatDate, formatLabel } from "../utils/formatters";

// ORCID formatting helper: xxxx-xxxx-xxxx-xxxx
const formatOrcid = (val) => {
  const digits = val.replace(/[^0-9X]/gi, "").toUpperCase();
  const chunks = digits.match(/.{1,4}/g) || [];
  return chunks.join("-").slice(0, 19);
};

function AuthorProfilePage() {
  const params = useParams();
  const { user } = useAuth();
  
  // Use URL param ID or current user's authorId if at the root path
  const id = params.id || user?.authorId;

  const { data, loading, error, refresh } = useAsyncData(async () => {
    if (!id) return null;
    return fetchAuthorById(id);
  }, [id]);
  const [institutions, setInstitutions] = useState([]);
  const [showAdd, setShowAdd] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    institutionId: "",
    roleTitle: "",
    startDate: new Date().toISOString().split('T')[0],
    primaryAffiliation: "N"
  });

  const [isEditingAccount, setIsEditingAccount] = useState(false);
  const [accountForm, setAccountForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    orcid: "",
    countryCode: ""
  });

  const isOwner = user?.authorId?.toString() === id?.toString();

  useEffect(() => {
    if (showAdd) {
      fetchInstitutions().then(setInstitutions).catch(() => setInstitutions([]));
    }
  }, [showAdd]);

  useEffect(() => {
    if (data) {
      setAccountForm({
        firstName: data.FIRST_NAME || "",
        lastName: data.LAST_NAME || "",
        email: data.EMAIL || "",
        orcid: data.ORCID || "",
        countryCode: data.COUNTRY_CODE || ""
      });
    }
  }, [data]);

  const stats = data
    ? [
        { label: "Publications", value: data.PUBLICATION_COUNT ?? 0 },
        { label: "Total Citations", value: data.CITATION_COUNT ?? 0 },
        { label: "Country", value: data.COUNTRY_CODE || "N/A" },
        { label: "ORCID", value: data.ORCID || "Unavailable" },
      ]
    : [];

  const handleAddAffiliation = async (e) => {
    e.preventDefault();
    if (!form.institutionId) return;
    setSubmitting(true);
    try {
      await apiPost(`/authors/${id}/affiliations`, {
        ...form,
        institutionId: Number(form.institutionId)
      });
      setShowAdd(false);
      refresh();
    } catch (err) {
      alert("Failed to add affiliation: " + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateAccount = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await updateAuthor(id, accountForm);
      setIsEditingAccount(false);
      refresh();
      alert("Account details updated successfully!");
    } catch (err) {
      alert("Failed to update account: " + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeletePublication = async (e, pubId) => {
    e.stopPropagation();
    if (window.confirm("Are you sure you want to delete this publication?")) {
      try {
        await deletePublication(pubId);
        refresh();
      } catch (err) {
        alert("Failed to delete publication: " + err.message);
      }
    }
  };

  return (
    <div className="page-stack">
      <PageHeader
        title={data?.FULL_NAME || "Author Profile"}
        description={isOwner ? "Manage your profile details, institutional affiliations, and publication record." : "Review affiliation history, authorship order, and publication impact for a selected researcher."}
        action={params.id && <Link className="button secondary" to="/">{`Back to Dashboard`}</Link>}
      />

      <DataState loading={loading} error={error} empty={!data}>
        <>
          <StatsGrid items={stats} />

          <section className="panel detail-panel" style={{ background: 'rgba(255,255,255,0.4)', backdropFilter: 'blur(10px)', position: 'relative' }}>
            <div style={{ position: 'absolute', top: '1.2rem', right: '1.5rem' }}>
              {isOwner && (
                <button 
                  className="button secondary" 
                  style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}
                  onClick={() => setIsEditingAccount(!isEditingAccount)}
                >
                  {isEditingAccount ? "Cancel" : "Edit Details"}
                </button>
              )}
            </div>

            {isEditingAccount ? (
              <form onSubmit={handleUpdateAccount} style={{ gridColumn: 'span 3', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.2rem' }}>
                <div className="full-width">
                  <label className="detail-label">First Name</label>
                  <input 
                    required 
                    value={accountForm.firstName} 
                    onChange={e => setAccountForm({...accountForm, firstName: e.target.value})}
                    style={{ padding: '0.5rem', marginTop: '0.2rem' }}
                  />
                </div>
                <div className="full-width">
                  <label className="detail-label">Last Name</label>
                  <input 
                    required 
                    value={accountForm.lastName} 
                    onChange={e => setAccountForm({...accountForm, lastName: e.target.value})}
                    style={{ padding: '0.5rem', marginTop: '0.2rem' }}
                  />
                </div>
                <div className="full-width">
                  <label className="detail-label">Email</label>
                  <input 
                    type="email"
                    value={accountForm.email} 
                    onChange={e => setAccountForm({...accountForm, email: e.target.value})}
                    style={{ padding: '0.5rem', marginTop: '0.2rem' }}
                  />
                </div>
                <div className="full-width">
                  <label className="detail-label">ORCID</label>
                  <input 
                    value={accountForm.orcid} 
                    onChange={e => setAccountForm({...accountForm, orcid: formatOrcid(e.target.value)})}
                    style={{ padding: '0.5rem', marginTop: '0.2rem' }}
                    placeholder="0000-0000-0000-0000"
                  />
                </div>
                <div className="full-width">
                  <label className="detail-label">Country Code</label>
                  <input 
                    maxLength={2}
                    value={accountForm.countryCode} 
                    onChange={e => setAccountForm({...accountForm, countryCode: e.target.value})}
                    style={{ padding: '0.5rem', marginTop: '0.2rem', textTransform: 'uppercase' }}
                    placeholder="IN"
                  />
                </div>
                <div style={{ alignSelf: 'end' }}>
                  <button className="button primary" disabled={submitting} type="submit">
                    {submitting ? "Saving..." : "Save Changes"}
                  </button>
                </div>
              </form>
            ) : (
              <>
                <div>
                  <p className="detail-label">Email</p>
                  <p>{data?.EMAIL || "Not available"}</p>
                </div>
                <div>
                  <p className="detail-label">ORCID</p>
                  <p>{data?.ORCID || "Not available"}</p>
                </div>
              </>
            )}
          </section>

          <div className="two-column-grid">
            <TableCard
              title="Publications"
              columns={isOwner ? ["Title", "Year", "Type", "Status", ""] : ["Title", "Year", "Type", "Citations"]}
              rows={data?.publications || []}
              renderRow={(row) => (
                <tr key={row.publication_id || row.PUBLICATION_ID}>
                  <td style={{ fontWeight: 500 }}>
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
                  {isOwner ? (
                    <>
                      <td>
                        <span style={{
                          display: "inline-flex", alignItems: "center", gap: "0.3rem",
                          padding: "0.2rem 0.6rem", borderRadius: "999px", fontSize: "0.75rem", fontWeight: 700,
                          background: row.GLOBAL_STATUS === "PENDING" ? "#fef3c7" : "#dcfce7",
                          color: row.GLOBAL_STATUS === "PENDING" ? "#92400e" : "#166534",
                        }}>
                          {row.GLOBAL_STATUS === "PENDING" ? "⏳ Pending" : "✓ Approved"}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <button
                          title="Delete Publication"
                          onClick={(e) => handleDeletePublication(e, row.PUBLICATION_ID)}
                          style={{ background: "transparent", color: "#e11d48", border: "none", cursor: "pointer", padding: "4px", borderRadius: "6px" }}
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M3 6h18" /><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" /><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
                          </svg>
                        </button>
                      </td>
                    </>
                  ) : (
                    <td>{row.CITATION_COUNT}</td>
                  )}
                </tr>
              )}
            />

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
              <TableCard
                title="Affiliation Timeline"
                columns={["Institution", "Role", "Start", "End"]}
                rows={data?.affiliations || []}
                action={isOwner && (
                  <button className="button secondary mb-2" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }} onClick={() => setShowAdd(!showAdd)}>
                    {showAdd ? "Cancel" : "+ Add Affiliation"}
                  </button>
                )}
                renderRow={(row) => (
                  <tr key={row.AFFILIATION_ID} style={row.IS_PRIMARY_AFFILIATION === 'Y' ? { background: 'rgba(37, 99, 235, 0.05)' } : {}}>
                    <td>
                      {row.INSTITUTION_NAME}
                      {row.IS_PRIMARY_AFFILIATION === 'Y' && <span className="chip" style={{ marginLeft: '0.5rem', fontSize: '0.6rem' }}>PRIMARY</span>}
                    </td>
                    <td>{row.ROLE_TITLE || "N/A"}</td>
                    <td>{formatDate(row.START_DATE)}</td>
                    <td>{row.END_DATE ? formatDate(row.END_DATE) : "Present"}</td>
                  </tr>
                )}
              />

              {showAdd && (
                <div className="panel animate-in" style={{ background: 'rgba(255, 255, 255, 0.8)', border: '1px solid var(--primary)' }}>
                  <h4 style={{ margin: '0 0 1rem' }}>New Institutional Affiliation</h4>
                  <form onSubmit={handleAddAffiliation} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                      <label style={{ fontSize: '0.8rem', fontWeight: 600 }}>
                        Institution
                        <select 
                          style={{ width: '100%', padding: '0.5rem', borderRadius: '8px', border: '1px solid #ddd' }}
                          required
                          value={form.institutionId}
                          onChange={e => setForm({...form, institutionId: e.target.value})}
                        >
                          <option value="">Select Institution</option>
                          {institutions.map(inst => (
                            <option key={inst.INSTITUTION_ID} value={inst.INSTITUTION_ID}>{inst.INSTITUTION_NAME}</option>
                          ))}
                        </select>
                      </label>
                      <label style={{ fontSize: '0.8rem', fontWeight: 600 }}>
                        Role Title
                        <input 
                          style={{ width: '100%', padding: '0.5rem', borderRadius: '8px', border: '1px solid #ddd' }}
                          placeholder="e.g. Senior Researcher"
                          value={form.roleTitle}
                          onChange={e => setForm({...form, roleTitle: e.target.value})}
                        />
                      </label>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                      <label style={{ fontSize: '0.8rem', fontWeight: 600 }}>
                        Start Date
                        <input 
                          type="date"
                          style={{ width: '100%', padding: '0.5rem', borderRadius: '8px', border: '1px solid #ddd' }}
                          required
                          value={form.startDate}
                          onChange={e => setForm({...form, startDate: e.target.value})}
                        />
                      </label>
                      <label style={{ fontSize: '0.8rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '1.2rem' }}>
                        <input 
                          type="checkbox"
                          checked={form.primaryAffiliation === 'Y'}
                          onChange={e => setForm({...form, primaryAffiliation: e.target.checked ? 'Y' : 'N'})}
                        />
                        Primary Affiliation
                      </label>
                    </div>
                    <button className="button primary" disabled={submitting}>
                      {submitting ? "Saving..." : "Save Affiliation"}
                    </button>
                  </form>
                </div>
              )}
            </div>
          </div>
        </>
      </DataState>
    </div>
  );
}

export default AuthorProfilePage;

