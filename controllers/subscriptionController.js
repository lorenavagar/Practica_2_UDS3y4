const Subscription = require('../models/Subscription');

exports.suscribirse = async (req, res) => {
    try {
        const subscriberId = req.user._id;
        const { subscribedTo } = req.body;

        if (subscriberId.toString() === subscribedTo){
            return res.status(400).json({
                ok: false,
                mensaje: "No puedes autoSuscribirte"
            });
        }
        let subscription = await Subscription.findOne({
            subscriber: subscriberId, 
            subscribedTo
        });

        if (subscription){
            if (!subscription.deleted){
                return res.status(400).json({
                    ok: false,
                    mensaje: "Ya estas suscrito a este canal"
                });
            }
            subscription.deleted = false;
            await subscription.save();
            return res.status(200).json({
                ok: true,
                mensaje: "Te has vuelto a suscribir al canal"
            })
        }

        const newSubscription = new Subscription({
            subscriber: subscriberId,
            subscribedTo
        });

        await newSubscription.save();
        res.status(201).json({ 
            ok: true, 
            mensaje: "Subscrito correctamente", 
            subscription: newSubscription
        });
    } catch (error) {
        res.status(400).json({ 
            ok: false,
            mensaje: "Error al suscribirte al canal", 
            error: error.message 
        });
    }
};

exports.unsubscribe = async (req, res) =>{

    try {
        const subscriberId = req.user._id;
        const { subscribedTo } = req.params;

        const subscription = await Subscription.findOneAndUpdate(
            {subscriber: subscriberId, subscribedTo, deleted: false},
            {deleted: true},
            {new: true}
        );

        if(!subscription) {
            return res.status(400).json({
                ok: false,
                mensaje: "Suscripción no encontrada"
            });
        }
        res.status(200).json({
            ok: true,
            mensaje: "Te has desuscrito al canal correctamente"
        });
    } catch (error) {
        res.status(500).json({
            ok: false,
            error: error.message
        });
    };
};

exports.obtSuscriptores = async (req, res) => {
    try {
        const subs = await Subscription.find({ subscribedTo: req.user._id, deleted: false}).populate('subscriber', 'userName fullName');
        res.status(200).json({ 
            ok: true, 
            total: subs.length, 
            subs 
        });
    } catch (error) {
        res.status(500).json({ 
            ok: false, 
            error: error.message 
        });
    }
};

exports.obSuscripciones = async (req, res) => {
    try{
        const subs = await Subscription.find({subscriber: req.user._id, deleted: false}).populate('subscribedTo', 'userName fullName');
         res.status(200).json({
            ok: true,
            total: subs.length, 
            subs
         });
    } catch (error){
        res.status(500).json({
            ok: false,
            error: error.message
        });
    }
};

exports.cntSuscriptores = async (req, res) => {
    try{
        const { userId } = req.params;
        const totalSubs = await Subscription.countDocuments({ subscribedTo: userId, deleted: false});

        res.status(200).json({ 
            ok: true,
            userId,
            totalSubs
        });
    } catch (error) {
        res.status(500).json({
            ok: false,
            error: error.message
        });
    }
};
