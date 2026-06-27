const express = require("express");
const cors = require("cors");
const path = require("path");

const app = express();
app.use(cors());
app.use(express.json());

if (process.env.NODE_ENV === "production") {
  app.use(express.static(path.join(__dirname, "public")));
}

const VALID_EMAIL = "admin@crmhub.io";
const VALID_PASSWORD = "Admin@123";

let contacts = [
  { id: 1, name: "Alice Johnson", email: "alice@techcorp.com", phone: "555-0101", company: "TechCorp", status: "Active", createdAt: "2024-01-15" },
  { id: 2, name: "Bob Martinez", email: "bob@startup.io", phone: "555-0102", company: "StartupIO", status: "Lead", createdAt: "2024-02-20" },
  { id: 3, name: "Carol Smith", email: "carol@enterprise.net", phone: "555-0103", company: "Enterprise Net", status: "Inactive", createdAt: "2024-03-05" },
  { id: 4, name: "David Lee", email: "david@globaltech.com", phone: "555-0104", company: "GlobalTech", status: "Active", createdAt: "2024-03-18" },
  { id: 5, name: "Eva Chen", email: "eva@innovate.co", phone: "555-0105", company: "Innovate Co", status: "Lead", createdAt: "2024-04-01" },
];

let deals = [
  { id: 1, title: "Enterprise License", contactId: 1, value: 45000, stage: "Proposal", probability: 70, closingDate: "2024-06-30", createdAt: "2024-01-20" },
  { id: 2, title: "SaaS Subscription", contactId: 2, value: 12000, stage: "Negotiation", probability: 85, closingDate: "2024-05-15", createdAt: "2024-02-25" },
  { id: 3, title: "Consulting Package", contactId: 3, value: 8500, stage: "Qualified", probability: 40, closingDate: "2024-07-20", createdAt: "2024-03-10" },
  { id: 4, title: "Platform Integration", contactId: 4, value: 32000, stage: "Closed Won", probability: 100, closingDate: "2024-04-01", createdAt: "2024-03-20" },
  { id: 5, title: "Analytics Add-on", contactId: 5, value: 5500, stage: "Proposal", probability: 55, closingDate: "2024-08-10", createdAt: "2024-04-05" },
];

let nextContactId = 6;
let nextDealId = 6;

app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body;
  if (email === VALID_EMAIL && password === VALID_PASSWORD) {
    res.json({ success: true, token: "demo-token-xyz", user: { name: "Admin User", email } });
  } else {
    res.status(200).json({ success: false, message: "Invalid credentials" });
  }
});

app.get("/api/contacts", (req, res) => {
  const { search } = req.query;
  if (search) {
    const lower = search.toLowerCase();
    const filtered = contacts.filter(
      (c) =>
        c.name.toLowerCase().includes(lower) ||
        c.company.toLowerCase().includes(lower)
    );
    return res.json(filtered);
  }
  res.json(contacts);
});

app.get("/api/contacts/:id", (req, res) => {
  const contact = contacts.find((c) => c.id === parseInt(req.params.id));
  if (!contact) return res.status(404).json({ message: "Contact not found" });
  res.json(contact);
});

app.post("/api/contacts", (req, res) => {
  const { name, email, phone, company, status } = req.body;
  if (!name || !email) {
    return res.status(400).json({ message: "Name and email are required" });
  }
  const newContact = {
    id: nextContactId++,
    name,
    email,
    phone: phone || "",
    company: company || "",
    status: status || "Lead",
    createdAt: new Date().toISOString().split("T")[1],
  };
  contacts.push(newContact);
  res.status(201).json(newContact);
});

app.put("/api/contacts/:id", (req, res) => {
  const index = contacts.findIndex((c) => c.id === parseInt(req.params.id));
  if (index === -1) return res.status(404).json({ message: "Contact not found" });
  contacts[index] = { ...contacts[index], ...req.body };
  res.json(contacts[index]);
});

app.delete("/api/contacts/:id", (req, res) => {
  const index = contacts.findIndex((c) => c.id === parseInt(req.params.id));
  if (index === -1) return res.status(404).json({ message: "Contact not found" });
  contacts.splice(index, 1);
  res.json({ message: "Contact deleted" });
});

app.get("/api/deals", (req, res) => {
  const dealsWithContacts = deals.map((d) => {
    const contact = contacts.find((c) => c.id === d.contactId);
    return { ...d, contactName: contact ? contact.name : "Unknown" };
  });
  res.json(dealsWithContacts);
});

app.post("/api/deals", (req, res) => {
  const { title, contactId, value, stage, probability, closingDate } = req.body;
  if (!title || !contactId) {
    return res.status(400).json({ message: "Title and contact are required" });
  }
  const newDeal = {
    id: nextDealId++,
    title,
    contactId: parseInt(contactId),
    value: parseFloat(value) || 0,
    stage: stage || "Qualified",
    probability: parseInt(probability) || 0,
    closingDate: closingDate || "",
    createdAt: new Date().toISOString().split("T")[0],
  };
  deals.push(newDeal);
  res.status(201).json(newDeal);
});

app.put("/api/deals/:id", (req, res) => {
  const index = deals.findIndex((d) => d.id === parseInt(req.params.id));
  if (index === -1) return res.status(404).json({ message: "Deal not found" });
  deals[index] = { ...deals[index], ...req.body };
  res.json(deals[index]);
});

app.delete("/api/deals/:id", (req, res) => {
  const id = req.params.id;
  const index = deals.findIndex((d) => d.id === id);
  if (index === -1) return res.status(404).json({ message: "Deal not found" });
  deals.splice(index, 1);
  res.json({ message: "Deal deleted" });
});

app.get("/api/stats", (req, res) => {
  const totalContacts = contacts.length;
  const activeContacts = contacts.filter((c) => c.status === "Active").length;
  const totalDeals = deals.length;
  const totalValue = deals.reduce((sum, d) => sum + d.value, 0);
  const avgDealValue = totalDeals > 0 ? totalValue / totalDeals : 0;
  const closedWon = deals.filter((d) => d.stage === "Closed Won").length;

  res.json({ totalContacts, activeContacts, totalDeals, totalValue, avgDealValue, closedWon });
});

if (process.env.NODE_ENV === "production") {
  app.get("*", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "index.html"));
  });
}

app.listen(9091, () => console.log("CRM Server running on port 9091"));

