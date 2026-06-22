const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Role = require('../models/Role');

/**
 * POST /api/auth/register
 * Registra un nuevo usuario con rol 'customer' por defecto.
 */
exports.register = async (req, res) => {
    try {
        const { nombre, email, password } = req.body;

        if (!nombre || !email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Nombre, email y password son requeridos.',
                data: null
            });
        }

        // Verificar si el email ya existe
        const existingUser = await User.findOne({ where: { email } });
        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: 'El email ya está registrado.',
                data: null
            });
        }

        // Obtener rol 'customer'
        const customerRole = await Role.findOne({ where: { nombre: 'customer' } });
        if (!customerRole) {
            return res.status(500).json({
                success: false,
                message: 'Error interno: rol customer no encontrado.',
                data: null
            });
        }

        // Hashear contraseña
        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await User.create({
            nombre,
            email,
            password: hashedPassword,
            roleId: customerRole.id
        });

        res.status(201).json({
            success: true,
            message: 'Usuario registrado correctamente.',
            data: {
                id: user.id,
                nombre: user.nombre,
                email: user.email,
                role: 'customer'
            }
        });
    } catch (error) {
        console.error('Error al registrar usuario:', error);
        res.status(500).json({
            success: false,
            message: 'Error al registrar usuario.',
            data: null
        });
    }
};

/**
 * POST /api/auth/login
 * Autentica al usuario y retorna un JWT firmado.
 */
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Email y password son requeridos.',
                data: null
            });
        }

        // Buscar usuario con su rol
        const user = await User.findOne({
            where: { email },
            include: [{ model: Role, as: 'role', attributes: ['nombre'] }]
        });

        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Credenciales incorrectas.',
                data: null
            });
        }

        // Verificar contraseña
        const validPassword = await bcrypt.compare(password, user.password);
        if (!validPassword) {
            return res.status(401).json({
                success: false,
                message: 'Credenciales incorrectas.',
                data: null
            });
        }

        // Generar JWT
        const token = jwt.sign(
            {
                id: user.id,
                email: user.email,
                role: user.role.nombre
            },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
        );

        res.json({
            success: true,
            message: 'Login exitoso.',
            data: {
                token,
                user: {
                    id: user.id,
                    nombre: user.nombre,
                    email: user.email,
                    role: user.role.nombre
                }
            }
        });
    } catch (error) {
        console.error('Error al iniciar sesión:', error);
        res.status(500).json({
            success: false,
            message: 'Error al iniciar sesión.',
            data: null
        });
    }
};
