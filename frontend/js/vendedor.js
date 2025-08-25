const API_URL = "http://127.0.0.1:3000";

document.addEventListener('DOMContentLoaded', () => {
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user || user.role !== 'vendedor') {
        alert('Acceso denegado.');
        window.location.href = 'index.html';
        return;
    }

    const mainContent = document.getElementById('main-content');

    // --- Lógica de Datos (Copiada de admin.js para consistencia) ---
    const AppData = {
        initialData: {
            users: [
                { "id": "admin-01", "email": "admin@superburguer.com", "password": "admin", "role": "admin" },
                { "id": "vendedor-01", "email": "vendedor@superburguer.com", "password": "vendedor", "role": "vendedor" },
                { "id": "cliente-01", "email": "cliente@superburguer.com", "password": "cliente", "role": "cliente" }
            ],
            products: [
                { "id": "prod-01", "nombre": "Hamburguesa Clásica", "categoria": "Hamburguesas", "precio": 15000, "stock": 50, "imagen": "https://via.placeholder.com/150" },
                { "id": "prod-02", "nombre": "Papas Fritas", "categoria": "Acompañamientos", "precio": 5000, "stock": 100, "imagen": "https://via.placeholder.com/150" }
            ],
            orders: []
        },
        load(key) {
            const initialItems = this.initialData[key] || [];
            const localItems = JSON.parse(localStorage.getItem(key) || '[]');
            const deletedIds = new Set(JSON.parse(localStorage.getItem(`deleted_${key}`) || '[]'));
            const dataMap = new Map();
            initialItems.forEach(item => dataMap.set(item.id, item));
            localItems.forEach(item => dataMap.set(item.id, item));
            return Array.from(dataMap.values()).filter(item => !deletedIds.has(item.id));
        },
        save(key, data) {
            // LÓGICA DE GUARDADO CORREGIDA Y DEFINITIVA
            const localItems = JSON.parse(localStorage.getItem(key) || '[]');
            const existingIndex = localItems.findIndex(item => item.id === data.id);
            if (existingIndex > -1) {
                localItems[existingIndex] = data;
            } else {
                localItems.push(data);
            }
            localStorage.setItem(key, JSON.stringify(localItems));
        },
        delete(key, id) {
            const deletedIds = new Set(JSON.parse(localStorage.getItem(`deleted_${key}`) || '[]'));
            deletedIds.add(id);
            localStorage.setItem(`deleted_${key}`, JSON.stringify([...deletedIds]));
            const localItems = JSON.parse(localStorage.getItem(key) || '[]');
            const updatedLocalItems = localItems.filter(item => item.id !== id);
            localStorage.setItem(key, JSON.stringify(updatedLocalItems));
        }
    };

    // --- Navegación ---
    document.querySelectorAll('.sidebar-nav a').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            document.querySelectorAll('.sidebar-nav a').forEach(l => l.classList.remove('active'));
            e.target.classList.add('active');
            const view = e.target.dataset.view;
            const viewName = e.target.textContent;
            loadView(view, viewName);
        });
    });

    function generateHeader(title) {
        return `<header class="main-header"><h1>${title}</h1><div class="user-info">Conectado como: <span>${user.email}</span></div></header>`;
    }

    function loadView(view, viewName) {
        mainContent.innerHTML = generateHeader(viewName);
        const viewContainer = document.createElement('div');
        mainContent.appendChild(viewContainer);
        if (view === 'dashboard') {
            loadDashboard(viewContainer);
        } else if (view === 'ordenes') {
            loadOrders(viewContainer);
        } else if (view === 'inventario') {
            loadInventory(viewContainer);
        }
    }

    // --- Vistas del Vendedor ---
    function loadDashboard(container) {
        const orders = AppData.load('orders');
        const currentYear = new Date().getFullYear();

        const totalIncome = orders.reduce((sum, order) => sum + order.total, 0);
        const salesByProduct = orders.flatMap(o => o.items).reduce((acc, item) => {
            acc[item.nombre] = (acc[item.nombre] || 0) + item.cantidad;
            return acc;
        }, {});
        const ordersByMonth = orders.reduce((acc, order) => {
            const month = new Date(order.fecha).toLocaleString('es-ES', { month: 'long' });
            acc[month] = (acc[month] || 0) + 1;
            return acc;
        }, {});
        const ordersThisYear = orders.filter(o => new Date(o.fecha).getFullYear() === currentYear).length;

        container.innerHTML = `
            <div class="dashboard-layout">
                <div class="summary-card">
                    <h3>Ingreso Total</h3>
                    <p class="value">$${totalIncome.toLocaleString()}</p>
                </div>
                <div class="summary-card">
                    <h3>Órdenes del Año</h3>
                    <p class="value">${ordersThisYear}</p>
                </div>
                <div class="chart-container large">
                    <h3>Venta por Producto (Unidades)</h3>
                    <canvas id="productSalesChart"></canvas>
                </div>
                <div class="chart-container large">
                    <h3>Órdenes por Mes</h3>
                    <canvas id="monthlyOrdersChart"></canvas>
                </div>
            </div>
        `;

        new Chart(document.getElementById('productSalesChart'), {
            type: 'bar',
            data: {
                labels: Object.keys(salesByProduct),
                datasets: [{ label: 'Unidades Vendidas', data: Object.values(salesByProduct), backgroundColor: '#e67e22' }]
            }
        });

        new Chart(document.getElementById('monthlyOrdersChart'), {
            type: 'line',
            data: {
                labels: Object.keys(ordersByMonth),
                datasets: [{ label: 'Nº de Órdenes', data: Object.values(ordersByMonth), borderColor: '#3498db', tension: 0.1 }]
            }
        });
    }

    function loadOrders(container) {
        container.innerHTML = `
            <div class="card form-container">
                <h3 id="orderFormTitle">Crear Nueva Orden</h3>
                <form id="orderForm" class="form-block">
                    <input type="hidden" id="orderId">
                    <div class="form-group">
                        <label for="tipoVenta">Tipo de Venta</label>
                        <select id="tipoVenta" required>
                            <option value="cliente">Venta a Cliente</option>
                            <option value="mostrador">Venta de Mostrador</option>
                        </select>
                    </div>
                    <div class="form-group" id="clienteEmailGroup">
                        <label for="clienteEmail">Email del Cliente</label>
                        <input type="email" id="clienteEmail">
                    </div>
                    <div class="form-group" id="clienteMostradorGroup" style="display: none;">
                        <label for="clienteMostrador">Nombre del Cliente (Opcional)</label>
                        <input type="text" id="clienteMostrador" placeholder="Cliente de mostrador">
                    </div>
                    <div class="form-group">
                        <label for="productos">Seleccionar Productos</label>
                        <div id="productSelection"></div>
                    </div>
                    <div class="form-group">
                        <strong>Total: $<span id="orderTotal">0</span></strong>
                    </div>
                    <button type="submit" id="orderSubmitBtn">Crear Orden</button>
                    <button type="button" id="cancelEditBtn" style="display: none; margin-left: 10px;">Cancelar</button>
                </form>
            </div>
            <h3>Gestionar Órdenes</h3>
            <div class="action-bar">
                <button id="exportAllOrdersBtn" class="btn-new">Exportar Todas PDF</button>
                <div class="search-container">
                    <input type="text" id="orderSearch" class="search-input" placeholder="Buscar por ID o cliente...">
                    <input type="date" id="dateFilter" class="search-filter">
                    <select id="userFilter" class="search-filter">
                        <option value="">Todos los usuarios</option>
                    </select>
                    <button id="clearFilters" class="btn-filter">Limpiar</button>
                </div>
            </div>
            <div id="orderList" class="item-list"></div>
        `;

        const orderList = document.getElementById('orderList');
        const orderForm = document.getElementById('orderForm');
        const productSelection = document.getElementById('productSelection');
        const orderTotal = document.getElementById('orderTotal');
        const tipoVenta = document.getElementById('tipoVenta');
        const clienteEmailGroup = document.getElementById('clienteEmailGroup');
        const clienteMostradorGroup = document.getElementById('clienteMostradorGroup');
        const clienteEmail = document.getElementById('clienteEmail');
        const orderFormTitle = document.getElementById('orderFormTitle');
        const orderSubmitBtn = document.getElementById('orderSubmitBtn');
        const cancelEditBtn = document.getElementById('cancelEditBtn');
        const orderSearch = document.getElementById('orderSearch');
        const dateFilter = document.getElementById('dateFilter');
        const userFilter = document.getElementById('userFilter');
        const clearFilters = document.getElementById('clearFilters');
        const orders = AppData.load('orders');

        // Manejar cambio de tipo de venta
        tipoVenta.addEventListener('change', function() {
            if (this.value === 'mostrador') {
                clienteEmailGroup.style.display = 'none';
                clienteMostradorGroup.style.display = 'block';
                clienteEmail.required = false;
            } else {
                clienteEmailGroup.style.display = 'block';
                clienteMostradorGroup.style.display = 'none';
                clienteEmail.required = true;
            }
        });

        // Cargar productos disponibles para la selección
        const products = AppData.load('products');
        productSelection.innerHTML = products.map(product => `
            <div class="product-selection-item">
                <label>
                    <input type="checkbox" value="${product.id}" data-name="${product.nombre}" data-price="${product.precio}">
                    ${product.nombre} - $${product.precio.toLocaleString()}
                </label>
                <input type="number" class="quantity-input" min="1" value="1" disabled>
            </div>
        `).join('');

        // Manejar selección de productos y cálculo del total
        productSelection.addEventListener('change', function(e) {
            if (e.target.type === 'checkbox') {
                const quantityInput = e.target.closest('.product-selection-item').querySelector('.quantity-input');
                quantityInput.disabled = !e.target.checked;
                if (!e.target.checked) quantityInput.value = 1;
            }
            updateOrderTotal();
        });

        productSelection.addEventListener('input', function(e) {
            if (e.target.type === 'number') {
                updateOrderTotal();
            }
        });

        function updateOrderTotal() {
            let total = 0;
            const checkedProducts = productSelection.querySelectorAll('input[type="checkbox"]:checked');
            checkedProducts.forEach(checkbox => {
                const price = parseFloat(checkbox.dataset.price);
                const quantity = parseInt(checkbox.closest('.product-selection-item').querySelector('.quantity-input').value);
                total += price * quantity;
            });
            orderTotal.textContent = total.toLocaleString();
        }

        // Manejar envío del formulario de orden
        orderForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const tipoVentaValue = tipoVenta.value;
            const orderId = document.getElementById('orderId').value;
            const checkedProducts = productSelection.querySelectorAll('input[type="checkbox"]:checked');

            if (checkedProducts.length === 0) {
                alert('Debe seleccionar al menos un producto');
                return;
            }

            const items = Array.from(checkedProducts).map(checkbox => {
                const quantity = parseInt(checkbox.closest('.product-selection-item').querySelector('.quantity-input').value);
                return {
                    id: checkbox.value,
                    nombre: checkbox.dataset.name,
                    precio: parseFloat(checkbox.dataset.price),
                    cantidad: quantity
                };
            });

            const total = items.reduce((sum, item) => sum + (item.precio * item.cantidad), 0);

            let clienteInfo;
            if (tipoVentaValue === 'mostrador') {
                const clienteMostrador = document.getElementById('clienteMostrador').value.trim();
                clienteInfo = clienteMostrador || 'Cliente de mostrador';
            } else {
                clienteInfo = clienteEmail.value.trim();
                if (!clienteInfo) {
                    alert('Debe ingresar el email del cliente');
                    return;
                }
            }

            const orderData = {
                id: orderId || `order-${Date.now()}`,
                clienteEmail: clienteInfo,
                tipoVenta: tipoVentaValue,
                items: items,
                total: total,
                fecha: orderId ? orders.find(o => o.id === orderId)?.fecha || new Date().toISOString() : new Date().toISOString(),
                creadaPor: user.email,
                modificadaPor: orderId ? user.email : undefined,
                fechaModificacion: orderId ? new Date().toISOString() : undefined
            };

            AppData.save('orders', orderData);
            resetOrderForm();

            // Actualizar la lista de órdenes
            const updatedOrders = AppData.load('orders');
            orders.length = 0;
            orders.push(...updatedOrders);

            updateUserFilter();
            renderOrderList();
            alert(orderId ? 'Orden actualizada exitosamente' : 'Orden creada exitosamente');
        });

        // Función para resetear el formulario
        function resetOrderForm() {
            orderForm.reset();
            document.getElementById('orderId').value = '';
            productSelection.querySelectorAll('.quantity-input').forEach(input => {
                input.disabled = true;
                input.value = 1;
            });
            orderTotal.textContent = '0';
            orderFormTitle.textContent = 'Crear Nueva Orden';
            orderSubmitBtn.textContent = 'Crear Orden';
            cancelEditBtn.style.display = 'none';
            clienteEmailGroup.style.display = 'block';
            clienteMostradorGroup.style.display = 'none';
            clienteEmail.required = true;
        }

        // Función para editar una orden
        function editOrder(orderId) {
            const order = orders.find(o => o.id === orderId);
            if (!order) {
                alert('Orden no encontrada');
                return;
            }

            // Llenar el formulario con los datos de la orden
            document.getElementById('orderId').value = order.id;
            tipoVenta.value = order.tipoVenta || 'cliente';

            if (order.tipoVenta === 'mostrador') {
                document.getElementById('clienteMostrador').value = order.clienteEmail;
                clienteEmailGroup.style.display = 'none';
                clienteMostradorGroup.style.display = 'block';
                clienteEmail.required = false;
            } else {
                clienteEmail.value = order.clienteEmail;
                clienteEmailGroup.style.display = 'block';
                clienteMostradorGroup.style.display = 'none';
                clienteEmail.required = true;
            }

            // Marcar productos seleccionados
            productSelection.querySelectorAll('input[type="checkbox"]').forEach(checkbox => {
                const productInOrder = order.items.find(item => item.id === checkbox.value);
                if (productInOrder) {
                    checkbox.checked = true;
                    const quantityInput = checkbox.closest('.product-selection-item').querySelector('.quantity-input');
                    quantityInput.disabled = false;
                    quantityInput.value = productInOrder.cantidad;
                } else {
                    checkbox.checked = false;
                    const quantityInput = checkbox.closest('.product-selection-item').querySelector('.quantity-input');
                    quantityInput.disabled = true;
                    quantityInput.value = 1;
                }
            });

            updateOrderTotal();
            orderFormTitle.textContent = `Editar Orden #${order.id}`;
            orderSubmitBtn.textContent = 'Actualizar Orden';
            cancelEditBtn.style.display = 'inline-block';
            orderForm.scrollIntoView({ behavior: 'smooth' });
        }

        // Evento para cancelar edición
        cancelEditBtn.addEventListener('click', resetOrderForm);

        // Función para actualizar el selector de usuarios
        function updateUserFilter() {
            const userEmails = new Set();
            orders.forEach(order => {
                if (order.tipoVenta !== 'mostrador') {
                    userEmails.add(order.clienteEmail);
                }
                if (order.creadaPor) userEmails.add(order.creadaPor);
            });

            userFilter.innerHTML = '<option value="">Todos los usuarios</option>';
            Array.from(userEmails).sort().forEach(email => {
                const option = document.createElement('option');
                option.value = email;
                option.textContent = email;
                userFilter.appendChild(option);
            });
        }

        function renderOrderList(filteredOrders = null) {
            const ordersToShow = filteredOrders || orders;

            if (ordersToShow.length === 0) {
                orderList.innerHTML = '<p style="text-align: center; color: #666; padding: 20px;">No se encontraron órdenes.</p>';
                return;
            }

            orderList.innerHTML = ordersToShow.map(order => `
                <div class="item-card">
                    <div>
                        <strong>Orden #${order.id}</strong>
                        ${order.tipoVenta === 'mostrador' ? '<span class="badge-mostrador">🏪 MOSTRADOR</span>' : ''}
                        <br>
                        <small>Fecha: ${new Date(order.fecha).toLocaleString()}</small><br>
                        <small>${order.tipoVenta === 'mostrador' ? 'Cliente' : 'Email'}: ${order.clienteEmail}</small>
                        ${order.creadaPor ? `<br><small>Creada por: ${order.creadaPor}</small>` : ''}
                        ${order.modificadaPor ? `<br><small>Modificada por: ${order.modificadaPor}</small>` : ''}
                        <div class="order-details">
                            <strong>Productos:</strong>
                            <ul>${order.items.map(item => `<li>${item.cantidad} x ${item.nombre} - $${(item.precio * item.cantidad).toLocaleString()}</li>`).join('')}</ul>
                            <strong>Total: $${order.total.toLocaleString()}</strong>
                        </div>
                    </div>
                    <div class="item-card-actions">
                        <button class="btn-export-single" data-id="${order.id}">📄 PDF</button>
                        <button class="btn-edit" data-id="${order.id}">✏️ Editar</button>
                        <button class="btn-delete" data-id="${order.id}">🗑️ Eliminar</button>
                    </div>
                </div>
            `).join('');

            // Agregar eventos a los botones
            orderList.querySelectorAll('.btn-export-single').forEach(btn => {
                btn.addEventListener('click', () => exportSingleOrderToPdf(btn.dataset.id));
            });

            orderList.querySelectorAll('.btn-edit').forEach(btn => {
                btn.addEventListener('click', () => editOrder(btn.dataset.id));
            });

            orderList.querySelectorAll('.btn-delete').forEach(btn => {
                btn.addEventListener('click', () => {
                    if (confirm('¿Está seguro de eliminar esta orden?')) {
                        AppData.delete('orders', btn.dataset.id);
                        const updatedOrders = AppData.load('orders');
                        orders.length = 0;
                        orders.push(...updatedOrders);
                        filterOrders();
                    }
                });
            });
        }

        function filterOrders() {
            const searchTerm = orderSearch.value.toLowerCase();
            const dateValue = dateFilter.value ? new Date(dateFilter.value) : null;
            const userValue = userFilter.value.toLowerCase();

            const allOrders = AppData.load('orders');
            const filtered = allOrders.filter(order => {
                const matchesSearch = !searchTerm ||
                    order.id.toLowerCase().includes(searchTerm) ||
                    order.clienteEmail.toLowerCase().includes(searchTerm) ||
                    (order.creadaPor && order.creadaPor.toLowerCase().includes(searchTerm)) ||
                    order.items.some(item => item.nombre.toLowerCase().includes(searchTerm));

                let matchesDate = true;
                if (dateValue) {
                    const orderDate = new Date(order.fecha);
                    matchesDate = orderDate.toDateString() === dateValue.toDateString();
                }

                const matchesUser = !userValue ||
                    order.clienteEmail.toLowerCase() === userValue ||
                    (order.creadaPor && order.creadaPor.toLowerCase() === userValue);

                return matchesSearch && matchesDate && matchesUser;
            });

            renderOrderList(filtered);
        }

        function exportSingleOrderToPdf(orderId) {
            const order = orders.find(o => o.id === orderId);
            if (!order) return;

            const { jsPDF } = window.jspdf;
            const doc = new jsPDF();

            doc.setFontSize(16);
            doc.text('SuperBurguer - Factura', 20, 20);
            doc.setFontSize(12);
            doc.text(`Orden #: ${order.id}`, 20, 30);
            doc.text(`${order.tipoVenta === 'mostrador' ? 'Cliente' : 'Email'}: ${order.clienteEmail}`, 20, 40);
            doc.text(`Fecha: ${new Date(order.fecha).toLocaleString()}`, 20, 50);

            const tableData = order.items.map(item => [
                item.nombre,
                item.cantidad.toString(),
                `$${item.precio.toLocaleString()}`,
                `$${(item.precio * item.cantidad).toLocaleString()}`
            ]);

            doc.autoTable({
                head: [['Producto', 'Cantidad', 'Precio Unit.', 'Subtotal']],
                body: tableData,
                startY: 60
            });

            const finalY = doc.lastAutoTable.finalY + 10;
            doc.text(`Total: $${order.total.toLocaleString()}`, 20, finalY);

            doc.save(`factura-${order.id}.pdf`);
        }

        // Eventos de búsqueda
        orderSearch.addEventListener('input', filterOrders);
        dateFilter.addEventListener('change', filterOrders);
        userFilter.addEventListener('change', filterOrders);
        clearFilters.addEventListener('click', function() {
            orderSearch.value = '';
            dateFilter.value = '';
            userFilter.value = '';
            renderOrderList();
        });

        // Exportar todas las órdenes
        document.getElementById('exportAllOrdersBtn').addEventListener('click', function() {
            const { jsPDF } = window.jspdf;
            const doc = new jsPDF();

            doc.setFontSize(16);
            doc.text('SuperBurguer - Reporte de Órdenes', 20, 20);

            const tableData = orders.map(order => [
                order.id,
                order.clienteEmail,
                new Date(order.fecha).toLocaleDateString(),
                `$${order.total.toLocaleString()}`
            ]);

            doc.autoTable({
                head: [['ID Orden', 'Cliente', 'Fecha', 'Total']],
                body: tableData,
                startY: 30
            });

            doc.save('reporte-ordenes-vendedor.pdf');
        });

        // Inicializar
        updateUserFilter();
        renderOrderList();
    }

    function loadInventory(container) {
        container.innerHTML = `
            <h3>Gestionar Inventario</h3>
            <div class="search-container">
                <input type="text" id="productSearch" class="search-input" placeholder="Buscar producto...">
                <select id="categoryFilter" class="search-filter">
                    <option value="">Todas las categorías</option>
                    <option value="Hamburguesas">Hamburguesas</option>
                    <option value="Acompañamientos">Acompañamientos</option>
                    <option value="Bebidas">Bebidas</option>
                </select>
                <button id="clearFilters" class="btn-filter">Limpiar</button>
            </div>
            <div id="inventoryList" class="item-list"></div>
        `;
        const inventoryList = document.getElementById('inventoryList');
        const productSearch = document.getElementById('productSearch');
        const categoryFilter = document.getElementById('categoryFilter');
        const clearFilters = document.getElementById('clearFilters');

        productSearch.addEventListener('input', () => {
            const searchTerm = productSearch.value.toLowerCase();
            const filteredProducts = AppData.load('products').filter(p => p.nombre.toLowerCase().includes(searchTerm));
            renderInventoryList(filteredProducts);
        });

        categoryFilter.addEventListener('change', () => {
            const selectedCategory = categoryFilter.value;
            const filteredProducts = AppData.load('products').filter(p => {
                return selectedCategory === '' || p.categoria === selectedCategory;
            });
            renderInventoryList(filteredProducts);
        });

        clearFilters.addEventListener('click', () => {
            productSearch.value = '';
            categoryFilter.value = '';
            renderInventoryList(AppData.load('products'));
        });

        function renderInventoryList(products) {
            inventoryList.innerHTML = products.map(p => `
                <div class="item-card">
                    <div class="item-card-info">
                        <img src="${p.imagen}" alt="${p.nombre}" class="item-image" onerror="this.onerror=null;this.src='data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';">
                        <div><strong>${p.nombre}</strong></div>
                    </div>
                    <div class="item-card-actions">
                        <label>Stock:</label>
                        <input type="number" class="stock-input" value="${p.stock}" data-id="${p.id}">
                    </div>
                </div>`).join('');

            inventoryList.querySelectorAll('.stock-input').forEach(input => {
                input.onchange = () => {
                    const productId = input.dataset.id;
                    const newStock = parseInt(input.value);
                    const product = AppData.load('products').find(p => p.id === productId);
                    if (product) {
                        product.stock = newStock;
                        AppData.save('products', product);
                    }
                };
            });
        }
        renderInventory();
    }

    function loadInventory(container) {
        container.innerHTML = `
            <h3>Gestionar Inventario</h3>
            <div class="action-bar">
                <div class="search-container">
                    <input type="text" id="productSearch" class="search-input" placeholder="Buscar producto...">
                    <select id="categoryFilter" class="search-filter">
                        <option value="">Todas las categorías</option>
                        <option value="Hamburguesas">Hamburguesas</option>
                        <option value="Acompañamientos">Acompañamientos</option>
                        <option value="Bebidas">Bebidas</option>
                    </select>
                    <button id="clearFilters" class="btn-filter">Limpiar</button>
                </div>
            </div>
            <div id="inventoryList" class="item-list"></div>
        `;
        
        const inventoryList = document.getElementById('inventoryList');
        const productSearch = document.getElementById('productSearch');
        const categoryFilter = document.getElementById('categoryFilter');
        const clearFilters = document.getElementById('clearFilters');

        function renderInventory(filteredProducts = null) {
            const products = filteredProducts || AppData.load('products');
            inventoryList.innerHTML = products.map(p => `
                <div class="item-card">
                    <div class="item-card-info">
                        <img src="${p.imagen}" alt="${p.nombre}" class="item-image" onerror="this.onerror=null;this.src='data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';">
                        <div>
                            <strong>${p.nombre}</strong><br>
                            <small>${p.categoria} - $${p.precio.toLocaleString()}</small><br>
                            <small class="stock-status ${getStockStatusClass(p.stock)}">${getStockStatus(p.stock)}</small>
                        </div>
                    </div>
                    <div class="item-card-actions">
                        <label>Stock:</label>
                        <input type="number" class="stock-input" value="${p.stock}" data-id="${p.id}" min="0">
                    </div>
                </div>`).join('');

            inventoryList.querySelectorAll('.stock-input').forEach(input => {
                input.onchange = () => {
                    const productId = input.dataset.id;
                    const newStock = parseInt(input.value);
                    const allProducts = AppData.load('products');
                    const product = allProducts.find(p => p.id === productId);
                    if (product) {
                        product.stock = newStock;
                        AppData.save('products', product);
                        // Actualizar el estado visual del stock
                        const stockStatus = input.closest('.item-card').querySelector('.stock-status');
                        stockStatus.textContent = getStockStatus(newStock);
                        stockStatus.className = `stock-status ${getStockStatusClass(newStock)}`;
                    }
                };
            });
        }

        function getStockStatus(stock) {
            if (stock === 0) return 'AGOTADO';
            if (stock <= 5) return 'STOCK CRÍTICO';
            if (stock <= 15) return 'STOCK BAJO';
            if (stock <= 30) return 'STOCK MEDIO';
            return 'STOCK ALTO';
        }

        function getStockStatusClass(stock) {
            if (stock === 0) return 'status-critical';
            if (stock <= 5) return 'status-critical';
            if (stock <= 15) return 'status-warning';
            if (stock <= 30) return 'status-medium';
            return 'status-good';
        }

        function filterInventory() {
            const searchTerm = productSearch.value.toLowerCase();
            const category = categoryFilter.value;
            
            const allProducts = AppData.load('products');
            const filtered = allProducts.filter(product => {
                const matchesSearch = !searchTerm || 
                                    product.nombre.toLowerCase().includes(searchTerm) ||
                                    product.categoria.toLowerCase().includes(searchTerm);
                const matchesCategory = !category || product.categoria === category;
                return matchesSearch && matchesCategory;
            });
            
            renderInventory(filtered);
        }

        productSearch.addEventListener('input', filterInventory);
        categoryFilter.addEventListener('change', filterInventory);
        clearFilters.addEventListener('click', function() {
            productSearch.value = '';
            categoryFilter.value = '';
            renderInventory();
        });

        renderInventory();
    }

    document.getElementById('logoutBtn').addEventListener('click', () => {
        localStorage.removeItem('user');
        window.location.href = 'index.html';
    });

    // Carga inicial
    loadView('dashboard', 'Dashboard');
});
