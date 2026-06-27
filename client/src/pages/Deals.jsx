import { useEffect, useState } from "react";
import axios from "axios";

const STAGES = ["Qualified", "Proposal", "Negotiation", "Closed Won", "Closed Lost"];

function DealModal({ deal, contacts, onClose, onSave }) {
  const [form, setForm] = useState(
    deal
      ? { ...deal }
      : { title: "", contactId: "", value: "", stage: "Qualified", probability: "", closingDate: "" }
  );

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(form);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>{deal ? "Edit Deal" : "New Deal"}</h3>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <form onSubmit={handleSubmit} className="modal-form">
          <div className="field-group">
            <label className="field-label">Deal Title *</label>
            <input className="field-input" name="title" value={form.title} onChange={handleChange} required />
          </div>
          <div className="field-group">
            <label className="field-label">Contact *</label>
            <select className="field-input" name="contactId" value={form.contactId} onChange={handleChange} required>
              <option value="">Select a contact</option>
              {contacts.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
          <div className="field-row">
            <div className="field-group">
              <label className="field-label">Deal Value ($)</label>
              <input className="field-input" name="value" type="number" min="0" value={form.value} onChange={handleChange} />
            </div>
            <div className="field-group">
              <label className="field-label">Probability (%)</label>
              <input className="field-input" name="probability" type="number" min="0" max="100" value={form.probability} onChange={handleChange} />
            </div>
          </div>
          <div className="field-group">
            <label className="field-label">Stage</label>
            <select className="field-input" name="stage" value={form.stage} onChange={handleChange}>
              {STAGES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
          <div className="field-group">
            <label className="field-label">Closing Date</label>
            <input className="field-input" name="closingDate" type="date" value={form.closingDate} onChange={handleChange} />
          </div>
          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn-primary">Save Deal</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function Deals() {
  const [deals, setDeals] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editDeal, setEditDeal] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filterStage, setFilterStage] = useState("All");
  const [sortField, setSortField] = useState("value");
  const [sortDir, setSortDir] = useState("desc");

  const fetchAll = async () => {
    const [dealsRes, contactsRes] = await Promise.all([
      axios.get("/api/deals"),
      axios.get("/api/contacts"),
    ]);
    setDeals(dealsRes.data);
    setContacts(contactsRes.data);
    setLoading(false);
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const handleSave = async (form) => {
    if (editDeal) {
      await axios.put(`/api/deals/${editDeal.id}`, form);
    } else {
      await axios.post("/api/deals", form);
    }
    setShowModal(false);
    setEditDeal(null);
    fetchAll();
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this deal?")) return;
    await axios.delete(`/api/deals/${id}`);
    fetchAll();
  };

  const openEdit = (deal) => {
    setEditDeal(deal);
    setShowModal(true);
  };

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDir(sortDir === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDir("desc");
    }
  };

  const filtered = deals
    .filter((d) => filterStage === "All" || d.stage === filterStage)
    .sort((a, b) => {
      const valA = a[sortField];
      const valB = b[sortField];
      if (typeof valA === "number") {
        return sortDir === "asc" ? valA - valB : valB - valA;
      }
      return sortDir === "asc"
        ? String(valA).localeCompare(String(valB))
        : String(valB).localeCompare(String(valA));
    });

  const totalValue = filtered.reduce((sum, d) => sum + d.value, 0);

  const stageBadge = (stage) => {
    const map = {
      Qualified: "badge-blue",
      Proposal: "badge-yellow",
      Negotiation: "badge-purple",
      "Closed Won": "badge-green",
      "Closed Lost": "badge-red",
    };
    return <span className={`badge ${map[stage] || "badge-gray"}`}>{stage}</span>;
  };

  const SortIcon = ({ field }) => {
    if (sortField !== field) return <span className="sort-icon">↕</span>;
    return <span className="sort-icon active">{sortDir === "asc" ? "↑" : "↓"}</span>;
  };

  const probBar = (prob) => (
    <div className="prob-bar-bg">
      <div className="prob-bar-fill" style={{ width: `${prob}%` }} />
      <span className="prob-label">{prob}%</span>
    </div>
  );

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Deals</h1>
          <p className="page-subtitle">
            {filtered.length} deals · Total value: ${totalValue.toLocaleString()}
          </p>
        </div>
        <button
          className="btn-primary"
          onClick={() => { setEditDeal(null); setShowModal(true); }}
        >
          + Add Deal
        </button>
      </div>

      <div className="toolbar">
        <div className="filter-tabs">
          {["All", ...STAGES].map((s) => (
            <button
              key={s}
              className={`filter-tab ${filterStage === s ? "filter-tab-active" : ""}`}
              onClick={() => setFilterStage(s)}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="page-loading">Loading deals…</div>
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th onClick={() => handleSort("title")} className="sortable">
                  Deal Title <SortIcon field="title" />
                </th>
                <th>Contact</th>
                <th onClick={() => handleSort("value")} className="sortable">
                  Value <SortIcon field="value" />
                </th>
                <th>Stage</th>
                <th onClick={() => handleSort("probability")} className="sortable">
                  Probability <SortIcon field="probability" />
                </th>
                <th onClick={() => handleSort("closingDate")} className="sortable">
                  Closing Date <SortIcon field="closingDate" />
                </th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="empty-row">No deals found</td>
                </tr>
              ) : (
                filtered.map((d) => (
                  <tr key={d.id}>
                    <td className="td-bold">{d.title}</td>
                    <td>{d.contactName}</td>
                    <td className="td-value">${Number(d.value).toLocaleString()}</td>
                    <td>{stageBadge(d.stage)}</td>
                    <td>{probBar(d.probability)}</td>
                    <td>{d.closingDate || "—"}</td>
                    <td className="td-actions">
                      <button className="action-btn edit-btn" onClick={() => openEdit(d)}>Edit</button>
                      <button className="action-btn delete-btn" onClick={() => handleDelete(d.id)}>Delete</button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {showModal && (
        <DealModal
          deal={editDeal}
          contacts={contacts}
          onClose={() => { setShowModal(false); setEditDeal(null); }}
          onSave={handleSave}
        />
      )}
    </div>
  );
}
