const express = require('express');
const router = express.Router();
const productController = require('../controllers/product.controller');
const { verifyToken, authorizeRoles } = require('../middlewares/auth.middleware');

// Todas las rutas requieren estar autenticado (verifyToken)
// Las rutas de escritura además requieren rol admin

// Rutas de lectura — cualquier usuario autenticado (admin o customer)
router.get('/', verifyToken, productController.getAllProducts);
router.get('/:id', verifyToken, productController.getProductById);

// Rutas de escritura — solo admin
router.post('/', verifyToken, authorizeRoles('admin'), productController.createProduct);
router.put('/:id', verifyToken, authorizeRoles('admin'), productController.updateProduct);
router.delete('/:id', verifyToken, authorizeRoles('admin'), productController.deleteProduct);

module.exports = router;