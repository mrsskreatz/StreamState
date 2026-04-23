import { useEffect, useState } from "react";

const emptyForm = {
  date: "",
  game: "",
  streamLength: "",
  wins: "",
  losses: "",
  earnings: "",
  avgViewers: "",
  peakViewers: "",
  chatActivity: "",
  followersGained: "",
  streamType: "",
  streamGoal: "",
  moodBefore: "",
  moodDuring: "",
  moodAfter: "",
  energyLevel: "",
  frustrationLevel: "",
  confidenceLevel: "",
  overallRating: "",
  feelTags: [],
  actionTags: [],
  diary: "",
};

const feelTags = [
  "Funny",
  "Chill",
  "Tilted",
  "Good Vibes",
  "Dead Chat",
  "Hype Chat",
  "With Friends",
  "Technical Issues",
  "Distracted",
  "Tired",
  "Locked In",
  "Casual",
  "Slow Start",
];

const actionTags = [
  "Donation Challenge",
  "Sub Goal",
  "Bit Goal",
  "Giveaway",
  "Viewer Games",
  "Collab",
  "Promotion Before Stream",
  "Clip Farming",
  "New Content",
  "Ranked Push",
];

function StreamForm({ onSave, editingStream, editingIndex, onCancelEdit }) {
  const [formData, setFormData] = useState(emptyForm);

  const gameOptions = [
    ...new Set(
      JSON.parse(localStorage.getItem("streams") || "[]")
        .map((s) => s.game)
        .filter(Boolean)
    ),
  ].sort();

  useEffect(() => {
    if (editingStream) {
      setFormData({
        ...emptyForm,
        ...editingStream,
        feelTags:
          editingStream.feelTags ||
          editingStream.tags?.filter((tag) => feelTags.includes(tag)) ||
          [],
        actionTags: editingStream.actionTags || [],
      });
    } else {
      setFormData(emptyForm);
    }
  }, [editingStream]);

  function handleChange(e) {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  function handleTagToggle(groupName, tag) {
    setFormData((prev) => {
      const currentTags = prev[groupName];
      const exists = currentTags.includes(tag);

      return {
        ...prev,
        [groupName]: exists
          ? currentTags.filter((t) => t !== tag)
          : [...currentTags, tag],
      };
    });
  }

  function handleSubmit(e) {
    e.preventDefault();

    onSave({
      ...formData,
      tags: [...formData.feelTags, ...formData.actionTags],
    });

    setFormData(emptyForm);
  }

  const sectionStyle = {
    marginTop: "1.5rem",
    padding: "1.25rem",
    background: "#2a1f3d",
    borderRadius: "14px",
    color: "white",
    boxShadow: "0 4px 10px rgba(0,0,0,0.3)",
  };

  const sectionTitleStyle = {
    marginTop: 0,
    marginBottom: "0.35rem",
    color: "#d6ccff",
  };

  const helperTextStyle = {
    fontSize: "0.9rem",
    opacity: 0.8,
    marginTop: 0,
    marginBottom: "1rem",
    lineHeight: 1.4,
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
    marginBottom: "0.9rem",
    boxSizing: "border-box",
    fontSize: "0.95rem",
  };

  const smallHelperStyle = {
    fontSize: "0.8rem",
    opacity: 0.8,
    marginTop: "-0.45rem",
    marginBottom: "0.8rem",
  };

  const gridStyle = {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "1rem",
  };

  const tagGridStyle = {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
    gap: "0.6rem",
    marginTop: "0.75rem",
  };

  const tagLabelStyle = {
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
    background: "#3a2954",
    padding: "0.65rem 0.8rem",
    borderRadius: "10px",
  };

  const buttonStyle = {
    background: "#6c5ce7",
    color: "white",
    border: "none",
    padding: "0.8rem 1.2rem",
    borderRadius: "10px",
    cursor: "pointer",
    fontWeight: "bold",
    marginRight: "0.75rem",
    boxShadow: "0 4px 10px rgba(0,0,0,0.25)",
  };

  const cancelButtonStyle = {
    background: "#636e72",
    color: "white",
    border: "none",
    padding: "0.8rem 1.2rem",
    borderRadius: "10px",
    cursor: "pointer",
    fontWeight: "bold",
  };

  return (
    <div style={{ marginTop: "2rem" }}>
      <h2 style={{ color: "#a29bfe" }}>
        {editingIndex !== null ? "Edit Stream" : "Log a Stream"}
      </h2>

      <form onSubmit={handleSubmit}>
        <div style={sectionStyle}>
          <h3 style={sectionTitleStyle}>Stream Setup</h3>
          <p style={helperTextStyle}>
            Start with the basics so you know exactly which stream you’re logging.
          </p>

          <div style={gridStyle}>
            <div>
              <label style={labelStyle}>Date</label>
              <input
                type="date"
                name="date"
                value={formData.date}
                onChange={handleChange}
                style={inputStyle}
              />
            </div>

            <div>
              <label style={labelStyle}>Game</label>
              <input
                list="game-options"
                name="game"
                value={formData.game}
                onChange={handleChange}
                style={inputStyle}
                placeholder="Select or type a game"
              />
              <datalist id="game-options">
                {gameOptions.map((game) => (
                  <option key={game} value={game} />
                ))}
              </datalist>
            </div>

            <div>
              <label style={labelStyle}>Stream Type</label>
              <select
                name="streamType"
                value={formData.streamType}
                onChange={handleChange}
                style={inputStyle}
              >
                <option value="">Select</option>
                <option value="Solo">Solo</option>
                <option value="Duo">Duo</option>
                <option value="Group">Group</option>
              </select>
            </div>

            <div>
              <label style={labelStyle}>Stream Length (hours)</label>
              <input
                type="number"
                name="streamLength"
                value={formData.streamLength}
                onChange={handleChange}
                style={inputStyle}
              />
            </div>

            <div>
              <label style={labelStyle}>Stream Goal</label>
              <select
                name="streamGoal"
                value={formData.streamGoal}
                onChange={handleChange}
                style={inputStyle}
              >
                <option value="">Select a goal</option>
                <option value="Growth">Growth</option>
                <option value="Community">Community</option>
                <option value="Practice">Practice</option>
                <option value="Fun">Fun</option>
                <option value="Revenue">Revenue</option>
                <option value="Ranked Grind">Ranked Grind</option>
                <option value="Testing Content">Testing Content</option>
              </select>
            </div>
          </div>
        </div>

        <div style={sectionStyle}>
          <h3 style={sectionTitleStyle}>Mood & Self Rating</h3>
          <p style={helperTextStyle}>
            Fill this out before focusing on the hard numbers.
          </p>

          <p style={helperTextStyle}>
            1 = very low / very bad
            <br />
            2 = below average
            <br />
            3 = neutral
            <br />
            4 = good
            <br />
            5 = excellent
          </p>

          <div style={gridStyle}>
            <div>
              <label style={labelStyle}>Mood Before</label>
              <input
                type="number"
                min="1"
                max="5"
                name="moodBefore"
                value={formData.moodBefore}
                onChange={handleChange}
                style={inputStyle}
              />
            </div>

            <div>
              <label style={labelStyle}>Mood During</label>
              <input
                type="number"
                min="1"
                max="5"
                name="moodDuring"
                value={formData.moodDuring}
                onChange={handleChange}
                style={inputStyle}
              />
            </div>

            <div>
              <label style={labelStyle}>Mood After</label>
              <input
                type="number"
                min="1"
                max="5"
                name="moodAfter"
                value={formData.moodAfter}
                onChange={handleChange}
                style={inputStyle}
              />
            </div>

            <div>
              <label style={labelStyle}>Energy Level</label>
              <input
                type="number"
                min="1"
                max="5"
                name="energyLevel"
                value={formData.energyLevel}
                onChange={handleChange}
                style={inputStyle}
              />
            </div>

            <div>
              <label style={labelStyle}>Frustration Level</label>
              <input
                type="number"
                min="1"
                max="5"
                name="frustrationLevel"
                value={formData.frustrationLevel}
                onChange={handleChange}
                style={inputStyle}
              />
              <p style={smallHelperStyle}>1 = calm, 5 = very frustrated</p>
            </div>

            <div>
              <label style={labelStyle}>Confidence in Performance</label>
              <input
                type="number"
                min="1"
                max="5"
                name="confidenceLevel"
                value={formData.confidenceLevel}
                onChange={handleChange}
                style={inputStyle}
              />
            </div>

            <div>
              <label style={labelStyle}>Overall Stream Rating</label>
              <input
                type="number"
                min="1"
                max="5"
                name="overallRating"
                value={formData.overallRating}
                onChange={handleChange}
                style={inputStyle}
              />
              <p style={smallHelperStyle}>
                Your overall gut-level rating before digging into the numbers
              </p>
            </div>
          </div>
        </div>

        <div style={sectionStyle}>
          <h3 style={sectionTitleStyle}>Analytics</h3>
          <p style={helperTextStyle}>
            Now log the measurable results so you can compare perception vs reality.
          </p>

          <div style={gridStyle}>
            <div>
              <label style={labelStyle}>Wins</label>
              <input
                type="number"
                name="wins"
                value={formData.wins}
                onChange={handleChange}
                style={inputStyle}
              />
            </div>

            <div>
              <label style={labelStyle}>Losses</label>
              <input
                type="number"
                name="losses"
                value={formData.losses}
                onChange={handleChange}
                style={inputStyle}
              />
            </div>

            <div>
              <label style={labelStyle}>Earnings</label>
              <input
                type="number"
                name="earnings"
                value={formData.earnings}
                onChange={handleChange}
                style={inputStyle}
              />
            </div>

            <div>
              <label style={labelStyle}>Average Viewers</label>
              <input
                type="number"
                name="avgViewers"
                value={formData.avgViewers}
                onChange={handleChange}
                style={inputStyle}
              />
            </div>

            <div>
              <label style={labelStyle}>Peak Viewers</label>
              <input
                type="number"
                name="peakViewers"
                value={formData.peakViewers}
                onChange={handleChange}
                style={inputStyle}
              />
            </div>

            <div>
              <label style={labelStyle}>Chat Activity (1–5)</label>
              <input
                type="number"
                min="1"
                max="5"
                name="chatActivity"
                value={formData.chatActivity}
                onChange={handleChange}
                style={inputStyle}
              />
              <p style={smallHelperStyle}>
                1 = dead chat, 3 = moderate, 5 = very active
              </p>
            </div>

            <div>
              <label style={labelStyle}>Followers Gained</label>
              <input
                type="number"
                name="followersGained"
                value={formData.followersGained}
                onChange={handleChange}
                style={inputStyle}
              />
            </div>
          </div>
        </div>

        <div style={sectionStyle}>
          <h3 style={sectionTitleStyle}>Reflection</h3>
          <p style={helperTextStyle}>
            Jot down anything you think may help us understand what affected the performance of your stream.
          </p>

          <label style={labelStyle}>Notes</label>
          <textarea
            name="diary"
            value={formData.diary}
            onChange={handleChange}
            rows="5"
            placeholder="What influenced this stream? (energy, game choice, chat activity, distractions, timing, etc.)"
            style={{
              ...inputStyle,
              resize: "vertical",
              minHeight: "120px",
            }}
          />
        </div>

        <div style={sectionStyle}>
          <h3 style={sectionTitleStyle}>Stream Feel Tags</h3>
          <p style={helperTextStyle}>
            These describe how the stream felt while you were live.
          </p>

          <div style={tagGridStyle}>
            {feelTags.map((tag) => (
              <label key={tag} style={tagLabelStyle}>
                <input
                  type="checkbox"
                  checked={formData.feelTags.includes(tag)}
                  onChange={() => handleTagToggle("feelTags", tag)}
                />
                {tag}
              </label>
            ))}
          </div>
        </div>

        <div style={sectionStyle}>
          <h3 style={sectionTitleStyle}>Stream Action Tags</h3>
          <p style={helperTextStyle}>
            These track what you actually did so the app can spot patterns later.
          </p>

          <div style={tagGridStyle}>
            {actionTags.map((tag) => (
              <label key={tag} style={tagLabelStyle}>
                <input
                  type="checkbox"
                  checked={formData.actionTags.includes(tag)}
                  onChange={() => handleTagToggle("actionTags", tag)}
                />
                {tag}
              </label>
            ))}
          </div>
        </div>

        <br />

        <button type="submit" style={buttonStyle}>
          {editingIndex !== null ? "Update Stream" : "Save Stream"}
        </button>

        {editingIndex !== null && (
          <button
            type="button"
            style={cancelButtonStyle}
            onClick={onCancelEdit}
          >
            Cancel Edit
          </button>
        )}
      </form>
    </div>
  );
}

export default StreamForm;