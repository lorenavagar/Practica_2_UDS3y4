const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    userName: {
        type: String,
        required: true, //campo obligatorio
        unique: true    //para evitar que se repita el mismo user name
    },
    fullName: {
        type: String,
        required: true
    },
    description: {
        type: String,
        default: "" //si no se mete nada, rellena con vacio por defecto
    },
    email: {
        type: String,
        required: true,
        unique: true,
        trim: true, //elimina los espacios de el principio y del final
        lowercase: true //evita que se guarde mayusculas en el correo
    },
    password: {
        type: String,
        required: true
    },
    birthDate: {
        type: Date,
        required: true //nos sirve para filtrar el contenido +18
    },

    deleted: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('User', userSchema);