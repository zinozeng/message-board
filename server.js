const express = require("express");
const app = express();
const { DatabaseSync } = require("node:sqlite");
const db = new DatabaseSync("messages.db"); // 不存在会自动创建

db.exec(`CREATE TABLE IF NOT EXISTS messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT,
  text TEXT
)`);

app.use(express.json());
app.use(express.static("public"));
app.get("/api/messages", (req, res) => {
  const rows = db.prepare("SELECT * FROM messages").all();
  res.json(rows);
});

app.post("/api/messages", (req, res) => {
  const info = db.prepare("INSERT INTO messages (name, text) VALUES (?, ?)")
    .run(req.body.name, req.body.text);
  const row = db.prepare("SELECT * FROM messages WHERE id = ?").get(info.lastInsertRowid);
  res.json({ ok: true, saved: row });
});
app.delete("/api/messages/:id", (req, res) => {
  const id = Number(req.params.id);
  db.prepare("DELETE FROM messages WHERE id = ?").run(id);
  res.json({ ok: true, deletedId: id });
});
app.listen(3000, () => {
  console.log("服务器已启动：http://localhost:3000");
});