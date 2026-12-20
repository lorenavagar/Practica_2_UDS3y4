const mongoose = require('mongoose');

const conectBD = async () => {
    try{
        await mongoose.connect(process.env.MONGO_URI);
        console.log('MongoDB concetado correctamente!');
    } catch (error) {
        console.error('Error al conectar: ', error.message);
        process.exit(1);
    }
};

module.exports = conectBD;