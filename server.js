const express = require('express');
const connectDB = require('./db'); // Correção Bug 2

const app = express(); // Correção Bug 1
const PORT = 3000;

// Middlewares
app.use(express.json()); // Correção Bug 3
app.use(express.static('public')); // Correção Bug 4

// Correção Bug 5: Rota errada removida para liberar o index.html

// --- Rotas da API (Para o Painel Admin) ---

// LISTAR (Read)
app.get('/usuarios', async (req, res) => {
    try {
        const connection = await connectDB();
        const [rows] = await connection.query('SELECT * FROM usuarios');
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: 'Erro ao buscar' });
    }
});

// SALVAR (Create)
app.post('/usuarios', async (req, res) => {
    try {
        const { nome, email } = req.body;
        if (!nome || !email) return res.status(400).json({ error: 'Faltam dados' });

        const connection = await connectDB();
        // Cria tabela automaticamente se não existir
        await connection.query(`
            CREATE TABLE IF NOT EXISTS usuarios (
                id INT AUTO_INCREMENT PRIMARY KEY,
                nome VARCHAR(255),
                email VARCHAR(255)
            )
        `);
        
        const [result] = await connection.query('INSERT INTO usuarios (nome, email) VALUES (?, ?)', [nome, email]);
        res.status(201).json({ id: result.insertId, nome, email });
    } catch (error) {
        res.status(500).json({ error: 'Erro ao salvar' });
    }
});

// DELETAR (Delete)
app.delete('/usuarios/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const connection = await connectDB();
        await connection.query('DELETE FROM usuarios WHERE id = ?', [id]);
        res.json({ message: 'Deletado com sucesso' });
    } catch (error) {
        res.status(500).json({ error: 'Erro ao deletar' });
    }
});

const startServer = async () => {
  try {
    await connectDB(); // Correção Bug 6: Banco conecta ANTES
    
    app.listen(PORT, () => {
      console.log(`🚀 Servidor ON: http://localhost:${PORT}`);
      console.log(`📂 Admin: http://localhost:${PORT}/admin.html`);
    });
  } catch (error) {
    console.error('Falha ao iniciar:', error);
  }
};

startServer(); // Correção Bug 7