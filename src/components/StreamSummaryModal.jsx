function StreamSummaryModal({ summary, onClose }) {
  if (!summary) return null;

  const overlayStyle = {
    position: "fixed",
    inset: 0,
    background: "rgba(12, 8, 20, 0.76)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "1rem",
    zIndex: 9999,
  };

  const modalStyle = {
    width: "100%",
    maxWidth: "760px",
    background: "linear-gradient(180deg, #2a1f3d, #231834)",
    border: "1px solid #57407d",
    borderRadius: "22px",
    boxShadow: "0 18px 50px rgba(0,0,0,0.45)",
    color: "white",
    padding: "1.5rem",
    boxSizing: "border-box",
  };

  const gridStyle = {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
    gap: "1rem",
    marginTop: "1.25rem",
  };

  const cardStyle = {
    background: "#35244d",
    border: "1px solid #5d4388",
    borderRadius: "16px",
    padding: "1rem",
    lineHeight: 1.5,
  };

  const labelStyle = {
    display: "inline-block",
    marginBottom: "0.6rem",
    color: "#d9ceff",
    fontWeight: 800,
    letterSpacing: "0.3px",
  };

  const buttonStyle = {
    background: "linear-gradient(135deg, #6c5ce7, #8f7cff)",
    color: "white",
    border: "none",
    padding: "0.85rem 1.15rem",
    borderRadius: "12px",
    cursor: "pointer",
    fontWeight: 800,
    marginTop: "1.25rem",
    boxShadow: "0 10px 24px rgba(108, 92, 231, 0.3)",
  };

  return (
    <div style={overlayStyle} onClick={onClose}>
      <div style={modalStyle} onClick={(e) => e.stopPropagation()}>
        <div>
          <p
            style={{
              margin: 0,
              color: "#a29bfe",
              fontSize: "0.95rem",
              fontWeight: 700,
              textTransform: "uppercase",
              letterSpacing: "0.08em",
            }}
          >
            Saved successfully
          </p>

          <h2
            style={{
              marginTop: "0.35rem",
              marginBottom: "0.4rem",
              color: "white",
            }}
          >
            {summary.title}
          </h2>

          <p style={{ margin: 0, opacity: 0.82, lineHeight: 1.5 }}>
            Based on this stream
            {summary.comparisonCount > 0
              ? ` and your last ${summary.comparisonCount} logged stream${
                  summary.comparisonCount === 1 ? "" : "s"
                }`
              : ""}
            , here is the quick reality check.
          </p>
        </div>

        <div style={gridStyle}>
          <div style={cardStyle}>
            <span style={labelStyle}>Strongest point</span>
            <div>{summary.strongestPoint}</div>
          </div>

          <div style={cardStyle}>
            <span style={labelStyle}>Weakest point</span>
            <div>{summary.weakestPoint}</div>
          </div>

          <div style={cardStyle}>
            <span style={labelStyle}>Overall takeaway</span>
            <div>{summary.takeaway}</div>
          </div>

          <div style={cardStyle}>
            <span style={labelStyle}>What to try next</span>
            <div>{summary.nextStreamTip}</div>
          </div>
        </div>

        <button type="button" onClick={onClose} style={buttonStyle}>
          Close summary
        </button>
      </div>
    </div>
  );
}

export default StreamSummaryModal;