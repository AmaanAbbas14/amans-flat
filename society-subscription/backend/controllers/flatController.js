const pool = require("../config/db");
const flatQueries = require("../queries/flatQueries");

async function listFlats(req, res) {
  const result = await pool.query(flatQueries.selectFlats);
  res.json(result.rows);
}

async function createFlat(req, res) {
  const { flat_number, owner_name, email, phone, flat_type, user_id } = req.body;
  if (!flat_number) return res.status(400).json({ error: "Missing fields" });
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const result = await client.query(flatQueries.insertFlat, [flat_number, owner_name || null, email || null, phone || null, flat_type || null]);
    const flat = result.rows[0];

    if (user_id) {
      const userRes = await client.query("SELECT id, role, flat_id, name, email, phone FROM users WHERE id = $1", [user_id]);
      const user = userRes.rows[0];
      if (!user || user.role !== "resident") {
        await client.query("ROLLBACK");
        return res.status(400).json({ error: "Invalid resident user" });
      }
      if (user.flat_id) {
        await client.query("ROLLBACK");
        return res.status(409).json({ error: "Resident already has a flat" });
      }
      await client.query("UPDATE users SET flat_id = $1 WHERE id = $2", [flat.id, user_id]);
      await client.query(
        "UPDATE flats SET owner_name = COALESCE(owner_name, $1), email = COALESCE(email, $2), phone = COALESCE(phone, $3) WHERE id = $4",
        [user.name, user.email, user.phone, flat.id]
      );
    }

    await client.query("COMMIT");
    res.status(201).json(flat);
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}

async function getFlat(req, res) {
  const result = await pool.query(flatQueries.selectFlatById, [req.params.id]);
  if (!result.rows[0]) return res.status(404).json({ error: "Not found" });
  res.json(result.rows[0]);
}

async function updateFlat(req, res) {
  const { flat_number, owner_name, email, phone, flat_type, user_id } = req.body;
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const existing = await client.query("SELECT * FROM flats WHERE id = $1", [req.params.id]);
    if (!existing.rows[0]) {
      await client.query("ROLLBACK");
      return res.status(404).json({ error: "Not found" });
    }

    const current = existing.rows[0];
    const result = await client.query(flatQueries.updateFlat, [
      flat_number || current.flat_number,
      owner_name || current.owner_name,
      email || current.email,
      phone || current.phone,
      flat_type || current.flat_type,
      req.params.id
    ]);
    const flat = result.rows[0];

    if (user_id !== undefined) {
      const current = await client.query("SELECT id FROM users WHERE flat_id = $1 AND role='resident'", [flat.id]);
      if (current.rows[0] && String(current.rows[0].id) !== String(user_id)) {
        await client.query("UPDATE users SET flat_id = NULL WHERE id = $1", [current.rows[0].id]);
      }

      if (user_id) {
        const userRes = await client.query("SELECT id, role, flat_id, name, email, phone FROM users WHERE id = $1", [user_id]);
        const user = userRes.rows[0];
        if (!user || user.role !== "resident") {
          await client.query("ROLLBACK");
          return res.status(400).json({ error: "Invalid resident user" });
        }
        if (user.flat_id && String(user.flat_id) !== String(flat.id)) {
          await client.query("ROLLBACK");
          return res.status(409).json({ error: "Resident already has a flat" });
        }
        await client.query("UPDATE users SET flat_id = $1 WHERE id = $2", [flat.id, user_id]);
        await client.query(
          "UPDATE flats SET owner_name = COALESCE(owner_name, $1), email = COALESCE(email, $2), phone = COALESCE(phone, $3) WHERE id = $4",
          [user.name, user.email, user.phone, flat.id]
        );
      }
    }

    await client.query("COMMIT");
    res.json(flat);
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}

async function deleteFlat(req, res) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const result = await client.query(flatQueries.softDeleteFlat, [req.params.id]);
    await client.query("UPDATE users SET flat_id = NULL WHERE flat_id = $1", [req.params.id]);
    await client.query("COMMIT");
    res.json(result.rows[0]);
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}

module.exports = { listFlats, createFlat, getFlat, updateFlat, deleteFlat };
