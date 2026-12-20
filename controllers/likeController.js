const Like = require('../models/Like');
const Video = require('../models/Video');
const { calcularEdad } = require('../utils/age');

exports.crearLike = async (req, res) => {
    try {
        const { video } = req.body;
        const userId = req.user._id;

        const videoDoc = await Video.findOne({ _id: video, deleted: false});
        
        if(!videoDoc){
            return res.status(404).json({
                ok: false,
                mensaje: "Video no encontrado"
            });
        }

        if(!videoDoc.isForMinors && calcularEdad(req.user.birthDate) < 18){
            return res.status(403).json({
                ok: false,
                mensaje: "Acceso denegado, no se puede interactuar con videos +18"
            });
        }
        
        const likeExist = await Like.findOne({ user: userId, video});
        if(likeExist){
            return res.status(400).json({
                ok: false,
                mensaje: "Ya se dio like a este video"
            });
        }

        const nuevoLike = new Like({ user: userId, video});
        await nuevoLike.save();
        res.status(201).json({ 
            ok: true, 
            mensaje: "Like registrado", 
            nuevoLike 
        });
    } catch (error) {
        res.status(400).json({ 
            ok: false, 
            error: error.message 
        });
    }
};

exports.rmLike = async (req, res) => {
    try{
        const { videoId } = req.params;
        const deletedLike = await Like.findOneAndDelete({ user: req.user._id, video: videoId});

        if(!likeBorrado) {
            return res.status(404).json({
                ok: false,
                mensaje: "No se habia dado like a este video"
            });
        }
        res.status(200).json({
            ok: true,
            mensaje: "Like eliminado correctamente"
        });
    }catch(error){
        res.status(500).json({
            ok: false,
            message: error.message
        });
    }
};

exports.obtLikeMiVideo = async (req, res) => {
    try{
        const { videoId } = req.params;
        const videoDoc = await Video.findOne({ _id: videoId, deleted: false});

        if(!videoDoc){
            return res.status(404).json({
                ok: false,
                mensaje: "Error: Video no encontrado"
            });
        }

        if(videoDoc.author.toString() !== req.user._id.toString()){
            return res.status(403).json({
                ok: false,
                mensaje: "Acceso denegado: No tienes permiso paara ver los likes de un video ajeno"
            });
        }

        const likes = await Like.find({ video: videoId }).populate('user', 'userName fullName');
        res.status(200).json({
            ok: true,
            total: likes.length,
            likes
        });
    }catch(error){
        res.status(500).json({
            ok: false,
            error: error.message
        });
    }
};

exports.obtenerLikesDados = async (req, res) => {
    try {
        const likes = await Like.find({ user: req.user._id }).populate('video', 'title');
        res.status(200).json({ 
            ok: true,
            total: likes.length,
            likes 
        });
    } catch (error) {
        res.status(500).json({ 
            ok: false, 
            error: error.message 
        });
    }
};

exports.LikesCount = async (req, res) => {
    try{
        const { videoId } = req.params;
        const totalLikes = await Like.countDocuments({ video: videoId });

        res.status(200).json({
            ok: true,
            videoId,
            totalLikes
        });
    }catch(error){
        res.status(500).json({
            ok: false,
            error: error.message
        });
    }
};