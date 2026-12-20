const fs = require('fs');
const path = require('path');

// Creamos la carpeta ogs/ en la raíz si no existe
const carpetaLogs = path.join(__dirname, '..', 'logs');
if (!fs.existsSync(carpetaLogs)) {
    fs.mkdirSync(carpetaLogs, { recursive: true });
}

// Generamos el nombre del archivo una sola vez al arrancar el servidor
const fechaInicio = new Date().toISOString().replace(/T/, '_').replace(/:/g, '-').split('.')[0];
const nombreArchivo = `log-${fechaInicio}.log`;
const rutaLog = path.join(carpetaLogs, nombreArchivo);

// Escribe tanto en consola como en el archivo .log de la raíz
const escribirLog = (nivel, mensaje) => {
    const timestamp = new Date().toISOString();
    const linea = `[${timestamp}] [${nivel}] ${mensaje}\n`;

    console.log(linea.trim());
    fs.appendFileSync(rutaLog, linea, 'utf8');
};

// Envía aviso a Slack solo cuando el código HTTP es >= 500
const notificarSlack = async (errorMsg, ruta, metodo) => {
    if (!process.env.SLACK_WEBHOOK_URL) return;

    try {
        await fetch(process.env.SLACK_WEBHOOK_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                text: `*Error 500 en la API*\n*Ruta:* ${metodo} ${ruta}\n*Detalle:* ${errorMsg}`
            })
        });
    } catch (err) {
        console.error('Error al enviar notificación a Slack:', err.message);
    }
};

// Middleware que registra todas las peticiones HTTP y captura fallos >= 500
const loggerMiddleware = (req, res, next) => {
    res.on('finish', () => {
        const mensaje = `${req.method} ${req.originalUrl} - Status: ${res.statusCode}`;
        
        if (res.statusCode >= 500) {
            escribirLog('ERROR', mensaje);
            notificarSlack(mensaje, req.originalUrl, req.method);
        } else if (res.statusCode >= 400) {
            escribirLog('WARN', mensaje);
        } else {
            escribirLog('INFO', mensaje);
        }
    });
    next();
};

module.exports = { loggerMiddleware, escribirLog };
