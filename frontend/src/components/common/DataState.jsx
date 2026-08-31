function DataState({ loading, error, empty, children }) {
  if (loading) {
    return <div className="panel">Loading data...</div>;
  }

  if (error) {
    return <div className="panel error-state">{error}</div>;
  }

  if (empty) {
    return <div className="panel">No data available.</div>;
  }

  return children;
}

export default DataState;
