const express = require('express');
const { Pool } = require('pg');
const cors = require('cors');

const app = express();
app.use(express.json());
app.use(cors());

// Conexión a la base de datos PostgreSQL en Docker
const pool = new Pool({
  user: 'admin',
  host: 'localhost',
  database: 'pacman_game',
  password: 'adminpassword',
  port: 5432,
});


// 2. Guardar Puntuación de Partida
// Recibe { usuario, puntaje, modalidad }. Crea el usuario si no existe y usa su id.
app.post('/api/partidas', async (req, res) => {
  const { usuario, puntaje, modalidad } = req.body;
  try {
    // 1. Obtener o crear el ID del usuario por su nombre
    const userRes = await pool.query(
      'INSERT INTO usuarios (usuario) VALUES ($1) ON CONFLICT (usuario) DO UPDATE SET usuario=EXCLUDED.usuario RETURNING id',
      [usuario || 'Jugador']
    );
    const usuario_id = userRes.rows[0].id;

    // 2. Guardar la partida vinculada a ese usuario_id
    const result = await pool.query(
      'INSERT INTO partidas (usuario_id, puntaje, modalidad) VALUES ($1, $2, $3) RETURNING *',
      [usuario_id, puntaje, modalidad || 'medium']
    );
    res.json(result.rows[0]);
  } catch (err) {
    console.error('Error al guardar partida:', err);
    res.status(500).json({ error: err.message });
  }
});

// 3. Obtener Top 5 Mejores Puntajes (Ranking)
app.get('/api/ranking', async (req, res) => {
  try {
    const ranking = await pool.query(`
      SELECT u.usuario, p.puntaje, p.modalidad, p.fecha_partida 
      FROM partidas p
      JOIN usuarios u ON p.usuario_id = u.id
      ORDER BY p.puntaje DESC
      LIMIT 5
    `);
    res.json(ranking.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(3000, () => console.log('Servidor corriendo en http://localhost:3000'));