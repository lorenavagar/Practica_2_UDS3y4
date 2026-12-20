const View = require('../models/View');

exports.crearVisualizacion = async (req, res) => {
    try {
        const nuevaVista = new View(req.body);
        await nuevaVista.save();
        res.status(201).json({ 
            ok: true, 
            mensaje: "Visualización registrada", 
            nuevaVista 
        });
    } catch (error) {
        res.status(400).json({ 
            ok: false, 
            error: error.message 
        });
    }
};

exports.obtenerVisualizaciones = async (req, res) => {
    try {
        const visitas = await View.find().populate('user video', 'userName title');
        res.status(200).json({ 
            ok: true, 
            visitas 
        });
    } catch (error) {
        res.status(500).json({ 
            ok: false, 
            error: error.message 
        });
    }
};
