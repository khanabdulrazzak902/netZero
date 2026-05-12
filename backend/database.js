const Database = require("better-sqlite3");
const path = require("path");

const db = new Database(path.join(__dirname, "database.db"));

function initDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS companies (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      industry TEXT NOT NULL,
      pledge TEXT NOT NULL,
      pledge_value INTEGER NOT NULL CHECK (pledge_value >= 0),
      date TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS facts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      fact_text TEXT NOT NULL,
      category TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS initiatives (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      description TEXT,
      icon TEXT
    );

    CREATE TABLE IF NOT EXISTS progress (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      company_id INTEGER NOT NULL,
      entry_date TEXT NOT NULL,
      co2_reduced INTEGER NOT NULL,
      action_taken TEXT NOT NULL,
      notes TEXT,
      FOREIGN KEY(company_id) REFERENCES companies(id) ON DELETE CASCADE
    );
  `);

  // Seed Facts
  const factCount = db.prepare("SELECT COUNT(*) AS count FROM facts").get().count;
  if (factCount === 0) {
    const seedFacts = [
      ["Switching to LED lighting reduces energy use by 75%", "Energy"],
      ["Transport accounts for 24% of global CO2 emissions", "Transport"],
      ["1 hectare of forest absorbs 2.5 tons of CO2 per year", "Forestry"],
      ["Solar panel costs have dropped 89% in the last decade", "Renewables"],
      ["Buildings account for 40% of global energy consumption", "Buildings"],
      ["Wind energy can power a home for a day with one hour of wind", "Renewables"],
      ["Electric vehicles produce 50% less CO2 than petrol cars", "Transport"],
      ["Recycling one ton of paper saves 17 trees", "Waste"],
      ["Companies with net zero targets grow 2x faster", "Business"],
      ["Food waste accounts for 8% of global emissions", "Waste"]
    ];

    const insertFact = db.prepare("INSERT INTO facts (fact_text, category) VALUES (?, ?)");
    const insertManyFacts = db.transaction((facts) => {
      for (const [fact, category] of facts) {
        insertFact.run(fact, category);
      }
    });
    insertManyFacts(seedFacts);
  }

  // Seed Initiatives
  const initCount = db.prepare("SELECT COUNT(*) AS count FROM initiatives").get().count;
  if (initCount === 0) {
    const seedInitiatives = [
      ["Energy Efficiency", "Energy", "Optimize energy usage across operations.", "⚡"],
      ["Clean Transport", "Transport", "Adopt electric vehicles and sustainable logistics.", "🚗"],
      ["Waste Reduction", "Waste", "Implement zero-waste policies and recycling.", "♻️"],
      ["Green Supply Chain", "Supply Chain", "Partner with sustainable suppliers.", "🔗"],
      ["Carbon Offsetting", "Offsetting", "Invest in reforestation and carbon capture.", "🌳"],
      ["Renewable Energy", "Renewables", "Switch to solar, wind, or other renewables.", "☀️"]
    ];

    const insertInit = db.prepare("INSERT INTO initiatives (title, category, description, icon) VALUES (?, ?, ?, ?)");
    const insertManyInit = db.transaction((initiatives) => {
      for (const [title, category, desc, icon] of initiatives) {
        insertInit.run(title, category, desc, icon);
      }
    });
    insertManyInit(seedInitiatives);
  }
}

initDatabase();

module.exports = db;
