// Script para inicializar datos de prueba en SuperBurguer

// Función para limpiar y configurar datos iniciales
function initializeTestData() {
    console.log('🔄 Inicializando datos de prueba...');
    
    // Limpiar datos existentes
    localStorage.clear();
    
    // Usuarios de prueba
    const testUsers = [
        {
            id: 'user-admin',
            email: 'admin@superburguer.com',
            password: 'admin123',
            role: 'admin'
        },
        {
            id: 'user-vendedor',
            email: 'vendedor@superburguer.com', 
            password: 'vendedor123',
            role: 'vendedor'
        },
        {
            id: 'user-cliente',
            email: 'cliente@superburguer.com',
            password: 'cliente123', 
            role: 'cliente'
        }
    ];
    
    // Productos de prueba (con imágenes reales)
    const testProducts = [
        {
            id: "prod-01", 
            nombre: "Hamburguesa Clásica", 
            categoria: "Hamburguesas", 
            precio: 15000, 
            stock: 50, 
            imagen: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&h=400&fit=crop",
            descripcion: "Jugosa hamburguesa con carne 100% res, lechuga, tomate y cebolla"
        },
        {
            id: "prod-02", 
            nombre: "Papas Fritas", 
            categoria: "Acompañamientos", 
            precio: 5000, 
            stock: 100, 
            imagen: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=400&h=400&fit=crop",
            descripcion: "Papas fritas doradas y crujientes, perfectas para acompañar"
        },
        {
            id: "prod-03", 
            nombre: "Hamburguesa BBQ", 
            categoria: "Hamburguesas", 
            precio: 18000, 
            stock: 30, 
            imagen: "https://images.unsplash.com/photo-1571091718767-18b5b1457add?w=400&h=400&fit=crop",
            descripcion: "Hamburguesa con salsa BBQ, cebolla caramelizada y queso cheddar"
        },
        {
            id: "prod-04", 
            nombre: "Coca Cola", 
            categoria: "Bebidas", 
            precio: 3000, 
            stock: 80, 
            imagen: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=400&fit=crop",
            descripcion: "Refrescante Coca Cola bien fría"
        },
        {
            id: "prod-05", 
            nombre: "Hamburguesa Vegetariana", 
            categoria: "Hamburguesas", 
            precio: 16000, 
            stock: 25, 
            imagen: "https://images.unsplash.com/photo-1520072959219-c595dc870360?w=400&h=400&fit=crop",
            descripcion: "Deliciosa hamburguesa vegetariana con quinoa y vegetales"
        },
        {
            id: "prod-06", 
            nombre: "Aros de Cebolla", 
            categoria: "Acompañamientos", 
            precio: 6000, 
            stock: 40, 
            imagen: "https://images.unsplash.com/photo-1639024471283-03518883512d?w=400&h=400&fit=crop",
            descripcion: "Crujientes aros de cebolla empanizados"
        },
        {
            id: "prod-07", 
            nombre: "Agua Mineral", 
            categoria: "Bebidas", 
            precio: 2000, 
            stock: 100, 
            imagen: "https://images.unsplash.com/photo-1523362628745-0c100150b504?w=400&h=400&fit=crop",
            descripcion: "Agua mineral natural refrescante"
        },
        {
            id: "prod-08", 
            nombre: "Hamburguesa Doble Carne", 
            categoria: "Hamburguesas", 
            precio: 22000, 
            stock: 20, 
            imagen: "https://images.unsplash.com/photo-1572802419224-296b0aeee0d9?w=400&h=400&fit=crop",
            descripcion: "Hamburguesa con doble porción de carne y queso americano"
        }
    ];
    
    // Órdenes de ejemplo
    const testOrders = [
        {
            id: 'order-1703123456789',
            clienteEmail: 'cliente@superburguer.com',
            fecha: new Date(Date.now() - 86400000).toISOString(), // Ayer
            items: [
                {
                    id: 'prod-01',
                    nombre: 'Hamburguesa Clásica',
                    precio: 15000,
                    cantidad: 2,
                    subtotal: 30000
                },
                {
                    id: 'prod-02',
                    nombre: 'Papas Fritas',
                    precio: 5000,
                    cantidad: 1,
                    subtotal: 5000
                }
            ],
            total: 35000,
            creadaPor: 'cliente@superburguer.com',
            shippingAddress: {
                fullName: 'Juan Pérez',
                address: 'Calle 123 #45-67',
                city: 'Bogotá',
                postalCode: '111111',
                phone: '3001234567'
            },
            paymentMethod: 'card',
            status: 'completed'
        }
    ];
    
    // Guardar datos en localStorage
    localStorage.setItem('users', JSON.stringify(testUsers));
    localStorage.setItem('products', JSON.stringify(testProducts));
    localStorage.setItem('orders', JSON.stringify(testOrders));
    
    console.log('✅ Datos de prueba inicializados correctamente');
    console.log('👥 Usuarios creados:', testUsers.length);
    console.log('🍔 Productos creados:', testProducts.length);
    console.log('📦 Órdenes de ejemplo:', testOrders.length);
    
    // Mostrar credenciales de acceso
    console.log('\n🔐 Credenciales de prueba:');
    console.log('Admin: admin@superburguer.com / admin123');
    console.log('Vendedor: vendedor@superburguer.com / vendedor123');
    console.log('Cliente: cliente@superburguer.com / cliente123');
    
    return {
        users: testUsers,
        products: testProducts,
        orders: testOrders
    };
}

// Función para verificar datos
function checkData() {
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const products = JSON.parse(localStorage.getItem('products') || '[]');
    const orders = JSON.parse(localStorage.getItem('orders') || '[]');
    
    console.log('📊 Estado actual de datos:');
    console.log('Usuarios:', users.length);
    console.log('Productos:', products.length);
    console.log('Órdenes:', orders.length);
    
    return { users, products, orders };
}

// Función para limpiar todos los datos
function clearAllData() {
    localStorage.clear();
    console.log('🗑️ Todos los datos han sido eliminados');
}

// Función para exportar datos
function exportData() {
    const data = {
        users: JSON.parse(localStorage.getItem('users') || '[]'),
        products: JSON.parse(localStorage.getItem('products') || '[]'),
        orders: JSON.parse(localStorage.getItem('orders') || '[]'),
        exportDate: new Date().toISOString()
    };
    
    const dataStr = JSON.stringify(data, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = `superburguer-data-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    
    URL.revokeObjectURL(url);
    console.log('📁 Datos exportados correctamente');
}

// Ejecutar inicialización automáticamente si no hay datos
if (!localStorage.getItem('products') || JSON.parse(localStorage.getItem('products')).length === 0) {
    initializeTestData();
}

// Hacer funciones disponibles globalmente para debugging
window.SuperBurguerData = {
    initialize: initializeTestData,
    check: checkData,
    clear: clearAllData,
    export: exportData
};

console.log('🚀 SuperBurguer Data Manager cargado');
console.log('Usa SuperBurguerData.initialize() para resetear datos');
console.log('Usa SuperBurguerData.check() para verificar estado');
console.log('Usa SuperBurguerData.clear() para limpiar todo');
console.log('Usa SuperBurguerData.export() para exportar datos');
