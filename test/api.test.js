const request = require('supertest');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const app = require('../app');
const User = require('../models/User');
const Video = require('../models/Video');

let tokenAdulto = '';
let tokenMenor = '';
let videoAdultoId = '';
let videoPublicoId = '';

beforeAll(async () => {
    // Esperamos a que la conexión iniciada por app.js esté lista
    if (mongoose.connection.readyState === 0) {
        await mongoose.connect(process.env.MONGO_URI);
    } else if (mongoose.connection.readyState === 2) {
        await new Promise((resolve) => mongoose.connection.once('open', resolve));
    }

    await User.deleteMany({ email: { $in: ['adulto@test.com', 'menor@test.com'] } });
    await Video.deleteMany({ title: { $in: ['Video +18 Test', 'Video Publico Test'] } });

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash('123456', salt);

    await User.create({
        userName: 'adultoTest',
        fullName: 'Usuario Adulto Test',
        email: 'adulto@test.com',
        password: passwordHash,
        birthDate: new Date('1995-05-15')
    });

    await User.create({
        userName: 'menorTest',
        fullName: 'Usuario Menor Test',
        email: 'menor@test.com',
        password: passwordHash,
        birthDate: new Date('2012-05-15')
    });
}, 20000);

afterAll(async () => {
    await User.deleteMany({ email: { $in: ['adulto@test.com', 'menor@test.com'] } });
    await Video.deleteMany({ title: { $in: ['Video +18 Test', 'Video Publico Test'] } });
    await mongoose.connection.close();
}, 20000);

describe('1. Autenticación y Validaciones de usuarios', () => {
    test('Debe fallar el login con credenciales incorrectas', async () => {
        const res = await request(app)
            .post('/api/users/login')
            .send({ email: 'adulto@test.com', password: 'wrongpassword' });

        expect(res.statusCode).toBe(401);
        expect(res.body.ok).toBe(false);
    });

    test('Debe hacer login correctamente y devolver tokens JWT para adulto y menor', async () => {
        const resAdulto = await request(app)
            .post('/api/users/login')
            .send({ email: 'adulto@test.com', password: '123456' });

        if (resAdulto.statusCode !== 200) {
            console.log('DEBUG LOGIN ADULTO:', resAdulto.statusCode, resAdulto.body);
        }

        expect(resAdulto.statusCode).toBe(200);
        expect(resAdulto.body.token).toBeDefined();
        tokenAdulto = resAdulto.body.token;

        const resMenor = await request(app)
            .post('/api/users/login')
            .send({ email: 'menor@test.com', password: '123456' });

        expect(resMenor.statusCode).toBe(200);
        tokenMenor = resMenor.body.token;
    });

    test('Debe rechazar crear un usuario sin token', async () => {
        const res = await request(app)
            .post('/api/users')
            .send({ userName: 'nuevo', fullName: 'Nuevo', email: 'nuevo@test.com', password: '123456', birthDate: '2000-01-01' });

        expect(res.statusCode).toBe(401);
    });

    test('Debe rechazar registro con datos inválidos gracias a express-validator', async () => {
        const res = await request(app)
            .post('/api/users')
            .set('Authorization', `Bearer ${tokenAdulto}`)
            .send({ userName: '', email: 'correo-malo', password: '12' });

        expect(res.statusCode).toBe(400);
    });
});

describe('2. Vídeos, Restricción +18 y Control IDOR', () => {
    test('Un usuario autenticado puede subir un vídeo +18 y uno público', async () => {
        const res18 = await request(app)
            .post('/api/videos')
            .set('Authorization', `Bearer ${tokenAdulto}`)
            .send({
                title: 'Video +18 Test',
                videoUrl: 'https://ejemplo.com',
                thumbnailUrl: 'https://ejemplo.com',
                isForMinors: false
            });

        expect(res18.statusCode).toBe(201);
        videoAdultoId = res18.body.video._id;

        const resPub = await request(app)
            .post('/api/videos')
            .set('Authorization', `Bearer ${tokenAdulto}`)
            .send({
                title: 'Video Publico Test',
                videoUrl: 'https://ejemplo.com',
                thumbnailUrl: 'https://ejemplo.com',
                isForMinors: true
            });

        expect(resPub.statusCode).toBe(201);
        videoPublicoId = resPub.body.video._id;
    });

    test('Un menor de edad no puede acceder al detalle de un vídeo +18', async () => {
        const res = await request(app)
            .get(`/api/videos/${videoAdultoId}`)
            .set('Authorization', `Bearer ${tokenMenor}`);

        expect(res.statusCode).toBe(403);
    });

    test('Un adulto sí puede acceder al detalle de un vídeo +18', async () => {
        const res = await request(app)
            .get(`/api/videos/${videoAdultoId}`)
            .set('Authorization', `Bearer ${tokenAdulto}`);

        expect(res.statusCode).toBe(200);
    });

    test('Otro usuario no puede editar un vídeo que no es suyo', async () => {
        const res = await request(app)
            .put(`/api/videos/${videoPublicoId}`)
            .set('Authorization', `Bearer ${tokenMenor}`)
            .send({ title: 'Título Hackeado' });

        expect(res.statusCode).toBe(403);
    });

    test('El autor sí puede hacer borrado lógico de su propio vídeo', async () => {
        const res = await request(app)
            .delete(`/api/videos/${videoPublicoId}`)
            .set('Authorization', `Bearer ${tokenAdulto}`);

        expect(res.statusCode).toBe(200);
    });
});
