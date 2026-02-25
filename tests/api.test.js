const request = require('supertest');
const app = require('../server');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');

const SECRET = process.env.JWT_SECRET || 'mi_super_secreto_para_tokens_123';

describe('Pruebas de Seguridad de la API de Productos', () => {
    
    afterAll(async () => {
        await mongoose.connection.close();
    });

    test('1. GET /productos debe rechazar el acceso (403) si no se envía un token', async () => {
        const response = await request(app).get('/productos');
        
        expect(response.statusCode).toBe(403);
        expect(response.body.mensaje).toBe("Token requerido");
    });

    test('2. POST /productos debe rechazar el acceso (403) si el usuario es "user" (no admin)', async () => {
        const tokenInvitado = jwt.sign({ id: '12345', role: 'user' }, SECRET);

        const response = await request(app)
            .post('/productos')
            .set('Authorization', `Bearer ${tokenInvitado}`)
            .send({ nombre: 'Producto Hackeado', precio: 0 });

        expect(response.statusCode).toBe(403);
        expect(response.body.mensaje).toBe("Acceso denegado. Se requiere rol de Admin.");
    });
});