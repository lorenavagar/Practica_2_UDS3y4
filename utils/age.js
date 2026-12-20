const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Calcula la edad a partir de la fecha de nacimiento.
const calcularEdad = (birthDate) => {
    const nacimiento = new Date(birthDate);
    const hoy = new Date();
    // Obtenemos mediante la resta los años del usuario
    let edad = hoy.getFullYear() - nacimiento.getFullYear();
    const diferenciaMes = hoy.getMonth() - nacimiento.getMonth();

    // Si todavía no ha sido su cumpleaños, le restamos un año
    if (diferenciaMes < 0 ||
        (diferenciaMes === 0 && hoy.getDate() < nacimiento.getDate())) {
        edad--;
    }

    return edad;
};

// Filtramos según la edad que nos salga en la operación
const puedeAccederAVideo = async (video, userId) => {
    // Si el vídeo es apto para menores, lo pueden ver todos los usuarios
    if (video.isForMinors) return true;
    // Si el vídeo es +18 y no hay usuario autenticado, denegamos la petición
    if (!userId) return false;

    const usuario = await User.findById(userId);
    if (!usuario) return false; // Si el ID no existe

    return calcularEdad(usuario.birthDate) >= 18;
};

const verificarToken = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ 
                ok: false,
                mensaje: "Acceso denegado."
            });
        }
        const token = authHeader.split(' ')[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        const usuario = await User.findOne({ _id: decoded.id, deleted: false }).select('-password');
        if (!usuario) {
            return res.status(401).json({
                ok: false,
                mensaje: "Usuario no encontrado"
            });
        }
        req.user = usuario;
        next();
    } catch (error) {
        return res.status(401).json({ 
            ok: false,
            mensaje: "Token inválido o expirado"
        });
    }
};

const verificarTokenOpcional = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (authHeader && authHeader.startsWith('Bearer ')) {
            const token = authHeader.split(' ')[1];
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            const usuario = await User.findOne({ _id: decoded.id, deleted: false }).select('-password');
            if (usuario) req.user = usuario;
        }
        next();
    } catch (error) {
        next();
    }
};
    
module.exports = { calcularEdad, puedeAccederAVideo, verificarToken, verificarTokenOpcional };
