const express = require('express');
const cors = require('cors');
const productRouter = require('./routes/products');
const authRouter = require('./routes/auth');
const categoriesRouter = require('./routes/categories');
const { verifyToken } = require('./middlewares/auth.middleware');

const app = express();

app.use(cors());
app.use(express.json());

// Rutas públicas (no requieren token)
app.use('/api/auth', authRouter);

// Rutas protegidas
app.use('/api/products', productRouter);
app.use('/api/categories', categoriesRouter);

app.get('/', verifyToken, (req, res) => {
    res.json({ message: `API E-commerce funcionando. Bienvenido, ${req.user.email}` });
});

app.use((req, res) => {
    res.status(404).json({ error: 'Ruta no encontrada' })
});

module.exports = app;