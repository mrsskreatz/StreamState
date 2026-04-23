import { useMemo, useState } from "react";
import {
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  Legend,
} from "recharts";

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;

    return (
      <div
        style={{
          background: "#1e1530",
          padding: "0.75rem",
          borderRadius: "10px",
          color: "white",
          border: "1px solid #6c5ce7",
        }}
      >
        <p style={{ margin: 0, fontWeight: "bold" }}>{label}</p>

        {"earnings" in data && (
          <p style={{ margin: 0 }}>💰 Earnings: ${data.earnings}</p>
        )}

        {"mood" in data && (
          <p style={{ margin: 0 }}>😊 Mood Before: {data.mood} / 5</p>
        )}

        {"rating" in data && (
          <p style={{ margin: 0 }}>⭐ Rating: {data.rating} / 5</p>
        )}

        {"moodBefore" in data && (
          <p style={{ margin: 0 }}>🟣 Mood Before: {data.moodBefore} / 5</p>
        )}

        {"moodDuring" in data && (
          <p style={{ margin: 0 }}>🔵 Mood During: {data.moodDuring} / 5</p>
        )}

        {"moodAfter" in data && (
          <p style={{ margin: 0 }}>🟢 Mood After: {data.moodAfter} / 5</p>
        )}
      </div>
    );
  }

  return null;
};

function Dashboard({ streams }) {
  const [rangeMode, setRangeMode] = useState("30d");
  const [customStart, setCustomStart] = useState("");
  const [customEnd, setCustomEnd] = useState("");
  const [expandedChart, setExpandedChart] = useState(null);

  const sortedStreams = useMemo(() => {
    return [...streams].sort((a, b) => {
      const dateA = a.date ? new Date(a.date).getTime() : 0;
      const dateB = b.date ? new Date(b.date).getTime() : 0;
      return dateA - dateB;
    });
  }, [streams]);

  const filteredStreams = useMemo(() => {
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    return sortedStreams.filter((stream) => {
      if (!stream.date) return rangeMode === "all";

      const streamDate = new Date(`${stream.date}T00:00:00`);

      if (rangeMode === "all") return true;

      if (rangeMode === "7d") {
        const start = new Date(todayStart);
        start.setDate(start.getDate() - 6);
        return streamDate >= start && streamDate <= now;
      }

      if (rangeMode === "30d") {
        const start = new Date(todayStart);
        start.setDate(start.getDate() - 29);
        return streamDate >= start && streamDate <= now;
      }

      if (rangeMode === "month") {
        return (
          streamDate.getFullYear() === now.getFullYear() &&
          streamDate.getMonth() === now.getMonth()
        );
      }

      if (rangeMode === "custom") {
        if (!customStart || !customEnd) return true;
        const start = new Date(`${customStart}T00:00:00`);
        const end = new Date(`${customEnd}T23:59:59`);
        return streamDate >= start && streamDate <= end;
      }

      return true;
    });
  }, [sortedStreams, rangeMode, customStart, customEnd]);

  const panelStyle = {
    background: "#221734",
    color: "white",
    padding: "1rem",
    borderRadius: "16px",
    boxShadow: "0 6px 18px rgba(0,0,0,0.22)",
  };

  const metricCardStyle = {
    ...panelStyle,
    width: "150px",
    minHeight: "78px",
    padding: "0.55rem 0.7rem",
    boxSizing: "border-box",
    textAlign: "center",
    border: "1px solid #3b2a5a",
    borderRadius: "14px",
  };

  const insightCardStyle = {
    ...panelStyle,
    width: "360px",
    minHeight: "150px",
    boxSizing: "border-box",
    textAlign: "center",
    border: "1px solid #6c5ce7",
    background: "linear-gradient(135deg, #2a1f3d, #221734)",
  };

  const chartCardStyle = {
    ...panelStyle,
    width: "360px",
    boxSizing: "border-box",
    textAlign: "left",
  };

  const overviewRowOuterStyle = {
    overflowX: "auto",
    paddingBottom: "0.5rem",
  };

  const overviewRowStyle = {
    display: "grid",
    gridAutoFlow: "column",
    gridAutoColumns: "150px",
    justifyContent: "center",
    gap: "1rem",
    width: "max-content",
    margin: "0 auto",
  };

  const wrapRowStyle = {
    display: "flex",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: "1rem",
    marginBottom: "1rem",
  };

  const sectionTitleStyle = {
    marginTop: "1.5rem",
    marginBottom: "0.75rem",
    fontSize: "1.4rem",
    fontWeight: "600",
    color: "#d6ccff",
    textAlign: "center",
  };

  if (filteredStreams.length === 0) {
    return (
      <div style={{ marginTop: "1rem" }}>
        <DashboardTopBar
          rangeMode={rangeMode}
          setRangeMode={setRangeMode}
          customStart={customStart}
          setCustomStart={setCustomStart}
          customEnd={customEnd}
          setCustomEnd={setCustomEnd}
        />

        <div style={{ ...panelStyle, maxWidth: "420px", margin: "1rem auto 0" }}>
          No streams logged for this range yet. Start tracking your mood and
          performance to unlock insights.
        </div>
      </div>
    );
  }

  let totalWins = 0;
  let totalLosses = 0;
  let totalEarnings = 0;
  let totalHours = 0;
  let moodTotal = 0;
  let moodCount = 0;
  let totalRating = 0;
  let ratingCount = 0;
  let moodImprovedCount = 0;

  const tagCounts = {};
  const tagEarnings = {};
  const streamTypeStats = {};

  filteredStreams.forEach((s) => {
    const wins = Number(s.wins || 0);
    const losses = Number(s.losses || 0);
    const earnings = Number(s.earnings || 0);
    const hours = Number(s.streamLength || 0);
    const moodBefore = Number(s.moodBefore || 0);
    const moodAfter = Number(s.moodAfter || 0);
    const rating = Number(s.overallRating || 0);
    const streamType = s.streamType || "Unknown";

    totalWins += wins;
    totalLosses += losses;
    totalEarnings += earnings;
    totalHours += hours;

    if (moodBefore > 0) {
      moodTotal += moodBefore;
      moodCount++;
    }

    if (rating > 0) {
      totalRating += rating;
      ratingCount++;
    }

    if (moodBefore > 0 && moodAfter > 0 && moodAfter > moodBefore) {
      moodImprovedCount++;
    }

    if (!streamTypeStats[streamType]) {
      streamTypeStats[streamType] = {
        count: 0,
        ratingTotal: 0,
        ratingCount: 0,
        moodAfterTotal: 0,
        moodAfterCount: 0,
        earningsTotal: 0,
        hoursTotal: 0,
      };
    }

    streamTypeStats[streamType].count += 1;
    streamTypeStats[streamType].earningsTotal += earnings;
    streamTypeStats[streamType].hoursTotal += hours;

    if (rating > 0) {
      streamTypeStats[streamType].ratingTotal += rating;
      streamTypeStats[streamType].ratingCount += 1;
    }

    if (moodAfter > 0) {
      streamTypeStats[streamType].moodAfterTotal += moodAfter;
      streamTypeStats[streamType].moodAfterCount += 1;
    }

    if (s.tags && s.tags.length > 0) {
      s.tags.forEach((tag) => {
        tagCounts[tag] = (tagCounts[tag] || 0) + 1;
        tagEarnings[tag] = (tagEarnings[tag] || 0) + earnings;
      });
    }
  });

  const totalGames = totalWins + totalLosses;
  const winRate = totalGames > 0 ? (totalWins / totalGames) * 100 : 0;
  const earningsPerHour = totalHours > 0 ? totalEarnings / totalHours : 0;
  const avgMood = moodCount > 0 ? moodTotal / moodCount : 0;
  const avgRating = ratingCount > 0 ? totalRating / ratingCount : 0;

  let mostCommonTag = "N/A";
  let mostCommonTagCount = 0;

  Object.entries(tagCounts).forEach(([tag, count]) => {
    if (count > mostCommonTagCount) {
      mostCommonTagCount = count;
      mostCommonTag = tag;
    }
  });

  let topEarningTag = "N/A";
  let topEarningTagAmount = 0;

  Object.entries(tagEarnings).forEach(([tag, amount]) => {
    if (amount > topEarningTagAmount) {
      topEarningTagAmount = amount;
      topEarningTag = tag;
    }
  });

  let bestRatingStreamType = "N/A";
  let bestRatingValue = -1;
  let bestMoodAfterStreamType = "N/A";
  let bestMoodAfterValue = -1;
  let bestEphStreamType = "N/A";
  let bestEphValue = -1;

  Object.entries(streamTypeStats).forEach(([type, stats]) => {
    const avgTypeRating =
      stats.ratingCount > 0 ? stats.ratingTotal / stats.ratingCount : 0;
    const avgTypeMoodAfter =
      stats.moodAfterCount > 0 ? stats.moodAfterTotal / stats.moodAfterCount : 0;
    const eph = stats.hoursTotal > 0 ? stats.earningsTotal / stats.hoursTotal : 0;

    if (avgTypeRating > bestRatingValue) {
      bestRatingValue = avgTypeRating;
      bestRatingStreamType = type;
    }

    if (avgTypeMoodAfter > bestMoodAfterValue) {
      bestMoodAfterValue = avgTypeMoodAfter;
      bestMoodAfterStreamType = type;
    }

    if (eph > bestEphValue) {
      bestEphValue = eph;
      bestEphStreamType = type;
    }
  });

  const insightCards = [];

  if (bestRatingStreamType !== "N/A") {
    insightCards.push({
      title: "Best Rated Stream Type",
      text: `${bestRatingStreamType} streams are performing best for you right now, with an average rating of ${bestRatingValue.toFixed(
        1
      )} / 5.`,
    });
  }

  if (bestMoodAfterStreamType !== "N/A") {
    insightCards.push({
      title: "Best Mood After",
      text: `${bestMoodAfterStreamType} streams seem to leave you feeling the best after, with an average mood-after score of ${bestMoodAfterValue.toFixed(
        1
      )} / 5.`,
    });
  }

  if (bestEphStreamType !== "N/A") {
    insightCards.push({
      title: "Most Efficient Stream Type",
      text: `${bestEphStreamType} streams are currently your most efficient, earning about $${bestEphValue.toFixed(
        2
      )} per hour.`,
    });
  }

  if (filteredStreams.length > 0) {
    const improvementPct = (moodImprovedCount / filteredStreams.length) * 100;
    insightCards.push({
      title: "Mood Trend Insight",
      text:
        improvementPct >= 50
          ? `Your mood improves during or after about ${improvementPct.toFixed(
              0
            )}% of streams, so streaming often seems to help more than hurt.`
          : `Your mood improves during or after only ${improvementPct.toFixed(
              0
            )}% of streams, so the experience may be more hit-or-miss depending on the session.`,
    });
  }

  if (mostCommonTag !== "N/A") {
    insightCards.push({
      title: "Most Common Context",
      text: `Your most common stream vibe is "${mostCommonTag}", which seems to be your default context lately.`,
    });
  }

  const formatDate = (date) => {
    return date
      ? new Date(date).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        })
      : "No Date";
  };

  const moodTrendData = filteredStreams.map((stream) => ({
    name: formatDate(stream.date),
    moodBefore: Number(stream.moodBefore || 0),
    moodDuring: Number(stream.moodDuring || 0),
    moodAfter: Number(stream.moodAfter || 0),
  }));

  const moodChartData = filteredStreams.map((stream) => ({
    name: formatDate(stream.date),
    mood: Number(stream.moodBefore || 0),
    earnings: Number(stream.earnings || 0),
  }));

  const ratingChartData = filteredStreams.map((stream) => ({
    name: formatDate(stream.date),
    rating: Number(stream.overallRating || 0),
    earnings: Number(stream.earnings || 0),
  }));

  return (
    <div style={{ marginTop: "1rem", textAlign: "center" }}>
      <DashboardTopBar
        rangeMode={rangeMode}
        setRangeMode={setRangeMode}
        customStart={customStart}
        setCustomStart={setCustomStart}
        customEnd={customEnd}
        setCustomEnd={setCustomEnd}
      />

      <h3 style={sectionTitleStyle}>Overview</h3>
      <div style={overviewRowOuterStyle}>
        <div style={overviewRowStyle}>
          <div style={metricCardStyle}>
            <h4 style={{ margin: "0 0 0.3rem", fontSize: "0.8rem", opacity: 0.82 }}>
              Win Rate
            </h4>
            <p style={{ margin: 0, fontSize: "1.1rem", fontWeight: "700" }}>
              {winRate.toFixed(1)}%
            </p>
          </div>

          <div style={metricCardStyle}>
            <h4 style={{ margin: "0 0 0.3rem", fontSize: "0.8rem", opacity: 0.82 }}>
              Earnings / Hour
            </h4>
            <p style={{ margin: 0, fontSize: "1.1rem", fontWeight: "700" }}>
              ${earningsPerHour.toFixed(2)}
            </p>
          </div>

          <div style={metricCardStyle}>
            <h4 style={{ margin: "0 0 0.3rem", fontSize: "0.8rem", opacity: 0.82 }}>
              Avg Mood
            </h4>
            <p style={{ margin: 0, fontSize: "1.1rem", fontWeight: "700" }}>
              {avgMood.toFixed(1)} / 5
            </p>
          </div>

          <div style={metricCardStyle}>
            <h4 style={{ margin: "0 0 0.3rem", fontSize: "0.8rem", opacity: 0.82 }}>
              Avg Rating
            </h4>
            <p style={{ margin: 0, fontSize: "1.1rem", fontWeight: "700" }}>
              {avgRating.toFixed(1)} / 5
            </p>
          </div>

          <div style={metricCardStyle}>
            <h4 style={{ margin: "0 0 0.3rem", fontSize: "0.8rem", opacity: 0.82 }}>
              Common Tag
            </h4>
            <p style={{ margin: 0, fontSize: "1rem", fontWeight: "700" }}>
              {mostCommonTag}
            </p>
          </div>

          <div style={metricCardStyle}>
            <h4 style={{ margin: "0 0 0.3rem", fontSize: "0.8rem", opacity: 0.82 }}>
              Top Earning Tag
            </h4>
            <p style={{ margin: 0, fontSize: "1rem", fontWeight: "700" }}>
              {topEarningTag}
            </p>
          </div>
        </div>
      </div>

      <h3 style={sectionTitleStyle}>Insights</h3>
      <div style={wrapRowStyle}>
        {insightCards.map((insight, index) => (
          <div key={index} style={insightCardStyle}>
            <h3 style={{ marginTop: 0, color: "#a29bfe" }}>{insight.title}</h3>
            <p style={{ marginBottom: 0, lineHeight: 1.5 }}>{insight.text}</p>
          </div>
        ))}
      </div>

      <h3 style={sectionTitleStyle}>Graphs</h3>
      <div style={wrapRowStyle}>
        <ChartPanel
          title="Mood Trend Over Time"
          onExpand={() => setExpandedChart("moodTrend")}
          panelStyle={chartCardStyle}
        >
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={moodTrendData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" stroke="#fff" />
              <YAxis domain={[0, 5]} stroke="#fff" />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Line type="monotone" dataKey="moodBefore" stroke="#a29bfe" strokeWidth={2} name="Mood Before" />
              <Line type="monotone" dataKey="moodDuring" stroke="#74b9ff" strokeWidth={2} name="Mood During" />
              <Line type="monotone" dataKey="moodAfter" stroke="#55efc4" strokeWidth={2} name="Mood After" />
            </LineChart>
          </ResponsiveContainer>
        </ChartPanel>

        <ChartPanel
          title="Mood vs Earnings"
          onExpand={() => setExpandedChart("moodVsEarnings")}
          panelStyle={chartCardStyle}
        >
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={moodChartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" stroke="#fff" />
              <YAxis yAxisId="left" stroke="#a29bfe" />
              <YAxis
                yAxisId="right"
                orientation="right"
                domain={[0, 5]}
                stroke="#74b9ff"
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Line
                yAxisId="left"
                dataKey="earnings"
                stroke="#a29bfe"
                strokeWidth={2}
                name="Earnings"
              />
              <Line
                yAxisId="right"
                dataKey="mood"
                stroke="#74b9ff"
                strokeWidth={2}
                name="Mood Before"
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartPanel>

        <ChartPanel
          title="Rating vs Earnings"
          onExpand={() => setExpandedChart("ratingVsEarnings")}
          panelStyle={chartCardStyle}
        >
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={ratingChartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" stroke="#fff" />
              <YAxis yAxisId="left" stroke="#fd79a8" />
              <YAxis
                yAxisId="right"
                orientation="right"
                domain={[0, 5]}
                stroke="#ffeaa7"
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Line
                yAxisId="left"
                dataKey="earnings"
                stroke="#fd79a8"
                strokeWidth={2}
                name="Earnings"
              />
              <Line
                yAxisId="right"
                dataKey="rating"
                stroke="#ffeaa7"
                strokeWidth={2}
                name="Overall Rating"
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartPanel>
      </div>

      {expandedChart && (
        <ExpandedChartModal
          chartKey={expandedChart}
          close={() => setExpandedChart(null)}
          moodTrendData={moodTrendData}
          moodChartData={moodChartData}
          ratingChartData={ratingChartData}
        />
      )}
    </div>
  );
}

function DashboardTopBar({
  rangeMode,
  setRangeMode,
  customStart,
  setCustomStart,
  customEnd,
  setCustomEnd,
}) {
  const outerStyle = {
    maxWidth: "1150px",
    margin: "0 auto 1.25rem",
  };

  const rowStyle = {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "1rem",
    flexWrap: "wrap",
  };

  const controlsWrapStyle = {
    display: "flex",
    gap: "0.75rem",
    flexWrap: "wrap",
    alignItems: "flex-end",
    justifyContent: "flex-start",
  };

  const fieldWrapStyle = {
    minWidth: "180px",
    textAlign: "left",
  };

  const titleStyle = {
    color: "#a29bfe",
    margin: 0,
    fontSize: "2.2rem",
    fontWeight: "700",
    lineHeight: "1.1",
    textAlign: "center",
    flex: 1,
  };

  const labelStyle = {
    display: "block",
    marginBottom: "0.25rem",
    fontSize: "0.8rem",
    fontWeight: "bold",
    color: "#d6ccff",
    opacity: 0.9,
  };

  const inputStyle = {
    width: "100%",
    padding: "0.5rem 0.65rem",
    borderRadius: "8px",
    border: "1px solid #4b3a69",
    background: "#f8f7ff",
    color: "#1e1530",
    boxSizing: "border-box",
    fontSize: "0.92rem",
  };

  return (
    <div style={outerStyle}>
      <div style={rowStyle}>
        <div style={controlsWrapStyle}>
          <div style={fieldWrapStyle}>
            <label style={labelStyle}>Range</label>
            <select
              value={rangeMode}
              onChange={(e) => setRangeMode(e.target.value)}
              style={inputStyle}
            >
              <option value="7d">Last 7 Days</option>
              <option value="30d">Last 30 Days</option>
              <option value="month">This Month</option>
              <option value="all">All Time</option>
              <option value="custom">Custom Range</option>
            </select>
          </div>

          {rangeMode === "custom" && (
            <>
              <div style={{ ...fieldWrapStyle, minWidth: "160px" }}>
                <label style={labelStyle}>Start</label>
                <input
                  type="date"
                  value={customStart}
                  onChange={(e) => setCustomStart(e.target.value)}
                  style={inputStyle}
                />
              </div>

              <div style={{ ...fieldWrapStyle, minWidth: "160px" }}>
                <label style={labelStyle}>End</label>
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

        <h2 style={titleStyle}>Dashboard</h2>

        <div style={{ width: "180px" }} />
      </div>
    </div>
  );
}

function ChartPanel({ title, onExpand, panelStyle, children }) {
  const headerStyle = {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "0.75rem",
    marginBottom: "0.75rem",
    textAlign: "left",
  };

  const expandStyle = {
    background: "#312149",
    color: "white",
    border: "1px solid #45315f",
    padding: "0.5rem 0.75rem",
    borderRadius: "10px",
    cursor: "pointer",
    fontWeight: "bold",
  };

  return (
    <div style={panelStyle}>
      <div style={headerStyle}>
        <h3 style={{ margin: 0 }}>{title}</h3>
        <button type="button" style={expandStyle} onClick={onExpand}>
          Expand
        </button>
      </div>
      {children}
    </div>
  );
}

function ExpandedChartModal({
  chartKey,
  close,
  moodTrendData,
  moodChartData,
  ratingChartData,
}) {
  const overlayStyle = {
    position: "fixed",
    inset: 0,
    background: "rgba(0,0,0,0.72)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    padding: "1rem",
    zIndex: 1000,
  };

  const modalStyle = {
    width: "min(1100px, 100%)",
    background: "#221734",
    color: "white",
    borderRadius: "18px",
    padding: "1rem",
    boxShadow: "0 8px 24px rgba(0,0,0,0.4)",
  };

  const topStyle = {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "1rem",
    marginBottom: "1rem",
  };

  const closeStyle = {
    background: "#636e72",
    color: "white",
    border: "none",
    padding: "0.7rem 1rem",
    borderRadius: "10px",
    cursor: "pointer",
    fontWeight: "bold",
  };

  let title = "";
  let chart = null;

  if (chartKey === "moodTrend") {
    title = "Mood Trend Over Time";
    chart = (
      <ResponsiveContainer width="100%" height={520}>
        <LineChart data={moodTrendData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" stroke="#fff" />
          <YAxis domain={[0, 5]} stroke="#fff" />
          <Tooltip content={<CustomTooltip />} />
          <Legend />
          <Line type="monotone" dataKey="moodBefore" stroke="#a29bfe" strokeWidth={3} name="Mood Before" />
          <Line type="monotone" dataKey="moodDuring" stroke="#74b9ff" strokeWidth={3} name="Mood During" />
          <Line type="monotone" dataKey="moodAfter" stroke="#55efc4" strokeWidth={3} name="Mood After" />
        </LineChart>
      </ResponsiveContainer>
    );
  }

  if (chartKey === "moodVsEarnings") {
    title = "Mood vs Earnings";
    chart = (
      <ResponsiveContainer width="100%" height={520}>
        <LineChart data={moodChartData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" stroke="#fff" />
          <YAxis yAxisId="left" stroke="#a29bfe" />
          <YAxis yAxisId="right" orientation="right" domain={[0, 5]} stroke="#74b9ff" />
          <Tooltip content={<CustomTooltip />} />
          <Legend />
          <Line yAxisId="left" dataKey="earnings" stroke="#a29bfe" strokeWidth={3} name="Earnings" />
          <Line yAxisId="right" dataKey="mood" stroke="#74b9ff" strokeWidth={3} name="Mood Before" />
        </LineChart>
      </ResponsiveContainer>
    );
  }

  if (chartKey === "ratingVsEarnings") {
    title = "Rating vs Earnings";
    chart = (
      <ResponsiveContainer width="100%" height={520}>
        <LineChart data={ratingChartData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" stroke="#fff" />
          <YAxis yAxisId="left" stroke="#fd79a8" />
          <YAxis yAxisId="right" orientation="right" domain={[0, 5]} stroke="#ffeaa7" />
          <Tooltip content={<CustomTooltip />} />
          <Legend />
          <Line yAxisId="left" dataKey="earnings" stroke="#fd79a8" strokeWidth={3} name="Earnings" />
          <Line yAxisId="right" dataKey="rating" stroke="#ffeaa7" strokeWidth={3} name="Overall Rating" />
        </LineChart>
      </ResponsiveContainer>
    );
  }

  return (
    <div style={overlayStyle} onClick={close}>
      <div style={modalStyle} onClick={(e) => e.stopPropagation()}>
        <div style={topStyle}>
          <h3 style={{ margin: 0 }}>{title}</h3>
          <button type="button" style={closeStyle} onClick={close}>
            Close
          </button>
        </div>
        {chart}
      </div>
    </div>
  );
}

export default Dashboard;