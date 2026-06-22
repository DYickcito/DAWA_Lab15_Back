const sequelize = require('./database');

// Importar todos los modelos para que Sequelize los registre
require('../models/Role');
require('../models/User');
require('../models/Category');
require('../models/Product');

// Asociaciones
const Category = require('../models/Category');
const Product = require('../models/Product');

Category.hasMany(Product, { foreignKey: 'CategoryId', as: 'products' });
Product.belongsTo(Category, { foreignKey: 'CategoryId', as: 'category' });

const syncDB = async () => {
    try {
        // alter:true actualiza las tablas existentes sin borrar datos
        await sequelize.sync({ alter: true });
        console.log('✅ Tablas sincronizadas con la base de datos');

        // Sembrar roles iniciales si no existen
        const Role = require('../models/Role');
        const rolesIniciales = ['admin', 'customer'];

        for (const nombre of rolesIniciales) {
            await Role.findOrCreate({ where: { nombre } });
        }
        console.log('✅ Roles iniciales verificados: admin, customer');

        // Sembrar categorías iniciales
        const categoriasIniciales = ['Electrónica', 'Ropa', 'Hogar', 'Juguetes', 'Otros'];
        for (const nombre of categoriasIniciales) {
            await Category.findOrCreate({ where: { nombre } });
        }
        console.log('✅ Categorías iniciales verificadas');
    } catch (error) {
        console.error('❌ Error al sincronizar la base de datos:', error);
        process.exit(1);
    }
};

module.exports = syncDB;
