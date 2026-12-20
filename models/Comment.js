const mongoose = require('mongoose');

const commentSchema = new mongoose.Schema({
    // El usuario que escribe el comentario
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    // El texto del comentario
    content: {
        type: String,
        trim: true, // evitamos espacios en blanco
        required: true // No se permiten comentarios vacíos
    },

    publishDate: {
        type: Date,
        default: Date.now
    },
    
    // Si el comentario se hace directamente en un video
    video: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Video',
        required: false
    },
    
    // Si es una respuesta a otro comentario
    parentComment: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Comment', // Se apunta a sí mismo
        required: false
    },

    deleted: {
        type: Boolean,
        default: false
    }
}, {
    
    timestamps: true
});

module.exports = mongoose.model('Comment', commentSchema);
