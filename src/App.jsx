import { useState } from "react";
import StreamForm from "./components/StreamForm";
import StreamList from "./components/StreamList";
import Dashboard from "./components/Dashboard";
import StreamSummaryModal from "./components/StreamSummaryModal";
import { getStreams, saveStreams } from "./utils/storage";
import { buildStreamSummary, normalizeStreamData } from "./utils/streamSummary";
import sslogo from "./assets/sssloganlogo.png";

function App() {
  const [streams, setStreams] = useState(getStreams());
  const [editingIndex, setEditingIndex] = useState(null);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [latestSummary, setLatestSummary] = useState(null);

  function addOrUpdateStream(streamData) {
    const normalizedStream = normalizeStreamData(streamData);

    let updated;
    let comparisonStreams;

    if (editingIndex !== null) {
      updated = streams.map((stream, index) =>
        index === editingIndex ? normalizedStream : stream
      );
      comparisonStreams = streams.filter((_, index) => index !== editingIndex);
      setEditingIndex(null);
    } else {
      updated = [...streams, normalizedStream];
      comparisonStreams = streams;
    }

    const summary = buildStreamSummary(normalizedStream, comparisonStreams);

    setStreams(updated);
    saveStreams(updated);
    setLatestSummary(summary);
    setActiveTab("saved");

    return summary;
  }

  function deleteStream(indexToDelete) {
    const updated = streams.filter((_, index) => index !== indexToDelete);
    setStreams(updated);
    saveStreams(updated);
  }

  function startEditing(index) {
    setEditingIndex(index);
    setActiveTab("log");
  }

  function cancelEditing() {
    setEditingIndex(null);
  }

  function exportCSV() {
    if (streams.length === 0) {
      alert("No streams to export yet.");
      return;
    }

    const headers = [
      "Date",
      "Game",
      "Stream Type",
      "Stream Goal",
      "Stream Length",
      "Wins",
      "Losses",
      "Earnings",
      "Avg Viewers",
      "Peak Viewers",
      "Chat Activity",
      "Followers Gained",
      "Mood Before",
      "Mood During",
      "Mood After",
      "Energy Level",
      "Frustration Level",
      "Confidence Level",
      "Overall Rating",
      "Feel Tags",
      "Action Tags",
      "Tags",
      "Diary",
    ];

    const rows = streams.map((s) => [
      s.date || "",
      s.game || "",
      s.streamType || "",
      s.streamGoal || "",
      s.streamLength || "",
      s.wins || "",
      s.losses || "",
      s.earnings || "",
      s.avgViewers || "",
      s.peakViewers || "",
      s.chatActivity || "",
      s.followersGained || "",
      s.moodBefore || "",
      s.moodDuring || "",
      s.moodAfter || "",
      s.energyLevel || "",
      s.frustrationLevel || "",
      s.confidenceLevel || "",
      s.overallRating || "",
      s.feelTags ? s.feelTags.join("; ") : "",
      s.actionTags ? s.actionTags.join("; ") : "",
      s.tags ? s.tags.join("; ") : "",
      s.diary || "",
    ]);

    const csv = [
      headers.join(","),
      ...rows.map((r) =>
        r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")
      ),
    ].join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "streamstate_export.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  const editingStream = editingIndex !== null ? streams[editingIndex] : null;

  const pageStyle = {
    width: "100%",
    maxWidth: "1600px",
    margin: "0 auto",
    padding: "1rem 2rem",
    boxSizing: "border-box",
  };

  const headerStyle = {
    background: "linear-gradient(135deg, #2a1f3d, #3b2a5a)",
    padding: "2rem",
    borderRadius: "20px",
    marginBottom: "1rem",
    boxShadow: "0 8px 24px rgba(0,0,0,0.35)",
  };

  const navButton = (tab) => ({
    background:
      activeTab === tab
        ? "linear-gradient(135deg, #6c5ce7, #8f7cff)"
        : "#312149",
    color: "white",
    border: "1px solid #4a3570",
    padding: "0.65rem 1rem",
    borderRadius: "10px",
    cursor: "pointer",
    fontWeight: "bold",
  });

  return (
    <div style={pageStyle}>
      <div style={headerStyle}>
        <div
          style={{
            display: "flex",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "2rem",
              flexWrap: "wrap",
              justifyContent: "center",
            }}
          >
            <img
              src={sslogo}
              alt="StreamState logo"
              style={{
                width: "200px",
                height: "200px",
                objectFit: "contain",
                borderRadius: "20px",
                boxShadow: "0 0 22px rgba(162,155,254,0.35)",
                flexShrink: 0,
              }}
            />

            <div style={{ textAlign: "center" }}>
              <h1
                style={{
                  margin: 0,
                  fontSize: "3.3rem",
                  fontWeight: "800",
                  lineHeight: "1.25",
                  paddingTop: "8px",
                  paddingBottom: "8px",
                  letterSpacing: "0.5px",
                  background: "linear-gradient(90deg, #c7b8ff, #74b9ff)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  textShadow: "0 0 12px rgba(162,155,254,0.25)",
                  display: "inline-block",
                }}
              >
                StreamState
              </h1>

              <p
                style={{
                  marginTop: "0.5rem",
                  marginBottom: 0,
                  color: "white",
                  opacity: 0.85,
                  maxWidth: "560px",
                  fontSize: "1rem",
                  lineHeight: "1.4",
                }}
              >
                A mood-driven stream journal that combines how you feel with how
                you perform, turning your reflections and analytics into clear
                insight so you can understand your patterns, play to your
                strengths, and improve intentionally.
              </p>

              <div
                style={{
                  display: "flex",
                  justifyContent: "center",
                  gap: "0.6rem",
                  marginTop: "1rem",
                  flexWrap: "wrap",
                }}
              >
                <button
                  onClick={() => setActiveTab("dashboard")}
                  style={navButton("dashboard")}
                >
                  Dashboard
                </button>

                <button
                  onClick={() => setActiveTab("log")}
                  style={navButton("log")}
                >
                  Log Stream
                </button>

                <button
                  onClick={() => setActiveTab("saved")}
                  style={navButton("saved")}
                >
                  Saved Streams
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {activeTab === "saved" && (
        <div style={{ textAlign: "right", marginBottom: "1rem" }}>
          <button onClick={exportCSV}>Export CSV</button>
        </div>
      )}

      {activeTab === "dashboard" && <Dashboard streams={streams} />}

      {activeTab === "log" && (
        <StreamForm
          onSave={addOrUpdateStream}
          editingStream={editingStream}
          editingIndex={editingIndex}
          onCancelEdit={cancelEditing}
        />
      )}

      {activeTab === "saved" && (
        <StreamList
          streams={streams}
          onDelete={deleteStream}
          onEdit={startEditing}
        />
      )}

      <StreamSummaryModal
        summary={latestSummary}
        onClose={() => setLatestSummary(null)}
      />
    </div>
  );
}

export default App;