const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');

const app = express();
const pool = new Pool({
    user: 'postgres',
    host: 'localhost',
    database: 'trunfo',
    password: 'senai',
    port: 5433,
});

app.use(cors());
app.use(express.json());

// ── GET /dinos — Buscar todos os dinos ──────────────────────────────────────
app.get('/dinos', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM dino');
        res.json(result.rows);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: 'Erro ao buscar dinos' });
    }
});

// ── GET /dinos/:id — Buscar dino por ID ────────────────────────────────────
app.get('/dinos/:id', async (req, res) => {
    const { id } = req.params;
    try {
        const result = await pool.query('SELECT * FROM dino WHERE id = $1', [id]);
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Dino não encontrado' });
        }
        res.json(result.rows[0]);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: 'Erro interno ao buscar dino' });
    }
});
// ── GET /dinos/random/:n — Buscar N dinos aleatórios ───────────────────────
app.get('/dinos/random/:n', async (req, res) => {
    const n = parseInt(req.params.n);

    if (isNaN(n) || n <= 0) {
        return res.status(400).json({ error: 'O parâmetro N deve ser um número inteiro positivo' });
    }

    try {
        const result = await pool.query(
            'SELECT * FROM dino ORDER BY RANDOM() LIMIT $1',
            [n]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Nenhum dino encontrado no banco' });
        }

        res.json(result.rows);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: 'Erro ao buscar dinos aleatórios' });
    }
});
// ── GET /dinos/top/fama/:n — Buscar N dinos com maior fama ─────────────────
app.get('/dinos/top/fama/:n', async (req, res) => {
    const n = parseInt(req.params.n);
 
    if (isNaN(n) || n <= 0) {
        return res.status(400).json({ error: 'O parâmetro N deve ser um número inteiro positivo' });
    }
 
    try {
        const result = await pool.query(
            'SELECT * FROM dino ORDER BY fama DESC LIMIT $1',
            [n]
        );
 
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Nenhum dino encontrado no banco' });
        }
 
        res.json(result.rows);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: 'Erro ao buscar dinos por fama' });
    }
});
// ── POST /dino — Criar novo dino ────────────────────────────────────────────
app.post('/dino', async (req, res) => {
    const {
        nome, altura, comprimento, peso,
        velocidade, agilidade, longevidade,
        numero_magico, imagem, fama, tipo
    } = req.body;

    try {
        const result = await pool.query(
            `INSERT INTO dino
                (nome, altura, comprimento, peso, velocidade, agilidade, longevidade, numero_magico, imagem, fama, tipo)
             VALUES
                ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
             RETURNING *`,
            [nome, altura, comprimento, peso, velocidade, agilidade, longevidade, numero_magico, imagem, fama, tipo]
        );
        res.status(201).json(result.rows[0]);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: 'Erro ao criar dino' });
    }
});

// ── PUT /dino/:id — Atualizar dino ──────────────────────────────────────────
app.put('/dino/:id', async (req, res) => {
    const { id } = req.params;
    const {
        nome, altura, comprimento, peso,
        velocidade, agilidade, longevidade,
        numero_magico, imagem, fama, tipo
    } = req.body;

    try {
        const result = await pool.query(
            `UPDATE dino SET
                nome          = $1,
                altura        = $2,
                comprimento   = $3,
                peso          = $4,
                velocidade    = $5,
                agilidade     = $6,
                longevidade   = $7,
                numero_magico = $8,
                imagem        = $9,
                fama          = $10,
                tipo          = $11
             WHERE id = $12
             RETURNING *`,
            [nome, altura, comprimento, peso, velocidade, agilidade, longevidade, numero_magico, imagem, fama, tipo, id]
        );
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Dino não encontrado' });
        }
        res.json(result.rows[0]);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: 'Erro ao atualizar dino' });
    }
});

// ── DELETE /dino/:id — Deletar dino ─────────────────────────────────────────
app.delete('/dino/:id', async (req, res) => {
    const { id } = req.params;
    try {
        const result = await pool.query('DELETE FROM dino WHERE id = $1 RETURNING *', [id]);
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Dino não encontrado' });
        }
        res.json({ message: 'Dino deletado com sucesso' });
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ error: 'Erro ao deletar dino' });
    }
});

app.listen(3000, () => {
    console.log('Servidor rodando na porta 3000');
});