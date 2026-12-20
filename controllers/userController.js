const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

exports.crearUsuario = async (req, res) => {
    try {
        const { userName, fullName, description, email, password, birthDate } = req.body;
        const salt = await bcrypt.genSalt(10)
        const encPswd = await bcrypt.hash(password, salt);

        const nuevoUsuario = new User({
            userName,
            fullName,
            description,
            email,
            password: encPswd,
            birthDate
        });

        // Guardamos el usuario en MongoDB de forma asíncrona
        await nuevoUsuario.save();
        const reqUser = nuevoUsuario.toObject();
        delete reqUser.password;
        
        // Enviamos respuesta al cliente de que todo ok, con un estado 201
        res.status(201).json({
            ok: true,
            mensaje: "Usuario registrado correctamente",
            usuario: nuevoUsuario
        });

    } catch (error) {
        // Si el usuario ya existe o falta un campo, devuelvo un error 400
        res.status(400).json({
            ok: false,
            mensaje: "Error al crear el usuario",
            error: error.message
        });
    }
};

exports.obtenerUsuarios = async (req, res) => {
    try {
        const usuarios = await User.find({ deleted: false }).select('-password');
        
        res.status(200).json({
            ok: true,
            usuarios
        });
    } catch (error) {
        res.status(500).json({
            ok: false,
            mensaje: "Error del servidor al obtener usuarios",
            error: error.message
        });
    }
};

exports.obtenerUsuarioPorId = async (req, res) => {
    try {
        const { id } = req.params;
        const usuario = await User.findOne({ _id: id, deleted: false }).select('-password');

        // Si el ID tiene formato valido pero no existe
        if (!usuario) {
            return res.status(404).json({
                ok: false,
                mensaje: "Usuario no encontrado"
            });
        }

        res.status(200).json({
            ok: true,
            usuario
        });
    } catch (error) {
        res.status(500).json({
            ok: false,
            mensaje: "Error al buscar el usuario",
            error: error.message
        });
    }
};

exports.updateUsuario = async (req, res) => {
    try {
        const { id } = req.params;
        
        // Buscamos por ID y actualizamos con los nuevos datos
        const usuarioActualizado = await User.findByIdAndUpdate(id, req.body, { new: true }).select('-password');

        if (!usuarioActualizado) {
            return res.status(404).json({
                ok: false,
                mensaje: "No se pudo actualizar, usuario no encontrado"
            });
        }

        res.status(200).json({
            ok: true,
            mensaje: "Usuario modificado correctamente",
            usuario: usuarioActualizado
        });
    } catch (error) {
        res.status(400).json({
            ok: false,
            mensaje: "Error al modificar el usuario",
            error: error.message
        });
    }
};

exports.delUsuario = async (req, res) => {
    try {
        const { id } = req.params;
        const usuarioBorrado = await User.findByIdAndUpdate(id, { deleted : true }, { new: true });

        if (!usuarioBorrado) {
            return res.status(404).json({
                ok: false,
                mensaje: "No se pudo borrar, usuario no encontrado"
            });
        }

        res.status(200).json({
            ok: true,
            mensaje: "Usuario eliminado correctamente de la base de datos"
        });
    } catch (error) {
        res.status(500).json({
            ok: false,
            mensaje: "Error al borrar el usuario",
            error: error.message
        });
    }
};

exports.loginUsuario = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Buscamos si existe el usuario activo/no borrado con ese correo
        const usuario = await User.findOne({ email, deleted: false });
        if (!usuario) {
            return res.status(401).json({ ok: false, mensaje: "Credenciales incorrectas" });
        }

        // Comparamos la contraseña en texto plano con el hash guardado
        const passwordValida = await bcrypt.compare(password, usuario.password);
        if (!passwordValida) {
            return res.status(401).json({ ok: false, mensaje: "Credenciales incorrectas" });
        }

        // Si todo coincide, firmamos el token JWT con el ID del usuario y caducidad de 2 horas
        const token = jwt.sign(
            { id: usuario._id }, 
            process.env.JWT_SECRET, 
            { expiresIn: '2h' }
        );

        res.status(200).json({
            ok: true,
            mensaje: "Inicio de sesión exitoso",
            token
        });
    } catch (error) {
        res.status(500).json({ ok: false, mensaje: "Error en el login", error: error.message });
    }
};