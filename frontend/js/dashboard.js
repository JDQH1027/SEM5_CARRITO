document.addEventListener('DOMContentLoaded', () => {
    const user = JSON.parse(localStorage.getItem('user'));

    if (!user) {
        window.location.href = 'index.html';
        return;
    }

    // --- Base de Datos Embebida (Sin Servidor) ---
    const AppData = {
        initialData: {
            users: [
                { "id": "admin-01", "email": "admin@superburguer.com", "password": "admin", "role": "admin" },
                { "id": "vendedor-01", "email": "vendedor@superburguer.com", "password": "vendedor", "role": "vendedor" },
                { "id": "cliente-01", "email": "cliente@superburguer.com", "password": "cliente", "role": "cliente" }
            ],
            products: [
                { "id": "prod-01", "nombre": "Hamburguesa Clásica", "categoria": "Hamburguesas", "precio": 15000, "stock": 50 },
                { "id": "prod-02", "nombre": "Papas Fritas", "categoria": "Acompañamientos", "precio": 5000, "stock": 100 }
            ],
            orders: []
        },
        load() {
            const localUsers = JSON.parse(localStorage.getItem('users') || '[]');
            const localProducts = JSON.parse(localStorage.getItem('products') || '[]');
            const localOrders = JSON.parse(localStorage.getItem('orders') || '[]');
            return {
                users: [...this.initialData.users, ...localUsers],
                products: [...this.initialData.products, ...localProducts],
                orders: [...this.initialData.orders, ...localOrders],
            };
        },
        save(key, data) {
            localStorage.setItem(key, JSON.stringify(data));
        }
    };

    const sidebarHeader = document.getElementById('sidebar-header');
    const sidebarNav = document.getElementById('sidebar-nav');
    const mainContent = document.getElementById('main-content');
    const logoutBtn = document.getElementById('logoutBtn');

    logoutBtn.onclick = () => {
        localStorage.removeItem('user');
        window.location.href = 'index.html';
    };

    const routes = {
        admin: [
            { name: 'Dashboard', action: () => mainContent.innerHTML = '<h2>Dashboard Admin</h2>' },
            { name: 'Productos', action: () => mainContent.innerHTML = '<h2>Gestión de Productos</h2>' },
        ],
        vendedor: [
            { name: 'Punto de Venta', action: () => mainContent.innerHTML = '<h2>Punto de Venta</h2>' },
        ],
        cliente: [
            { name: 'Tienda', action: () => mainContent.innerHTML = '<h2>Tienda</h2>' },
        ]
    };

    function initializeDashboard() {
        const userRole = user.role;
        sidebarHeader.innerHTML = `🍔 SuperBurguer <span class="role-tag">${userRole}</span>`;
        const navLinks = routes[userRole] || [];
        sidebarNav.innerHTML = navLinks.map(link => `<li><a href="#">${link.name}</a></li>`).join('');
        
        sidebarNav.querySelectorAll('a').forEach((link, index) => {
            link.onclick = (e) => {
                e.preventDefault();
                navLinks[index].action();
            };
        });

        if (navLinks.length > 0) {
            navLinks[0].action();
        }
    }

    initializeDashboard();
});