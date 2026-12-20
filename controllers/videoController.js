const Video = require('../models/Video');
const { calcularEdad } = require('../utils/age');

exports.crearVideo = async (req, res) => {
    try {
        const { title, description, thumbnailUrl, videoUrl, isForMinors, author } = req.body;

        const nuevoVideo = new Video({
            title,
            description,
            thumbnailUrl,
            videoUrl,
            isForMinors,
            author: req.user._id // Pasaremos el _id del usuario
        });
        await nuevoVideo.save();

        res.status(201).json({
            ok: true,
            mensaje: "Vídeo subido con éxito a la plataforma",
            video: nuevoVideo
        });

    } catch (error) {
        res.status(400).json({
            ok: false,
            mensaje: "Error al subir el vídeo",
            error: error.message
        });
    }
};

exports.obtenerVideos = async (req, res) => {
    try {
        const esMayor = req.user && calcularEdad(req.user.birthDate) >= 18

        const filtro = esMayor ? { deleted: false } : { deleted: false, isForMinors: true };

        //Preparamos la consulta en "consulta" sin ejecutarla aun
        // Guardamos el parametro "load" para decidir si es necesario 
        //populate() o no.
        const load = req.query.load || 'lazy';
        let consulta = Video.find(filtro);

        //filtramos segun el valor de load
        if(load === 'full'){
            consulta = consulta.populate('author', 'userName fullName');
        }else if(load !== 'lazy'){
            return res.status(400).json({
            ok: false,
            mensaje: "El parametro debe ser 'Lazy' o 'Full'"
            });
        }
        const videos = await consulta;
        //Devolvemos el resultado
        res.status(200).json({
            ok: true,
            videos
        });
    } catch (error) {
        res.status(500).json({
            ok: false,
            mensaje: "Error del servidor al obtener los vídeos",
            error: error.message
        });
    }
};

exports.obtenerVideoPorId = async (req, res) => {
    try{
        const load = req.query.load || 'lazy';
        let consulta = Video.findOne({ _id: req.params.id, deleted: false});

        if(load === 'full'){
            consulta = consulta.populate('author', 'userName fullName');
        }else if(load !== 'lazy'){
            return res.status(400).json({
            ok: false,
            mensaje: "El parametro debe ser 'Lazy' o 'Full'"
            });
        }
        const video = await consulta;
        if (!video) {
          return res.status(404).json({
                ok: false,
                mensaje: "Error video no encontrado",
            });   
        }

        if (!video.isForMinors){
            const esMayor = req.user && calcularEdad(req.user.birthDate) >= 18;
            if (!esMayor) {
                return res.status(403).json({
                    ok: false,
                    mensaje: "Acceso denegado: Contenido para mayores de 18 años"
                });
            }
        }
        res.status(200).json({
            ok: true,
            video
        });
    } catch(error) {
       res.status(500).json({
            ok: false,
            mensaje: "Error del servidor al obtener el vídeo",
            error: error.message
        });
    }
};

exports.obtenerVideoPorAutor = async (req, res) => {
    try{
        const esMayor = req.user && calcularEdad(req.user.birthDate) >= 18;
        const filtro = esMayor
            ? { author: req.params.authorId, deleted: false}
            : { author: req.params.authorId, deleted: false, isForMinors: true};
        
            const videos = await Video.find(filtro).populate('author', 'userName fullName');
            res.status(200).json({ ok: true, videos});
    
    }catch(error){
        res.status(500).json({ ok: false, error: error.message});
    }
};

exports.actualizarVideo = async (req, res) =>{
        try {
        const { id } = req.params;
        const video = await Video.findOne({ _id: id, deleted: false });
        if (!video) return res.status(404).json({ ok: false, mensaje: "Vídeo no encontrado" });
        if (video.author.toString() !== req.user._id.toString()) {
            return res.status(403).json({ 
                ok: false, 
                mensaje: "No tienes permiso para editar este vídeo" 
            });
        }
        
        // Buscamos por ID y actualizamos con los datos que vengan en req.body
        const videoActualizado = await Video.findByIdAndUpdate(id, req.body, { new: true });

        if (!videoActualizado) {
            return res.status(404).json({
                ok: false,
                mensaje: "No se pudo modificar, vídeo no encontrado"
            });
        }

        res.status(200).json({
            ok: true,
            mensaje: "Vídeo modificado correctamente",
            video: videoActualizado
        });
    } catch (error) {
        res.status(400).json({
            ok: false,
            mensaje: "Error al modificar el vídeo",
            error: error.message
        });
    }
};

exports.borrarVideo = async (req, res) => {
    try {
        const { id } = req.params;
        const video = await Video.findOne({ _id: id, deleted: false });
        if (!video) return res.status(404).json({ ok: false, mensaje: "Vídeo no encontrado" });
        if (video.author.toString() !== req.user._id.toString()) {
            return res.status(403).json({ ok: false, mensaje: "No tienes permiso para borrar este vídeo" });
        }

        const videoBorrado = await Video.findByIdAndUpdate(id, { deleted: true }, { new: true });

        if (!videoBorrado) {
            return res.status(404).json({
                ok: false,
                mensaje: "No se pudo borrar, vídeo no encontrado"
            });
        }

        res.status(200).json({
            ok: true,
            mensaje: "Vídeo eliminado correctamente de la base de datos"
        });
    } catch (error) {
        res.status(500).json({
            ok: false,
            mensaje: "Error al borrar el vídeo",
            error: error.message
        });
    }

};
