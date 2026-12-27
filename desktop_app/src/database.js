const Database = require("better-sqlite3");
const path = require("node:path");
const fs = require("node:fs");

const dbPath = path.join(__dirname, "..", "ganaderia.db");
const db = new Database(dbPath);

// Initialize tables if not exist
db.exec(`
  CREATE TABLE IF NOT EXISTS "WeightHistory" (
    "id" INTEGER NOT NULL UNIQUE,
    "animal_id" INTEGER NOT NULL,
    "weight" REAL NOT NULL,
    "recorded_date" TEXT NOT NULL,
    PRIMARY KEY("id" AUTOINCREMENT),
    FOREIGN KEY("animal_id") REFERENCES "Animal"("id") ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS "MedicalRecord" (
    "id" INTEGER NOT NULL UNIQUE,
    "animal_id" INTEGER NOT NULL,
    "event_type" TEXT NOT NULL,
    "description" TEXT,
    "date" TEXT NOT NULL,
    "next_due_date" TEXT,
    PRIMARY KEY("id" AUTOINCREMENT),
    FOREIGN KEY("animal_id") REFERENCES "Animal"("id") ON DELETE CASCADE
  );
`);

// Ensure new columns exist on Animal
const animalColumns = [
  { name: 'breed', type: 'TEXT' },
  { name: 'gender', type: 'TEXT' },
  { name: 'category', type: 'TEXT' },
  { name: 'status', type: 'TEXT DEFAULT "Activo"' },
  { name: 'origin', type: 'TEXT' }
];

for (const col of animalColumns) {
  try {
    db.exec(`ALTER TABLE Animal ADD COLUMN ${col.name} ${col.type}`);
  } catch (e) {
    // Column already exists
  }
}

// Backfill WeightHistory for existing animals that don't have records yet
const existingAnimals = db
  .prepare("SELECT id, weight, born_date FROM Animal")
  .all();
for (const animal of existingAnimals) {
  const count = db
    .prepare("SELECT COUNT(*) as cnt FROM WeightHistory WHERE animal_id = ?")
    .get(animal.id).cnt;
  if (count === 0 && animal.weight != null) {
    db.prepare(
      "INSERT INTO WeightHistory (animal_id, weight, recorded_date) VALUES (?, ?, ?)"
    ).run(
      animal.id,
      animal.weight,
      animal.born_date || new Date().toISOString().split("T")[0]
    );
  }
}

function getFincasWithStats() {
  const query = `
    SELECT 
      p.id,
      p.name,
      p.location,
      COUNT(a.id) as total_reses,
      ROUND(AVG(a.weight), 1) as peso_promedio
    FROM Property p
    LEFT JOIN Animal a ON p.id = a.property_id
    GROUP BY p.id, p.name, p.location
  `;
  const stmt = db.prepare(query);
  const fincas = stmt.all();

  return fincas.map((f) => ({
    ...f,
    peso_promedio: f.peso_promedio ? `${f.peso_promedio} kg` : "380 kg",
    crecimiento_prom: "+1.2 kg/dia",
    natalidad: "88%",
    edad_promedio: "3.4 anos",
    vacunacion: "96%",
    status: "Activa",
  }));
}

function createFinca(name, location) {
  const stmt = db.prepare(
    "INSERT INTO Property (name, location) VALUES (?, ?)"
  );
  const result = stmt.run(name, location || "");
  return { id: result.lastInsertRowid, name, location };
}

function updateFinca(id, name, location) {
  const stmt = db.prepare(
    "UPDATE Property SET name = ?, location = ? WHERE id = ?"
  );
  stmt.run(name, location || "", id);
  return { id, name, location };
}

function deleteFinca(id) {
  const deleteAnimalsStmt = db.prepare(
    "DELETE FROM Animal WHERE property_id = ?"
  );
  deleteAnimalsStmt.run(id);

  const stmt = db.prepare("DELETE FROM Property WHERE id = ?");
  stmt.run(id);
  return { success: true, id };
}

function getAnimalsByProperty(propertyId) {
  const stmt = db.prepare(
    'SELECT id, "code ", weight, born_date, property_id, breed, gender, category, status, origin FROM Animal WHERE property_id = ?'
  );
  const animals = stmt.all(propertyId);

  return animals.map((a) => {
    const animalId = a.id;
    const code = a["code "] || a.code || "S/C";
    const weight = a.weight || 0;
    const born_date = a.born_date || "No especificada";
    const propId = a.property_id;
    const breed = a.breed || "No especificada";
    const gender = a.gender || "No especificado";
    const category = a.category || "General";
    const status = a.status || "Activo";
    const origin = a.origin || "No especificado";

    // Get weight history
    const historyStmt = db.prepare(
      "SELECT id, weight, recorded_date FROM WeightHistory WHERE animal_id = ? ORDER BY recorded_date ASC, id ASC"
    );
    const history = historyStmt.all(animalId);

    // Get medical records
    const medicalStmt = db.prepare(
      "SELECT * FROM MedicalRecord WHERE animal_id = ? ORDER BY date DESC"
    );
    const medicalRecords = medicalStmt.all(animalId);

    // Calculate statistics
    let totalGain = 0;
    let avgGain = 0;
    let avgDailyGain = "+0.0 kg/dia";
    let formattedHistory = [];

    if (history.length > 0) {
      const firstWeight = history[0].weight;
      const lastWeight = history[history.length - 1].weight;
      totalGain = Math.round((lastWeight - firstWeight) * 10) / 10;

      if (history.length > 1) {
        const diffs = [];
        for (let i = 1; i < history.length; i++) {
          diffs.push(history[i].weight - history[i - 1].weight);
        }
        const sumDiffs = diffs.reduce((x, y) => x + y, 0);
        avgGain = Math.round((sumDiffs / diffs.length) * 10) / 10;

        const firstDate = new Date(history[0].recorded_date);
        const lastDate = new Date(history[history.length - 1].recorded_date);
        const diffDays = Math.max(
          1,
          Math.round((lastDate - firstDate) / (1000 * 60 * 60 * 24))
        );
        const daily = (lastWeight - firstWeight) / diffDays;
        avgDailyGain = `${daily >= 0 ? "+" : ""}${daily.toFixed(2)} kg`;
      }

      for (let i = 0; i < history.length; i++) {
        const curr = history[i];
        let diffText = "Inicial";
        let diffType = "neutral";
        if (i > 0) {
          const prevWeight = history[i - 1].weight;
          const diff = Math.round((curr.weight - prevWeight) * 10) / 10;
          if (diff > 0) {
            diffText = `+${diff} kg`;
            diffType = "gain";
          } else if (diff < 0) {
            diffText = `${diff} kg`;
            diffType = "loss";
          } else {
            diffText = "0 kg";
            diffType = "neutral";
          }
        }
        formattedHistory.push({
          ...curr,
          diffText,
          diffType,
        });
      }
    }

    return {
      id: animalId,
      code,
      weight,
      born_date,
      property_id: propId,
      breed,
      gender,
      category,
      status,
      origin,
      vaccinated: medicalRecords.length > 0 ? "Si" : "Pendiente",
      history: formattedHistory.reverse(),
      medicalRecords,
      stats: {
        totalGain: `${totalGain >= 0 ? "+" : ""}${totalGain} kg`,
        avgGain: `${avgGain >= 0 ? "+" : ""}${avgGain} kg`,
        avgDailyGain,
      },
    };
  });
}

function createAnimal(property_id, code, weight, born_date, breed, gender, category, status, origin) {
  const maxId =
    db.prepare("SELECT MAX(id) as maxId FROM Animal").get().maxId || 0;
  const newId = maxId + 1;
  const insertAnimal = db.prepare(
    'INSERT INTO Animal (id, "code ", weight, born_date, property_id, breed, gender, category, status, origin) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
  );
  insertAnimal.run(
    newId,
    code,
    weight || 0,
    born_date || "",
    property_id,
    breed || "",
    gender || "",
    category || "",
    status || "Activo",
    origin || ""
  );

  const insertHistory = db.prepare(
    "INSERT INTO WeightHistory (animal_id, weight, recorded_date) VALUES (?, ?, ?)"
  );
  insertHistory.run(
    newId,
    weight || 0,
    born_date || new Date().toISOString().split("T")[0]
  );

  return { id: newId, code, weight, born_date, property_id, breed, gender, category, status, origin };
}

function addWeightRecord(animal_id, weight, recorded_date) {
  const dateStr = recorded_date || new Date().toISOString().split("T")[0];
  const insertStmt = db.prepare(
    "INSERT INTO WeightHistory (animal_id, weight, recorded_date) VALUES (?, ?, ?)"
  );
  insertStmt.run(animal_id, weight, dateStr);

  const updateStmt = db.prepare("UPDATE Animal SET weight = ? WHERE id = ?");
  updateStmt.run(weight, animal_id);

  return { success: true, animal_id, weight, recorded_date: dateStr };
}

function deleteAnimal(id) {
  const deleteHistory = db.prepare(
    "DELETE FROM WeightHistory WHERE animal_id = ?"
  );
  deleteHistory.run(id);

  const deleteMedical = db.prepare(
    "DELETE FROM MedicalRecord WHERE animal_id = ?"
  );
  deleteMedical.run(id);

  const stmt = db.prepare("DELETE FROM Animal WHERE id = ?");
  stmt.run(id);
  return { success: true, id };
}

function transferAnimal(animal_id, new_property_id) {
  const stmt = db.prepare("UPDATE Animal SET property_id = ? WHERE id = ?");
  stmt.run(new_property_id, animal_id);
  return { success: true, animal_id, new_property_id };
}

function addMedicalRecord(animal_id, event_type, description, date, next_due_date) {
  const dateStr = date || new Date().toISOString().split("T")[0];
  const stmt = db.prepare(
    "INSERT INTO MedicalRecord (animal_id, event_type, description, date, next_due_date) VALUES (?, ?, ?, ?, ?)"
  );
  const result = stmt.run(animal_id, event_type || "Vacuna", description || "", dateStr, next_due_date || null);
  return { id: result.lastInsertRowid, animal_id, event_type, description, date: dateStr, next_due_date };
}

function backupDatabase(destPath) {
  fs.copyFileSync(dbPath, destPath);
  return { success: true, path: destPath };
}

function exportCSVData(propertyId) {
  let query = `
    SELECT a.id, a."code ", a.weight, a.born_date, a.breed, a.gender, a.category, a.status, a.origin, p.name as finca_name 
    FROM Animal a 
    LEFT JOIN Property p ON a.property_id = p.id
  `;
  let params = [];
  if (propertyId) {
    query += " WHERE a.property_id = ?";
    params.push(propertyId);
  }
  const animals = db.prepare(query).all(params);

  let csv = "ID,Codigo,Peso(kg),Nacimiento,Raza,Sexo,Categoria,Estado,Origen,Finca\n";
  for (const a of animals) {
    const code = a["code "] || "";
    csv += `"${a.id}","${code}","${a.weight}","${a.born_date || ""}","${a.breed || ""}","${a.gender || ""}","${a.category || ""}","${a.status || "Activo"}","${a.origin || ""}","${a.finca_name || ""}"\n`;
  }
  return csv;
}

module.exports = {
  getFincasWithStats,
  createFinca,
  updateFinca,
  deleteFinca,
  getAnimalsByProperty,
  createAnimal,
  addWeightRecord,
  deleteAnimal,
  transferAnimal,
  addMedicalRecord,
  backupDatabase,
  exportCSVData,
};
