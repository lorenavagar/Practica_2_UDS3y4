const express = require('express');
require('dotenv').config();
const conectBD = require('./config/db');
const { loggerMiddleware } = require('./utils/logger');
const setupSwagger = require('./utils/swagger');

const app = express();
conectBD();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(loggerMiddleware);
setupSwagger(app);

//app.get('/test-error', (req, res) => res.status(500).json({ ok: false, mensaje: "Error simulado" }));


app.get('/', (req, res) => {
    res.json({ mensaje: "API inicializada y funcionando!"});
});
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/videos', require('./routes/videoRoutes'));
app.use('/api/subscriptions', require('./routes/subscriptionRoutes'));
app.use('/api/comments', require('./routes/commentRoutes'));
app.use('/api/views', require('./routes/viewRoutes'));
app.use('/api/likes', require('./routes/likeRoutes'));

if (process.env.NODE_ENV !== 'test') {
    app.listen(PORT, () => {
        console.log(`Servidor encendido con el puerto ${PORT}`);
    });
}

module.exports = app;
