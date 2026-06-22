const jwt = require('jsonwebtoken');

/**
 * Middleware: Verifica que el request tenga un JWT válido.
 * Agrega req.user = { id, email, role } si el token es correcto.
 */
const verifyToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({
            success: false,
            message: 'Acceso denegado. Token no proporcionado.',
            data: null
        });
    }

    const token = authHeader.split(' ')[1];

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded; // { id, email, role }
        next();
    } catch (error) {
        return res.status(401).json({
            success: false,
            message: 'Token inválido o expirado.',
            data: null
        });
    }
};

/**
 * Middleware factory: Verifica que req.user.role esté en la lista de roles permitidos.
 * Debe usarse DESPUÉS de verifyToken.
 *
 * @param {...string} roles - Roles permitidos (ej: 'admin', 'customer')
 */
const authorizeRoles = (...roles) => {
    return (req, res, next) => {
        if (!req.user || !roles.includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: `Acceso denegado. Se requiere uno de los roles: ${roles.join(', ')}.`,
                data: null
            });
        }
        next();
    };
};

module.exports = { verifyToken, authorizeRoles };
