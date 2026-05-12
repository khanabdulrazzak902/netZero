const path = require("path");
const express = require("express");
const cors = require("cors");
const db = require("./database"); // import the separated DB

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
// Serve static files from the parent directory
app.use(express.static(path.join(__dirname, "..")));

const isValidEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

app.post("/api/contact", (req, res) => {
  const { name, email, industry, pledge, pledge_value } = req.body || {};
  const cleanName = String(name || "").trim();
  const cleanEmail = String(email || "").trim();
  const cleanIndustry = String(industry || "").trim();
  const cleanPledge = String(pledge || "").trim();
  const parsedPledgeValue = Number(pledge_value);

  if (!cleanName || !cleanEmail || !cleanIndustry || !cleanPledge || Number.isNaN(parsedPledgeValue)) {
    return res.status(400).json({ error: "All fields are required." });
  }

  if (!isValidEmail(cleanEmail)) {
    return res.status(400).json({ error: "Invalid email address." });
  }

  if (parsedPledgeValue < 0) {
    return res.status(400).json({ error: "Pledge value must be zero or greater." });
  }

  const insertCompany = db.prepare(`
    INSERT INTO companies (name, email, industry, pledge, pledge_value, date)
    VALUES (@name, @email, @industry, @pledge, @pledge_value, @date)
  `);

  const date = new Date().toISOString();
  const result = insertCompany.run({
    name: cleanName,
    email: cleanEmail,
    industry: cleanIndustry,
    pledge: cleanPledge,
    pledge_value: Math.round(parsedPledgeValue),
    date
  });

  return res.status(201).json({
    message: "Welcome to the NetZero movement! Your pledge has been recorded.",
    id: result.lastInsertRowid
  });
});

app.get("/api/companies", (_req, res) => {
  const rows = db
    .prepare("SELECT id, name, email, industry, pledge, pledge_value, date FROM companies ORDER BY pledge_value DESC LIMIT 10")
    .all();
  res.json(rows);
});

// Admin-only: return ALL companies, newest first (no LIMIT)
app.get("/api/companies/all", (_req, res) => {
  const rows = db
    .prepare("SELECT id, name, email, industry, pledge, pledge_value, date FROM companies ORDER BY id DESC")
    .all();
  res.json(rows);
});

app.put("/api/companies/:id", (req, res) => {
  const id = Number(req.params.id);
  const { name, email, industry, pledge, pledge_value } = req.body || {};
  const cleanName = String(name || "").trim();
  const cleanEmail = String(email || "").trim();
  const cleanIndustry = String(industry || "").trim();
  const cleanPledge = String(pledge || "").trim();
  const parsedPledgeValue = Number(pledge_value);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: "Invalid company id." });
  }

  if (!cleanName || !cleanEmail || !cleanIndustry || !cleanPledge || Number.isNaN(parsedPledgeValue)) {
    return res.status(400).json({ error: "All fields are required." });
  }

  const updateCompany = db.prepare(`
    UPDATE companies 
    SET name = @name, email = @email, industry = @industry, pledge = @pledge, pledge_value = @pledge_value
    WHERE id = @id
  `);

  const result = updateCompany.run({
    id,
    name: cleanName,
    email: cleanEmail,
    industry: cleanIndustry,
    pledge: cleanPledge,
    pledge_value: Math.round(parsedPledgeValue)
  });

  if (result.changes === 0) {
    return res.status(404).json({ error: "Company not found." });
  }

  return res.json({ message: "Company updated successfully." });
});

app.delete("/api/companies/:id", (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: "Invalid company id." });
  }

  const deletion = db.prepare("DELETE FROM companies WHERE id = ?").run(id);
  if (deletion.changes === 0) {
    return res.status(404).json({ error: "Company not found." });
  }

  return res.json({ message: "Company deleted successfully." });
});

// For backward compatibility
app.get("/companies", (_req, res) => {
  const rows = db.prepare("SELECT id, name, email, industry, pledge, pledge_value, date FROM companies ORDER BY id DESC").all();
  res.json(rows);
});
app.delete("/companies/:id", (req, res) => {
  const id = Number(req.params.id);
  const deletion = db.prepare("DELETE FROM companies WHERE id = ?").run(id);
  if (deletion.changes === 0) return res.status(404).json({ error: "Company not found." });
  res.json({ message: "Company deleted successfully." });
});
app.post("/register", (req, res) => {
  // same implementation as /api/contact, this avoids breaking old scripts. 
  // Let's redirect internally.
  req.url = '/api/contact';
  app._router.handle(req, res, () => {});
});

app.get("/api/initiatives", (_req, res) => {
  const rows = db.prepare("SELECT id, title, category, description, icon FROM initiatives").all();
  res.json(rows);
});

app.get("/api/facts/random", (req, res) => {
  const excludeId = parseInt(req.query.exclude, 10);
  let fact;
  if (!Number.isNaN(excludeId)) {
    fact = db.prepare("SELECT id, fact_text, category FROM facts WHERE id != ? ORDER BY RANDOM() LIMIT 1").get(excludeId);
  } else {
    fact = db.prepare("SELECT id, fact_text, category FROM facts ORDER BY RANDOM() LIMIT 1").get();
  }
  if (!fact) return res.status(404).json({ error: "No facts available." });
  return res.json(fact);
});

// backward compatibility
app.get("/facts/random", (req, res) => {
  const excludeId = parseInt(req.query.exclude, 10);
  let fact;
  if (!Number.isNaN(excludeId)) {
    fact = db.prepare("SELECT id, fact_text, category FROM facts WHERE id != ? ORDER BY RANDOM() LIMIT 1").get(excludeId);
  } else {
    fact = db.prepare("SELECT id, fact_text, category FROM facts ORDER BY RANDOM() LIMIT 1").get();
  }
  if (!fact) return res.status(404).json({ error: "No facts available." });
  return res.json(fact);
});
app.get("/facts", (_req, res) => {
  const facts = db.prepare("SELECT id, fact_text, category FROM facts ORDER BY id ASC").all();
  return res.json(facts);
});

app.get("/api/stats", (_req, res) => {
  const totalCompanies = db.prepare("SELECT COUNT(*) AS total FROM companies").get().total;
  const totalPledgeUnits = db.prepare("SELECT COALESCE(SUM(pledge_value), 0) AS total FROM companies").get().total;
  const totalCo2Saved = Number((totalPledgeUnits * 0.022).toFixed(2));

  const treesPledged = db
    .prepare("SELECT COALESCE(SUM(pledge_value), 0) AS total FROM companies WHERE LOWER(pledge) LIKE '%plant trees%'")
    .get().total;

  return res.json({
    total_companies: totalCompanies,
    total_trees_pledged: treesPledged,
    total_co2_saved_estimate: totalCo2Saved
  });
});

app.get("/stats", (_req, res) => {
  const totalCompanies = db.prepare("SELECT COUNT(*) AS total FROM companies").get().total;
  const treesPledged = db.prepare("SELECT COALESCE(SUM(pledge_value), 0) AS total FROM companies WHERE LOWER(pledge) LIKE '%plant trees%'").get().total;
  const totalPledgeUnits = db.prepare("SELECT COALESCE(SUM(pledge_value), 0) AS total FROM companies").get().total;
  const totalCo2Saved = Number((totalPledgeUnits * 0.05).toFixed(2));
  return res.json({
    total_companies: totalCompanies,
    total_trees_pledged: treesPledged,
    total_co2_saved_estimate: totalCo2Saved
  });
});

app.post("/api/progress", (req, res) => {
  const { company_id, co2_reduced, action_taken, notes } = req.body || {};
  const cleanAction = String(action_taken || "").trim();
  const parsedCo2 = Number(co2_reduced);

  if (!Number.isInteger(company_id) || company_id <= 0 || !cleanAction || Number.isNaN(parsedCo2)) {
    return res.status(400).json({ error: "company_id, co2_reduced, and action_taken are required." });
  }

  const insertProgress = db.prepare(`
    INSERT INTO progress (company_id, entry_date, co2_reduced, action_taken, notes)
    VALUES (@company_id, @entry_date, @co2_reduced, @action_taken, @notes)
  `);

  const entry_date = new Date().toISOString();
  const result = insertProgress.run({
    company_id,
    entry_date,
    co2_reduced: Math.round(parsedCo2),
    action_taken: cleanAction,
    notes: notes || null
  });

  return res.status(201).json({ message: "Progress entry created.", id: result.lastInsertRowid });
});

app.get("/api/progress/:company_id", (req, res) => {
  const company_id = Number(req.params.company_id);
  if (!Number.isInteger(company_id) || company_id <= 0) {
    return res.status(400).json({ error: "Invalid company id." });
  }

  const rows = db.prepare("SELECT id, entry_date, co2_reduced, action_taken, notes FROM progress WHERE company_id = ? ORDER BY id DESC").all(company_id);
  res.json(rows);
});

app.delete("/api/progress/:id", (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: "Invalid progress id." });
  }

  const deletion = db.prepare("DELETE FROM progress WHERE id = ?").run(id);
  if (deletion.changes === 0) {
    return res.status(404).json({ error: "Progress entry not found." });
  }

  return res.json({ message: "Progress entry deleted successfully." });
});

app.get("/api/health", (_req, res) => {
  res.json({ ok: true });
});

app.listen(PORT, () => {
  console.log(`NetZeroCorp server running at http://localhost:${PORT}`);
});
