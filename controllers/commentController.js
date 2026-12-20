const Comment = require('../models/Comment');

exports.crearComentario = async (req, res) => {
    try {
        const {content, video, parentContent} = req.body;
        if(video) {
            const videoDoc = await Video.findOne({ _id: video, deleted: false});
            if(!videoDoc)
                return res.status(404).json({
                    ok: false,
                    mensaje: "Video no encontrado"
                });
            
            if(!videoDoc.isForMinors && calcularEdad(req.user.birthDate) < 18)
                return res.status(403).json({
                    ok: false,
                    mensaje: "Acceso denegado: No puedes comentar video +18"
                });
        }

        const nuevoComentario = new Comment({
            user: req.user._id,
            content,
            video: video || null,
            parentComment: parentComment || null
        });

        await nuevoComentario.save(); // Guardo el comentario de forma asincrona en la base de datos
        
        // Si todo ok, devuelvo un 201 de exito con el mensaje
        res.status(201).json({
            ok: true, 
            mensaje: "Comentario creado", 
            comentario: nuevoComentario
        });
        //Si no ok o incompleto capturo con error 400
    } catch (error) {
        res.status(400).json({ 
            ok: false, 
            mensaje: "Error al publicar el comentario",
            error: error.message 
        });
    }
};

exports.obtenerComentariosPorVideo = async (req, res) => {
    try {
        const { videoId } = req.params;

        const comentarios = await Comment.find({ video: videoId, parentComment: null, delted: false}).populate('user', 'userName fullName').lean();
        
        for(let com of comentarios) {
            com.replies = await Comment.find({ parentComment: com._id, delted: false }).populate('user', 'userName, fullName');
        }
        res.status(200).json({ 
            ok: true, 
            comentarios 
        });
    } catch (error) {
        res.status(500).json({ 
            ok: false, 
            error: error.message 
        });
    }
};

exports.obtenerComentarioByUser = async (req, res) => {
    try{
        const comentarios = await Comment.find({ user: req.params.userId, deleted: false}).populate('video', 'title');
        res.status(200).json({
            ok: true,
            comentarios
        });
    }catch(error){
        res.status(500).json({
            ok: false,
            error: error.message
        });
    }
};

exports.updateComment = async (req, res) => {
    try{
        const comentario = await Comment.findOne({ _id: res.params.id, deleted: false});
        
        if (!comentario){
            return res.status(404).json({
                ok: false,
                mensaje: "Error: Comentario no encontrado"
            });
        }

        if (comentario.user.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                ok: false,
                mensaje: "Acceso denegado, no puedes editar el comentario"
            });
        }

        const comentarioActualizado = await Comment.findByIdAndUpdate( req.params.id, {content: req.body.content}, {new: true} );
        res.status(200).json({
            ok: true,
            mensaje: "Comentario actualizado correctamente"
        });
    }catch (error){
        res.status(400).json({
            ok: false,
            error: error.message
        });
    }
};

exports.deleteComment = async (req, res) => {
    try {
        const comentario = await Comment.findOne({ _id: req.params.id, deleted: false});
        if (!comentario){
            return res.status(404).json({
                ok: false,
                mensaje: "Error: Comentario no encontrado"
            });
        }
        if (comentario.user.toString() !== req.user._id.toString()){
            return res.status(403).json({
                ok: false,
                mensaje: "Acceso denegado, no puedes eliminar el comentario"
            });
        }

        await Comment.findByIdAndUpdate(req.params.id, { deleted: true });
        res.status(200).json({
            ok: true,
            mensaje: "Comentario eliminado correctamente"
        });
    } catch (error) {
        res.status(500).json({
            ok: false,
            message: error.message
        });
    }
};
