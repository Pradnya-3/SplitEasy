import { useState, useEffect } from "react";
import { request } from "./api";

export default function GroupList({ onOpen }) {
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [name, setName] = useState("");
  const [membersText, setMembersText] = useState("");

  useEffect(() => {
    request("/api/groups")
      .then(setGroups)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  async function createGroup() {
    // "Aman, Riya, Karan" becomes ["Aman", "Riya", "Karan"]
    const members = membersText.split(",").map((m) => m.trim()).filter((m) => m !== "");
    try {
      const group = await request("/api/groups", {
        method: "POST",
        body: JSON.stringify({ name, members }),
      });
      setGroups([group, ...groups]);
      setName("");
      setMembersText("");
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }

  async function deleteGroup(group) {
    if (!window.confirm(`Delete "${group.name}" and all its expenses?`)) return;
    try {
      await request("/api/groups/" + group._id, { method: "DELETE" });
      setGroups(groups.filter((g) => g._id !== group._id));
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) return <p className="loading">Loading your groups...</p>;

  return (
    <div>
      {error && <div className="error">{error}</div>}

      <div className="layout">
        <section className="card">
          <h2>Create a group</h2>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Group name (e.g. Goa Trip)" />
          <input
            value={membersText}
            onChange={(e) => setMembersText(e.target.value)}
            placeholder="Members, separated by commas (2 to 6)"
          />
          <button className="btn full" onClick={createGroup}>
            Create group
          </button>
          <p className="hint">Example: Aman, Riya, Karan</p>
        </section>

        <section className="card">
          <h2>Your groups</h2>
          {groups.length === 0 && <p className="hint">No groups yet. Create your first one.</p>}
          {groups.map((g) => (
            <div key={g._id} className="item">
              <div className="item-text">
                <b>{g.name}</b>
                <small>{g.members.join(", ")}</small>
              </div>
              <button className="btn small" onClick={() => onOpen(g)}>
                Open
              </button>
              <button className="del" onClick={() => deleteGroup(g)}>
                Delete
              </button>
            </div>
          ))}
        </section>
      </div>
    </div>
  );
}