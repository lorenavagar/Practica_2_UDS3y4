const mongoose = require('mongoose');

const likeSchema = new mongoose.Schema({
    // El usuario que da el Like
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    
    // Si el like es para un video
    video: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Video', 
        required: false // Opcional, porque puede ser para un comentario
    },
    
    // Si el like es para un comentario
    comment: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Comment',
        required: false // Opcional, porque puede ser para un video
    },

    deleted: {
        type: Boolean,
        default: false
    }
});

// Evitamos los duplicados de likes de un usuario en comentarios y videos
likeSchema.index({ user: 1, video: 1 }, { unique: true, sparse: true });
likeSchema.index({ user: 1, comment: 1 }, { unique: true, sparse: true });

module.exports = mongoose.model('Like', likeSchema);
