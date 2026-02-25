const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const Usuario = require('./models/Usuario');
const Producto = require('./models/Producto');

const app = express();
app.use(cors());
app.use(express.json());

// Conexión a MongoDB
mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/miapp')
    .then(() => console.log('Conectado a MongoDB'))
    .catch(err => console.error('Error al conectar a MongoDB', err));

// Middleware de Autenticación y Autorización
const verificarToken = (req, res, next) => {
    const token = req.headers['authorization']?.split(' ')[1];
    if (!token) return res.status(403).json({ mensaje: "Token requerido" });

    jwt.verify(token, process.env.JWT_SECRET || 'secreto_super_seguro', (err, user) => {
        if (err) return res.status(401).json({ mensaje: "Token inválido" });
        req.user = user;
        next();
    });
};

const soloAdmin = (req, res, next) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ mensaje: "Acceso denegado. Se requiere rol de Admin." });
    }
    next();
};

// --- RUTAS DE AUTENTICACIÓN ---
app.post('/auth/register', async (req, res, next) => {
    try {
        const { username, password, role } = req.body;
        const hashedPassword = await bcrypt.hash(password, 10);
        const nuevoUsuario = new Usuario({ username, password: hashedPassword, role });
        await nuevoUsuario.save();
        res.status(201).json({ mensaje: "Usuario creado con éxito" });
    } catch (error) {
        next(error);
    }
});

app.post('/auth/login', async (req, res, next) => {
    try {
        const { username, password } = req.body;
        const user = await Usuario.findOne({ username });

        if (!user || !(await bcrypt.compare(password, user.password))) {
            return res.status(401).json({ mensaje: "Credenciales incorrectas" });
        }

        // Se incluye el rol en el token
        const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET || 'secreto_super_seguro', { expiresIn: '1h' });
        res.json({ token, role: user.role });
    } catch (error) {
        next(error);
    }
});

// --- RUTAS DE PRODUCTOS (Con Paginación) ---
app.get('/productos', verificarToken, async (req, res, next) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        const productos = await Producto.find().skip(skip).limit(limit);
        const total = await Producto.countDocuments();

        res.json({
            totalItems: total,
            currentPage: page,
            totalPages: Math.ceil(total / limit),
            data: productos
        });
    } catch (error) {
        next(error);
    }
});

// Ruta protegida solo para administradores
app.post('/productos', verificarToken, soloAdmin, async (req, res, next) => {
    try {
        const { nombre, precio } = req.body;
        const nuevoProducto = new Producto({ nombre, precio });
        await nuevoProducto.save();
        res.status(201).json({ mensaje: "Producto agregado", producto: nuevoProducto });
    } catch (error) {
        next(error);
    }
});

// --- RUTA API EXTERNA ---
app.get('/api/divisas', verificarToken, async (req, res, next) => {
    try {
        const response = await fetch('https://api.exchangerate-api.com/v4/latest/USD');
        if (!response.ok) throw new Error("Error en la API de divisas");
        const data = await response.json();
        res.json({ tasaMXN: data.rates.MXN });
    } catch (error) {
        next(error);
    }
});

// Manejo de errores global
app.use((err, req, res, next) => {
    res.status(500).json({ error: "Error interno", mensaje: err.message });
});

const PORT = process.env.PORT || 3000;
// Exportamos app para las pruebas de Jest y solo escuchamos si no estamos en modo test
if (process.env.NODE_ENV !== 'test') {
    app.listen(PORT, () => console.log(`Servidor en puerto ${PORT}`));
}

module.exports = app;