import React, { useEffect, useState } from "react";
import { Phone, Trash2, Plus, Stethoscope } from "lucide-react";
import { api } from "../api";

const tel = (n) => "tel:" + n.replace(/[^\d+]/g, "");

export default function Professionals() {
  const [pros, setPros] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [form, setForm] = useState({ name: "", role: "", phone: "" });
  const [error, setError] = useState("");

  const loadContacts = () => api.contacts().then((r) => setContacts(r.data)).catch((e) => setError(e.message));
  useEffect(() => {
    api.professionals().then((r) => setPros(r.data)).catch((e) => setError(e.message));
    loadContacts();
  }, []);

  async function add(e) {
    e.preventDefault();
    setError("");
    try { await api.addContact(form); setForm({ name: "", role: "", phone: "" }); loadContacts(); }
    catch (err) { setError(err.message); }
  }

  const callBtn = { display: "inline-flex", alignItems: "center", gap: 6, background: "#6b46c1", color: "#fff", padding: "8px 14px", borderRadius: 8, fontWeight: 700, fontSize: 13, textDecoration: "none" };
  const input = { padding: "9px 11px", border: "1px solid #ddd9ef", borderRadius: 8, font: "inherit", fontSize: 13, flex: "1 1 150px", minWidth: 0 };

  return (
    <div id="professionals" className="card" style={{ marginTop: 12 }}>
      <h2 style={{ display: "flex", alignItems: "center", gap: 8 }}><Stethoscope size={22} /> Talk to Professionals</h2>
      <p className="subtitle" style={{ fontSize: 12, marginBottom: 12 }}>Trained counsellors and doctors you can call. Free helplines are open all day.</p>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 12 }}>
        {pros.map((p) => (
          <div key={p.name} style={{ border: "1px solid #e2e0f0", borderRadius: 12, padding: 14, background: "#faf9ff" }}>
            <b style={{ fontSize: 15 }}>{p.name}</b>
            <div style={{ fontSize: 12, color: "#666", margin: "2px 0 8px" }}>{p.role}</div>
            <div style={{ fontSize: 13 }}>📞 <b>{p.phone}</b>{p.altPhone && <span> or {p.altPhone}</span>}</div>
            <div style={{ fontSize: 12, color: "#555", marginTop: 4 }}>🕒 {p.hours}{p.languages && ` · ${p.languages}`}</div>
            {p.note && <div style={{ fontSize: 12, color: "#555", margin: "6px 0" }}>{p.note}</div>}
            <a href={tel(p.phone)} style={{ ...callBtn, marginTop: 8 }}><Phone size={15} /> Call {p.phone}</a>
          </div>
        ))}
      </div>

      <h3 style={{ margin: "22px 0 4px", fontSize: 16 }}>My Trusted Contacts</h3>
      <p className="subtitle" style={{ fontSize: 12 }}>Add your own doctor, college counsellor or someone you trust. Only you can see this list.</p>

      {contacts.length === 0 && <p style={{ fontSize: 13, color: "#777" }}>No contacts yet.</p>}
      {contacts.map((c) => (
        <div key={c._id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 0", borderTop: "1px solid #eee", flexWrap: "wrap" }}>
          <div style={{ flex: 1, minWidth: 140 }}>
            <b>{c.name}</b>{c.role && <span style={{ color: "#777", fontSize: 12 }}> · {c.role}</span>}
            <div style={{ fontSize: 13 }}>{c.phone}</div>
          </div>
          <a href={tel(c.phone)} style={callBtn}><Phone size={15} /> Call</a>
          <Trash2 size={18} style={{ cursor: "pointer" }} title="Remove" onClick={() => api.deleteContact(c._id).then(loadContacts)} />
        </div>
      ))}

      <form onSubmit={add} style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 12 }}>
        <input style={input} placeholder="Name (e.g. Dr. Name)" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required maxLength={80} />
        <input style={input} placeholder="Role (e.g. Psychiatrist)" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} maxLength={60} />
        <input style={input} placeholder="Phone number" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required inputMode="tel" />
        <button className="primary-btn" style={{ width: "auto", padding: "9px 16px" }}><Plus size={15} /> Add</button>
      </form>
      {error && <div style={{ color: "#c0392b", fontSize: 13, marginTop: 8 }}>{error}</div>}
    </div>
  );
}
