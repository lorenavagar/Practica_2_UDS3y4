// Importamos mongoose para poder usar sus herramientas de planos
const mongoose = require('mongoose');

const videoSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true
    },
    description: {
        type: String,
        default: "",
        trim: true
    },
    thumbnailUrl: {
        type: String,
        required: true,
        trim: true
    },
    videoUrl: {
        type: String,
        required: true,
        trim: true
    },
    publishDate: {
        type: Date,
        default: Date.now // si no se indica fecha, pone la hora y día actuales por defecto
    },
    //Controlamos el contenido segun edad
    isForMinors: {
        type: Boolean,
        required: true
    },
    //Guardamos el ID del usuario que ha subido el vídeo
    author: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },

    deleted: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Video', videoSchema);
