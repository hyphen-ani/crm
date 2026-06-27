import { useEffect, useState } from "react";
import axios from "axios";

const STATUS_OPTIONS = ["Lead", "Active", "Inactive"];

function ContactModal({ contact, onClose, onSave }) {
  const [form, setForm] = useState(
    contact || { name: "", email: "", phone: "", company: "", status: "Lead" }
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
          <h3>{contact ? "Edit Contact" : "New Contact"}</h3>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <form onSubmit={handleSubmit} className="modal-form">
          <div className="field-group">
            <label className="field-label">Full Name *</label>
            <input className="field-input" name="name" value={form.name} onChange={handleChange} required />
          </div>
          <div className="field-group">
            <label className="field-label">Email *</label>
            <input className="field-input" name="email" type="email" value={form.email} onChange={handleChange} required />
          </div>
          <div className="field-group">
            <label className="field-label">Phone</label>
            <input className="field-input" name="phone" value={form.phone} onChange={handleChange} />
          </div>
          <div className="field-group">
            <label className="field-label">Company</label>
            <input className="field-input" name="company" value={form.company} onChange={handleChange} />
          </div>
          <div className="field-group">
            <label className="field-label">Status</label>
            <select className="field-input" name="status" value={form.status} onChange={handleChange}>
              {STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn-primary">Save Contact</button>
          </div>
        </form>
      </div>
    </div>
  );
}

function DeleteConfirm({ contact, onClose, onConfirm }) {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal modal-sm" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Delete Contact</h3>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <p className="confirm-text">
          Are you sure you want to delete <strong>{contact.name}</strong>? This action cannot be undone.
        </p>
        <div className="modal-actions">
          <button className="btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn-danger" onClick={onConfirm}>Delete</button>
        </div>
      </div>
    </div>
  );
}

export default function Contacts() {
  const [contacts, setContacts] = useState([]);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const [showModal, setShowModal] = useState(false);
  const [editContact, setEditContact] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sortField, setSortField] = useState("name");
  const [sortDir, setSortDir] = useState("asc");

  const fetchContacts = async () => {
    const res = await axios.get("/api/contacts", {
      params: search ? { search } : {},
    });
    setContacts(res.data);
    setLoading(false);
  };

  useEffect(() => {
    fetchContacts();
  }, [search]);

  const handleSave = async (form) => {
    if (editContact) {
      await axios.put(`/api/contacts/${editContact.id}`, form);
    } else {
      await axios.post("/api/contacts", form);
    }
    setShowModal(false);
    setEditContact(null);
    fetchContacts();
  };

  const handleDelete = async () => {
    await axios.delete(`/api/contacts/${deleteTarget.id}`);
    setDeleteTarget(null);
    fetchContacts();
  };

  const openEdit = (contact) => {
    setEditContact(contact);
    setShowModal(false);
  };

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDir(sortDir === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDir("asc");
    }
  };

  const filtered = contacts
    .filter((c) => filterStatus === "All" || c.status === filterStatus)
    .sort((a, b) => {
      const valA = a[sortField] || "";
      const valB = b[sortField] || "";
      return sortDir === "asc"
        ? valA.localeCompare(valB)
        : valB.localeCompare(valA);
    });

  const statusBadge = (status) => {
    const map = { Active: "badge-green", Lead: "badge-blue", Inactive: "badge-gray" };
    return <span className={`badge ${map[status] || "badge-gray"}`}>{status}</span>;
  };

  const SortIcon = ({ field }) => {
    if (sortField !== field) return <span className="sort-icon">↕</span>;
    return <span className="sort-icon active">{sortDir === "asc" ? "↑" : "↓"}</span>;
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Contacts</h1>
          <p className="page-subtitle">{filtered.length} contacts found</p>
        </div>
        <button
          className="btn-primary"
          onClick={() => { setEditContact(null); setShowModal(true); }}
        >
          + Add Contact
        </button>
      </div>

      <div className="toolbar">
        <input
          className="search-input"
          type="text"
          placeholder="Search by name or company…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div className="filter-tabs">
          {["All", ...STATUS_OPTIONS].map((s) => (
            <button
              key={s}
              className={`filter-tab ${filterStatus === s ? "filter-tab-active" : ""}`}
              onClick={() => setFilterStatus(s)}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="page-loading">Loading contacts…</div>
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th onClick={() => handleSort("name")} className="sortable">
                  Name <SortIcon field="name" />
                </th>
                <th onClick={() => handleSort("email")} className="sortable">
                  Email <SortIcon field="email" />
                </th>
                <th>Phone</th>
                <th onClick={() => handleSort("company")} className="sortable">
                  Company <SortIcon field="company" />
                </th>
                <th>Status</th>
                <th>Created</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="empty-row">No contacts found</td>
                </tr>
              ) : (
                filtered.map((c) => (
                  <tr key={c.id}>
                    <td className="td-name">
                      <div className="contact-avatar">{c.name.charAt(0)}</div>
                      {c.name}
                    </td>
                    <td>{c.email}</td>
                    <td>{c.phone || "—"}</td>
                    <td>{c.company || "—"}</td>
                    <td>{statusBadge(c.status)}</td>
                    <td>{c.createdAt}</td>
                    <td className="td-actions">
                      <button className="action-btn edit-btn" onClick={() => openEdit(c)}>Edit</button>
                      <button className="action-btn delete-btn" onClick={() => setDeleteTarget(c)}>Delete</button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {(showModal || editContact) && (
        <ContactModal
          contact={editContact}
          onClose={() => { setShowModal(false); setEditContact(null); }}
          onSave={handleSave}
        />
      )}

      {deleteTarget && (
        <DeleteConfirm
          contact={deleteTarget}
          onClose={() => setDeleteTarget(null)}
          onConfirm={handleDelete}
        />
      )}
    </div>
  );
}
