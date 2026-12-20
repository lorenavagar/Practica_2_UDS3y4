const mongoose = require('mongoose');

const subscriptionSchema = new mongoose.Schema({
    // El usuario que se suscribe
    subscriber: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User', // Apunta a la colección de Usuarios
        required: true
    },
    //Usuario dueño del canal, al que se subscriben
    subscribedTo: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User', // También apunta a la colección de Usuarios
        required: true
    },

    subscriptionDate: {
        type: Date,
        default: Date.now // Se pone la fecha actual automáticamente
    },
    // Recordatorio/Aviso de nuevo video
    reminder: {
        type: Boolean,
        default: false // Por defecto, está desactivado
    },
    
    deleted: {
        type: Boolean,
        default: false
    }
});

// Evitamos que un usuario se suscriba dos veces a un mismo canal
subscriptionSchema.index({ subscriber: 1, subscribedTo: 1 }, { unique: true });

module.exports = mongoose.model('Subscription', subscriptionSchema);
