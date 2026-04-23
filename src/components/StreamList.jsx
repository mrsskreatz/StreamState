import { useMemo, useState } from "react";

function StreamList({ streams, onDelete, onEdit }) {
  const [searchTerm, setSearchTerm] = useState("");
  const [streamTypeFilter, setStreamTypeFilter] = useState("");
  const [tagFilter, setTagFilter] = useState("");
  const [timeFilter, setTimeFilter] = useState("all");
  const [customStart, setCustomStart] = useState("");
  const [customEnd, setCustomEnd] = useState("");
  const [sortMode, setSortMode] = useState("newest");
  const [openCards, setOpenCards] = useState({});

  function clearFilters() {
    setSearchTerm("");
    setStreamTypeFilter("");
    setTagFilter("");
    setTimeFilter("all");
    setCustomStart("");
    setCustomEnd("");
    setSortMode("newest");
  }

  function toggleCard(index) {
    setOpenCards((prev) => ({
      ...prev,
      [index]: !prev[index],
    }));
  }

  const cardStyle = {
    background: "#2a1f3d",
    color: "white",
    padding: "1.25rem",
    borderRadius: "14px",
    marginTop: "1rem",
    boxShadow: "0 4px 10px rgba(0,0,0,0.3)",
    width: "100%",
    maxWidth: "1200px",
    boxSizing: "border-box",
    marginLeft: "auto",
    marginRight: "auto",
  };

  const headerRowStyle = {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "1rem",
    flexWrap: "wrap",
  };

  const sectionTitleStyle = {
    color: "#d6ccff",
    marginTop: 0,
    marginBottom: "0.75rem",
  };

  const metaGridStyle = {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
    gap: "0.75rem",
    marginBottom: "1rem",
  };

  const metaItemStyle = {
    background: "#3a2954",
    borderRadius: "10px",
    padding: "0.75rem",
  };

  const metaLabelStyle = {
    fontSize: "0.8rem",
    opacity: 0.8,
    marginBottom: "0.2rem",
  };

  const metaValueStyle = {
    fontWeight: "bold",
    fontSize: "0.95rem",
  };

  const tagWrapStyle = {
    display: "flex",
    flexWrap: "wrap",
    gap: "0.5rem",
    marginTop: "0.5rem",
  };

  const tagStyle = {
    display: "inline-block",
    background: "#6c5ce7",
    color: "white",
    padding: "0.3rem 0.7rem",
    borderRadius: "999px",
    fontSize: "0.82rem",
    fontWeight: "bold",
  };

  const reflectionStyle = {
    background: "#3a2954",
    borderRadius: "10px",
    padding: "0.9rem",
    lineHeight: 1.5,
    marginTop: "0.5rem",
  };

  const buttonRowStyle = {
    display: "flex",
    gap: "0.75rem",
    marginTop: "1rem",
    flexWrap: "wrap",
  };

  const editButtonStyle = {
    background: "#6c5ce7",
    color: "white",
    border: "none",
    padding: "0.65rem 1rem",
    borderRadius: "10px",
    cursor: "pointer",
    fontWeight: "bold",
  };

  const deleteButtonStyle = {
    background: "#d63031",
    color: "white",
    border: "none",
    padding: "0.65rem 1rem",
    borderRadius: "10px",
    cursor: "pointer",
    fontWeight: "bold",
  };

  const filterWrapStyle = {
    background: "#2a1f3d",
    padding: "1rem",
    borderRadius: "14px",
    boxShadow: "0 4px 10px rgba(0,0,0,0.3)",
    marginTop: "1rem",
    maxWidth: "1200px",
    marginLeft: "auto",
    marginRight: "auto",
  };

  const filterGridStyle = {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "1rem",
    marginTop: "0.75rem",
  };

  const labelStyle = {
    fontSize: "0.9rem",
    fontWeight: "bold",
    marginBottom: "0.35rem",
    display: "block",
    color: "#f3edff",
  };

  const inputStyle = {
    width: "100%",
    padding: "0.65rem",
    borderRadius: "8px",
    border: "1px solid #4b3a69",
    background: "#f8f7ff",
    color: "#1e1530",
    caretColor: "#1e1530",
    boxSizing: "border-box",
    fontSize: "0.95rem",
  };

  const filterButtonRowStyle = {
    display: "flex",
    gap: "0.75rem",
    flexWrap: "wrap",
    marginTop: "1rem",
  };

  const clearButtonStyle = {
    background: "#636e72",
    color: "white",
    border: "none",
    padding: "0.7rem 1rem",
    borderRadius: "10px",
    cursor: "pointer",
    fontWeight: "bold",
  };

  const toggleButtonStyle = {
    background: "#3a2954",
    color: "white",
    border: "1px solid #5a4380",
    padding: "0.55rem 0.85rem",
    borderRadius: "10px",
    cursor: "pointer",
    fontWeight: "bold",
    whiteSpace: "nowrap",
  };

  const parseLocalDate = (dateString) => {
    if (!dateString) return null;
    const [year, month, day] = dateString.split("-").map(Number);
    return new Date(year, month - 1, day);
  };

  const formatDate = (dateString) => {
    const localDate = parseLocalDate(dateString);
    if (!localDate) return "N/A";

    return localDate.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const allTags = [...new Set(streams.flatMap((stream) => stream.tags || []))].sort();

  const visibleStreams = useMemo(() => {
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    const filtered = streams.filter((stream) => {
      const matchesSearch = (stream.game || "")
        .toLowerCase()
        .includes(searchTerm.toLowerCase());

      const matchesStreamType =
        streamTypeFilter === "" || stream.streamType === streamTypeFilter;

      const matchesTag =
        tagFilter === "" || (stream.tags && stream.tags.includes(tagFilter));

      let matchesTime = true;

      if (timeFilter !== "all") {
        if (!stream.date) {
          matchesTime = false;
        } else {
          const streamDate = parseLocalDate(stream.date);

          if (!streamDate) {
            matchesTime = false;
          } else {
            if (timeFilter === "today") {
              matchesTime = streamDate >= todayStart && streamDate <= now;
            }

            if (timeFilter === "week") {
              const dayOfWeek = todayStart.getDay();
              const sunday = new Date(todayStart);
              sunday.setDate(todayStart.getDate() - dayOfWeek);
              matchesTime = streamDate >= sunday && streamDate <= now;
            }

            if (timeFilter === "month") {
              matchesTime =
                streamDate.getFullYear() === now.getFullYear() &&
                streamDate.getMonth() === now.getMonth();
            }

            if (timeFilter === "year") {
              matchesTime = streamDate.getFullYear() === now.getFullYear();
            }

            if (timeFilter === "custom") {
              if (customStart && customEnd) {
                const start = parseLocalDate(customStart);
                const end = parseLocalDate(customEnd);

                if (start && end) {
                  end.setHours(23, 59, 59, 999);
                  matchesTime = streamDate >= start && streamDate <= end;
                }
              }
            }
          }
        }
      }

      return matchesSearch && matchesStreamType && matchesTag && matchesTime;
    });

    const sorted = [...filtered].sort((a, b) => {
      const parsedDateA = a.date ? parseLocalDate(a.date) : null;
      const parsedDateB = b.date ? parseLocalDate(b.date) : null;

      const dateA = parsedDateA ? parsedDateA.getTime() : 0;
      const dateB = parsedDateB ? parsedDateB.getTime() : 0;
      const ratingA = Number(a.overallRating || 0);
      const ratingB = Number(b.overallRating || 0);
      const earningsA = Number(a.earnings || 0);
      const earningsB = Number(b.earnings || 0);
      const moodAfterA = Number(a.moodAfter || 0);
      const moodAfterB = Number(b.moodAfter || 0);

      if (sortMode === "newest") return dateB - dateA;
      if (sortMode === "oldest") return dateA - dateB;
      if (sortMode === "highestRating") return ratingB - ratingA;
      if (sortMode === "highestEarnings") return earningsB - earningsA;
      if (sortMode === "bestMoodAfter") return moodAfterB - moodAfterA;

      return 0;
    });

    return sorted;
  }, [
    streams,
    searchTerm,
    streamTypeFilter,
    tagFilter,
    timeFilter,
    customStart,
    customEnd,
    sortMode,
  ]);

  return (
    <div style={{ marginTop: "2rem" }}>
      <h2 style={{ color: "#a29bfe", marginBottom: "0.5rem", textAlign: "center" }}>
        Saved Streams
      </h2>

      <p style={{ marginTop: 0, opacity: 0.8, textAlign: "center" }}>
        Review past streams, edit mistakes, or filter entries to spot patterns faster.
      </p>

      <div style={filterWrapStyle}>
        <h3 style={{ marginTop: 0, color: "#d6ccff" }}>Filter Streams</h3>

        <div style={filterGridStyle}>
          <div>
            <label style={labelStyle}>Search by Game</label>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={inputStyle}
              placeholder="Type a game name"
            />
          </div>

          <div>
            <label style={labelStyle}>Filter by Stream Type</label>
            <select
              value={streamTypeFilter}
              onChange={(e) => setStreamTypeFilter(e.target.value)}
              style={inputStyle}
            >
              <option value="">All Stream Types</option>
              <option value="Solo">Solo</option>
              <option value="Duo">Duo</option>
              <option value="Group">Group</option>
            </select>
          </div>

          <div>
            <label style={labelStyle}>Filter by Tag</label>
            <select
              value={tagFilter}
              onChange={(e) => setTagFilter(e.target.value)}
              style={inputStyle}
            >
              <option value="">All Tags</option>
              {allTags.map((tag) => (
                <option key={tag} value={tag}>
                  {tag}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label style={labelStyle}>Time Range</label>
            <select
              value={timeFilter}
              onChange={(e) => setTimeFilter(e.target.value)}
              style={inputStyle}
            >
              <option value="all">All Time</option>
              <option value="today">Today</option>
              <option value="week">This Week</option>
              <option value="month">This Month</option>
              <option value="year">This Year</option>
              <option value="custom">Custom Range</option>
            </select>
          </div>

          <div>
            <label style={labelStyle}>Sort By</label>
            <select
              value={sortMode}
              onChange={(e) => setSortMode(e.target.value)}
              style={inputStyle}
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="highestRating">Highest Rating</option>
              <option value="highestEarnings">Highest Earnings</option>
              <option value="bestMoodAfter">Best Mood After</option>
            </select>
          </div>

          {timeFilter === "custom" && (
            <>
              <div>
                <label style={labelStyle}>Custom Start</label>
                <input
                  type="date"
                  value={customStart}
                  onChange={(e) => setCustomStart(e.target.value)}
                  style={inputStyle}
                />
              </div>

              <div>
                <label style={labelStyle}>Custom End</label>
                <input
                  type="date"
                  value={customEnd}
                  onChange={(e) => setCustomEnd(e.target.value)}
                  style={inputStyle}
                />
              </div>
            </>
          )}
        </div>

        <div style={filterButtonRowStyle}>
          <button type="button" style={clearButtonStyle} onClick={clearFilters}>
            Clear Filters
          </button>
        </div>
      </div>

      {visibleStreams.length === 0 ? (
        <div
          style={{
            background: "#2a1f3d",
            padding: "1.25rem",
            borderRadius: "14px",
            boxShadow: "0 4px 10px rgba(0,0,0,0.3)",
            marginTop: "1rem",
            maxWidth: "1200px",
            marginLeft: "auto",
            marginRight: "auto",
          }}
        >
          No streams match your current filters.
        </div>
      ) : (
        visibleStreams.map((stream) => {
          const originalIndex = streams.indexOf(stream);
          const isOpen = !!openCards[originalIndex];

          return (
            <div key={originalIndex} style={cardStyle}>
              <div style={headerRowStyle}>
                <div>
                  <h3 style={{ marginTop: 0, marginBottom: "0.35rem", color: "#f3edff" }}>
                    {stream.game || "Untitled Stream"}
                  </h3>

                  <p style={{ marginTop: 0, opacity: 0.8, marginBottom: 0 }}>
                    {formatDate(stream.date)} • {stream.streamType || "No stream type"}
                  </p>
                </div>

                <button
                  type="button"
                  style={toggleButtonStyle}
                  onClick={() => toggleCard(originalIndex)}
                >
                  {isOpen ? "Hide Details" : "Show Details"}
                </button>
              </div>

              {isOpen && (
                <>
                  <h4 style={{ ...sectionTitleStyle, marginTop: "1rem" }}>
                    Mood & Self Rating
                  </h4>

                  <div style={metaGridStyle}>
                    <div style={metaItemStyle}>
                      <div style={metaLabelStyle}>Mood Before</div>
                      <div style={metaValueStyle}>{stream.moodBefore || "N/A"} / 5</div>
                    </div>

                    <div style={metaItemStyle}>
                      <div style={metaLabelStyle}>Mood During</div>
                      <div style={metaValueStyle}>{stream.moodDuring || "N/A"} / 5</div>
                    </div>

                    <div style={metaItemStyle}>
                      <div style={metaLabelStyle}>Mood After</div>
                      <div style={metaValueStyle}>{stream.moodAfter || "N/A"} / 5</div>
                    </div>

                    <div style={metaItemStyle}>
                      <div style={metaLabelStyle}>Energy</div>
                      <div style={metaValueStyle}>{stream.energyLevel || "N/A"} / 5</div>
                    </div>

                    <div style={metaItemStyle}>
                      <div style={metaLabelStyle}>Frustration</div>
                      <div style={metaValueStyle}>{stream.frustrationLevel || "N/A"} / 5</div>
                    </div>

                    <div style={metaItemStyle}>
                      <div style={metaLabelStyle}>Confidence</div>
                      <div style={metaValueStyle}>{stream.confidenceLevel || "N/A"} / 5</div>
                    </div>

                    <div style={metaItemStyle}>
                      <div style={metaLabelStyle}>Overall Rating</div>
                      <div style={metaValueStyle}>{stream.overallRating || "N/A"} / 5</div>
                    </div>
                  </div>

                  <h4 style={sectionTitleStyle}>Stream Metrics</h4>

                  <div style={metaGridStyle}>
                    <div style={metaItemStyle}>
                      <div style={metaLabelStyle}>Length</div>
                      <div style={metaValueStyle}>{stream.streamLength || "0"} hrs</div>
                    </div>

                    <div style={metaItemStyle}>
                      <div style={metaLabelStyle}>Wins</div>
                      <div style={metaValueStyle}>{stream.wins || "0"}</div>
                    </div>

                    <div style={metaItemStyle}>
                      <div style={metaLabelStyle}>Losses</div>
                      <div style={metaValueStyle}>{stream.losses || "0"}</div>
                    </div>

                    <div style={metaItemStyle}>
                      <div style={metaLabelStyle}>Earnings</div>
                      <div style={metaValueStyle}>${stream.earnings || "0"}</div>
                    </div>

                    <div style={metaItemStyle}>
                      <div style={metaLabelStyle}>Avg Viewers</div>
                      <div style={metaValueStyle}>{stream.avgViewers || "0"}</div>
                    </div>

                    <div style={metaItemStyle}>
                      <div style={metaLabelStyle}>Peak Viewers</div>
                      <div style={metaValueStyle}>{stream.peakViewers || "0"}</div>
                    </div>

                    <div style={metaItemStyle}>
                      <div style={metaLabelStyle}>Chat Activity</div>
                      <div style={metaValueStyle}>{stream.chatActivity || "N/A"} / 5</div>
                    </div>

                    <div style={metaItemStyle}>
                      <div style={metaLabelStyle}>Followers Gained</div>
                      <div style={metaValueStyle}>{stream.followersGained || "0"}</div>
                    </div>
                  </div>

                  <h4 style={sectionTitleStyle}>Tags</h4>

                  {stream.tags && stream.tags.length > 0 ? (
                    <div style={tagWrapStyle}>
                      {stream.tags.map((tag) => (
                        <span key={tag} style={tagStyle}>
                          {tag}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p style={{ opacity: 0.8, marginTop: 0 }}>No tags added.</p>
                  )}

                  <h4 style={{ ...sectionTitleStyle, marginTop: "1rem" }}>
                    Reflection
                  </h4>

                  {stream.diary ? (
                    <div style={reflectionStyle}>{stream.diary}</div>
                  ) : (
                    <p style={{ opacity: 0.8, marginTop: 0 }}>No reflection added.</p>
                  )}

                  <div style={buttonRowStyle}>
                    <button
                      type="button"
                      style={editButtonStyle}
                      onClick={() => onEdit(originalIndex)}
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      style={deleteButtonStyle}
                      onClick={() => onDelete(originalIndex)}
                    >
                      Delete
                    </button>
                  </div>
                </>
              )}
            </div>
          );
        })
      )}
    </div>
  );
}

export default StreamList;