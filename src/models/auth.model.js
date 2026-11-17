// schema and model
import pool from "../db/db.js";

export async function createUser(name, password, email) {
  console.log(name, password, email);
  const query = `INSERT INTO users(name, password_hash,email) VALUES($1,$2,$3) RETURNING id,name,email,created_at`;
  const result = await pool.query(query, [name, password, email]);
  return result.rows[0];
}

export async function findByEmail(email) {
  const query = `SELECT * FROM users WHERE email=$1`;
  const result = await pool.query(query, [email]);
  return result.rows[0] || null;
}

export async function getUserDetails(id) {
  const query = `SELECT id,name,email,created_at FROM users WHERE id=$1`;
  const result = await pool.query(query, [id]);
  return result.rows[0] || null;
}
