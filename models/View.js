const mongoose = require('mongoose');

const viewSchema = new mongoose.Schema({
    // Para el usuario que está reproduciendo el vídeo
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User', // Apunta a la colección de Users
        required: true
    },
    // Para el vídeo que se está visualizando
    video: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Video', // Apunta a la colección de Videos
        required: true
    },
    // Registramos el dia de la visualización
    viewDay: {
        type: Date,
        default: Date.now // Se registra el momento exacto de esta
    }
});

module.exports = mongoose.model('View', viewSchema);
