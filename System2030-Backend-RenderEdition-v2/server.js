// System 2030 AI – BlackGold Edition
// Render Edition vFinal.6 (Node 20.x ready)
// Backend Node.js + Express + PostgreSQL
// Autor: Robert Banytka i zespół

import express from "express";
import cors from "cors";
import pkg from "pg";
import fs from "fs";
import path from "path";
import PDFDocument from "pdfkit";

const { Pool } = pkg;
const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ==================== KONFIGURACJA ====================

const PORT = process.env.PORT || 3000;
const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
  console.error("❌ Brak zmiennej DATABASE_URL — ustaw ją w Render → Environment.");
  process.exit(1);
}

const pool = new Pool({
  connectionString: DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

// ==================== FUNKCJE POMOCNICZE ====================

async function initDb() {
  console.log("🔧 Inicjalizacja bazy danych...");

  await pool.query(`
    CREATE TABLE IF NOT EXISTS operatorzy (
      id SERIAL PRIMARY KEY,
      kod TEXT UNIQUE,
      nazwa TEXT,
      strona TEXT,
      rola TEXT
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS budowy (
      id SERIAL PRIMARY KEY,
      nazwa TEXT,
      lokalizacja TEXT,
      status TEXT
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS raporty (
      id SERIAL PRIMARY KEY,
      kod_operatora TEXT,
      operator_name TEXT,
      data TEXT,
      godziny NUMERIC,
      notatki TEXT,
      status TEXT
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS finanse (
      id SERIAL PRIMARY KEY,
      wykonawca TEXT,
      strona TEXT,
      kwota NUMERIC,
      koszt NUMERIC,
      zysk NUMERIC
    );
  `);

  console.log("✅ Baza danych gotowa.");
}

// ==================== API ====================

app.get("/api/test", async (req, res) => {
  res.json({ status: "✅ Backend działa poprawnie na Render (Node 20.x)", czas: new Date() });
});

app.get("/api/operatorzy", async (req, res) => {
  const result = await pool.query("SELECT * FROM operatorzy ORDER BY id ASC");
  res.json(result.rows);
});

app.post("/api/operatorzy", async (req, res) => {
  const { kod, nazwa, strona, rola } = req.body;
  await pool.query(
    "INSERT INTO operatorzy(kod, nazwa, strona, rola) VALUES ($1,$2,$3,$4)",
    [kod, nazwa, strona, rola]
  );
  res.json({ success: true });
});

app.get("/api/budowy", async (req, res) => {
  const result = await pool.query("SELECT * FROM budowy ORDER BY id ASC");
  res.json(result.rows);
});

app.post("/api/budowy", async (req, res) => {
  const { nazwa, lokalizacja, status } = req.body;
  await pool.query(
    "INSERT INTO budowy(nazwa, lokalizacja, status) VALUES ($1,$2,$3)",
    [nazwa, lokalizacja, status]
  );
  res.json({ success: true });
});

app.get("/api/finanse", async (req, res) => {
  const result = await pool.query("SELECT * FROM finanse ORDER BY id ASC");
  res.json(result.rows);
});

app.post("/api/finanse", async (req, res) => {
  const { wykonawca, strona, kwota, koszt, zysk } = req.body;
  await pool.query(
    "INSERT INTO finanse(wykonawca, strona, kwota, koszt, zysk) VALUES ($1,$2,$3,$4,$5)",
    [wykonawca, strona, kwota, koszt, zysk]
  );
  res.json({ success: true });
});

app.get("/api/raporty", async (req, res) => {
  const result = await pool.query("SELECT * FROM raporty ORDER BY id ASC");
  res.json(result.rows);
});

app.post("/api/raporty", async (req, res) => {
  const { kod_operatora, operator_name, data, godziny, notatki, status } = req.body;
  await pool.query(
    "INSERT INTO raporty(kod_operatora, operator_name, data, godziny, notatki, status) VALUES ($1,$2,$3,$4,$5,$6)",
    [kod_operatora, operator_name, data, godziny, notatki, status]
  );
  res.json({ success: true });
});

initDb()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`🚀 Server działa na porcie ${PORT} (Node 20.x)`);
    });
  })
  .catch((err) => {
    console.error("❌ Błąd inicjalizacji bazy:", err);
  });
