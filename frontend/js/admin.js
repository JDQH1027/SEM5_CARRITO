// --- INTEGRACIÓN CORRECTA PARA ADMIN ---
// CRUD completo para productos, órdenes y usuarios, y navegación funcional

document.addEventListener('DOMContentLoaded', () => {
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user || user.role !== 'admin') {
        alert('Acceso denegado.');
        window.location.href = 'index.html';
        return;
    }

    const mainContent = document.getElementById('main-content');

    // --- Lógica de Datos (Serverless) ---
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
        const viewLoaders = {
            'dashboard': loadDashboard,
            'productos': loadProducts,
            'ordenes': loadOrders,
            'usuarios': loadUsers,
            'inventario': loadInventory
        };
        viewLoaders[view]?.(viewContainer);
    }

    // --- Vistas del Admin ---
    function loadDashboard(container) {
        const orders = AppData.load('orders');
        const products = AppData.load('products');
        const users = AppData.load('users');
        const totalSales = orders.reduce((sum, order) => sum + (order.total || 0), 0);

        container.innerHTML = `
            <div class="dashboard-layout">
                <div class="summary-card">
                    <h3>Ganancias</h3>
                    <p class="value">$${totalSales.toLocaleString()}</p>
                </div>
                <div class="summary-card">
                    <h3>Órdenes</h3>
                    <p class="value">${orders.length}</p>
                </div>
                <div class="summary-card">
                    <h3>Productos</h3>
                    <p class="value">${products.length}</p>
                </div>
                <div class="summary-card">
                    <h3>Usuarios</h3>
                    <p class="value">${users.length}</p>
                </div>
                <div class="chart-container large">
                    <h3>Ventas Mensuales</h3>
                    <canvas id="salesBarChart"></canvas>
                </div>
                <div class="chart-container large">
                    <h3>Productos por Categoría</h3>
                    <canvas id="categoryDoughnutChart"></canvas>
                </div>
                <div class="chart-container full">
                    <h3>Tendencia de Órdenes</h3>
                    <canvas id="ordersLineChart"></canvas>
                </div>
            </div>`;

        // Gráfico de Barras: Ventas por Mes
        const salesByMonth = orders.reduce((acc, order) => {
            const month = new Date(order.fecha).toLocaleString('es-ES', { month: 'short' });
            acc[month] = (acc[month] || 0) + order.total;
            return acc;
        }, {});
        new Chart(document.getElementById('salesBarChart'), {
            type: 'bar',
            data: {
                labels: Object.keys(salesByMonth).length ? Object.keys(salesByMonth) : ['Sin Datos'],
                datasets: [{ label: 'Ventas', data: Object.values(salesByMonth), backgroundColor: '#2c3e50' }]
            }
        });

        // Gráfico de Dona: Productos por Categoría
        const productsByCategory = products.reduce((acc, product) => {
            acc[product.categoria] = (acc[product.categoria] || 0) + 1;
            return acc;
        }, {});
        new Chart(document.getElementById('categoryDoughnutChart'), {
            type: 'doughnut',
            data: {
                labels: Object.keys(productsByCategory),
                datasets: [{ data: Object.values(productsByCategory), backgroundColor: ['#e67e22', '#3498db', '#2ecc71', '#f1c40f', '#9b59b6'] }]
            }
        });

        // Gráfico de Línea: Órdenes por Día
        const ordersByDay = orders.reduce((acc, order) => {
            const day = new Date(order.fecha).toLocaleDateString('es-ES');
            acc[day] = (acc[day] || 0) + 1;
            return acc;
        }, {});
        new Chart(document.getElementById('ordersLineChart'), {
            type: 'line',
            data: {
                labels: Object.keys(ordersByDay).length ? Object.keys(ordersByDay) : ['Sin Datos'],
                datasets: [{
                    label: 'Nº de Órdenes',
                    data: Object.values(ordersByDay),
                    fill: true,
                    borderColor: '#e67e22',
                    backgroundColor: 'rgba(230, 126, 34, 0.1)',
                    tension: 0.2
                }]
            }
        });
    }

    function loadProducts(container) {
        container.innerHTML = `
            <div class="card form-container">
                <h3 id="formTitle">Añadir Producto</h3>
                <form id="productForm" class="form-block">
                    <input type="hidden" id="prodId">
                    <div class="form-group">
                        <label for="prodNombre">Nombre del Producto</label>
                        <input type="text" id="prodNombre" required>
                    </div>
                    <div class="form-group">
                        <label for="prodCategoria">Categoría</label>
                        <select id="prodCategoria" required>
                            <option value="">Seleccionar categoría</option>
                            <option value="Hamburguesas">Hamburguesas</option>
                            <option value="Acompañamientos">Acompañamientos</option>
                            <option value="Bebidas">Bebidas</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label for="prodPrecio">Precio</label>
                        <input type="number" id="prodPrecio" required min="0" step="0.01">
                    </div>
                    <div class="form-group">
                        <label for="prodStock">Stock</label>
                        <input type="number" id="prodStock" required min="0">
                    </div>
                    <div class="form-group">
                        <label for="prodImagen">Imagen</label>
                        <input type="file" id="prodImagen" accept="image/*">
                        <input type="hidden" id="prodImagenBase64">
                    </div>
                    <button type="submit" id="saveBtn">Guardar Producto</button>
                </form>
            </div>
            <h3>Gestionar Productos</h3>
            <div class="action-bar">
                <button id="exportPdfBtn" class="btn-new">Exportar PDF</button>
                <div class="search-container">
                    <input type="text" id="productSearch" class="search-input" placeholder="Buscar por nombre...">
                    <select id="categoryFilter" class="search-filter">
                        <option value="">Todas las categorías</option>
                        <option value="Hamburguesas">Hamburguesas</option>
                        <option value="Acompañamientos">Acompañamientos</option>
                        <option value="Bebidas">Bebidas</option>
                    </select>
                    <button id="clearFilters" class="btn-filter">Limpiar</button>
                </div>
            </div>
            <div id="productList" class="item-list"></div>`;

        const form = document.getElementById('productForm');
        const productList = document.getElementById('productList');
        const formTitle = document.getElementById('formTitle');
        const saveBtn = document.getElementById('saveBtn');

        document.getElementById('prodImagen').addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onloadend = () => {
                document.getElementById('prodImagenBase64').value = reader.result;
            };
            reader.readAsDataURL(file);
        });

        function populateFormForEdit(id) {
            const products = AppData.load('products');
            const product = products.find(p => p.id === id);
            if (!product) return;
            form.prodId.value = product.id;
            form.prodNombre.value = product.nombre;
            form.prodCategoria.value = product.categoria;
            form.prodPrecio.value = product.precio;
            form.prodStock.value = product.stock;
            form.prodImagenBase64.value = product.imagen;
            formTitle.textContent = 'Editar Producto';
            saveBtn.textContent = 'Actualizar Producto';
            form.scrollIntoView({ behavior: 'smooth' });
        }

        function renderProducts(filteredProducts = null) {
            const productsToShow = filteredProducts || AppData.load('products');
            productList.innerHTML = productsToShow.map(p => `
                <div class="item-card">
                    <div class="item-card-info">
                        <img src="${p.imagen}" alt="${p.nombre}" class="item-image" onerror="this.onerror=null;this.src='data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';">
                        <div><strong>${p.nombre}</strong><br><small>${p.categoria} - $${p.precio.toLocaleString()}</small><br><small>Stock: ${p.stock}</small></div>
                    </div>
                    <div class="item-card-actions">
                        <button class="btn-export-single" data-id="${p.id}">📄 PDF</button>
                        <button class="btn-edit" data-id="${p.id}">✏️ Editar</button>
                        <button class="btn-delete" data-id="${p.id}">🗑️ Eliminar</button>
                    </div>
                </div>`).join('');
            
            productList.querySelectorAll('.btn-edit').forEach(btn => {
                btn.onclick = () => populateFormForEdit(btn.dataset.id);
            });
            
            productList.querySelectorAll('.btn-delete').forEach(btn => {
                btn.onclick = () => {
                    if (confirm('¿Está seguro de eliminar este producto?')) { 
                        AppData.delete('products', btn.dataset.id);
                        // Aplicar filtros actuales después de eliminar
                        filterProducts();
                    }
                };
            });
            
            // Agregar eventos para exportar PDF individual
            productList.querySelectorAll('.btn-export-single').forEach(btn => {
                btn.onclick = () => exportProductToPDF(btn.dataset.id);
            });
        }

        form.onsubmit = (e) => {
            e.preventDefault();
            const productData = {
                id: form.prodId.value || `prod-${Date.now()}`,
                nombre: form.prodNombre.value,
                categoria: form.prodCategoria.value,
                precio: parseFloat(form.prodPrecio.value),
                stock: parseInt(form.prodStock.value),
                imagen: form.prodImagenBase64.value || 'https://via.placeholder.com/150'
            };
            AppData.save('products', productData);
            form.reset();
            document.getElementById('prodId').value = '';
            formTitle.textContent = 'Añadir Producto';
            saveBtn.textContent = 'Guardar Producto';
            
            // Aplicar filtros actuales después de guardar
            if (productSearch.value || categoryFilter.value) {
                filterProducts();
            } else {
                renderProducts();
            }
        };

        document.getElementById('exportPdfBtn').onclick = () => {
            const { jsPDF } = window.jspdf;
            const doc = new jsPDF();
            const products = AppData.load('products');
            doc.autoTable({
                head: [['Nombre', 'Categoría', 'Precio', 'Stock']],
                body: products.map(p => [p.nombre, p.categoria, `$${p.precio}`, p.stock]),
            });
            doc.save('reporte-productos.pdf');
        };
        
        // Función para exportar un producto individual a PDF
        function exportProductToPDF(productId) {
            const products = AppData.load('products');
            const product = products.find(p => p.id === productId);
            
            if (!product) {
                alert('Producto no encontrado');
                return;
            }
            
            const { jsPDF } = window.jspdf;
            const doc = new jsPDF();
            
            // Configurar el documento
            doc.setFontSize(18);
            doc.setTextColor(230, 126, 34); // Color naranja del tema
            doc.text('SuperBurguer', 20, 20);
            
            doc.setFontSize(14);
            doc.setTextColor(0, 0, 0);
            doc.text('Ficha Técnica del Producto', 20, 30);
            
            // Línea separadora
            doc.setLineWidth(0.5);
            doc.line(20, 35, 190, 35);
            
            // Información básica del producto
            let yPosition = 50;
            doc.setFontSize(12);
            doc.setFont(undefined, 'bold');
            doc.text('INFORMACIÓN GENERAL', 20, yPosition);
            
            yPosition += 10;
            doc.setFont(undefined, 'normal');
            doc.text(`ID del Producto: ${product.id}`, 25, yPosition);
            
            yPosition += 8;
            doc.text(`Nombre: ${product.nombre}`, 25, yPosition);
            
            yPosition += 8;
            doc.text(`Categoría: ${product.categoria}`, 25, yPosition);
            
            yPosition += 8;
            doc.text(`Precio: $${product.precio.toLocaleString()} COP`, 25, yPosition);
            
            yPosition += 8;
            doc.text(`Stock Disponible: ${product.stock} unidades`, 25, yPosition);
            
            // Información financiera
            yPosition += 20;
            doc.setFont(undefined, 'bold');
            doc.text('INFORMACIÓN FINANCIERA', 20, yPosition);
            
            yPosition += 10;
            doc.setFont(undefined, 'normal');
            const valorInventario = product.precio * product.stock;
            doc.text(`Valor Total en Inventario: $${valorInventario.toLocaleString()} COP`, 25, yPosition);
            
            yPosition += 8;
            const iva = product.precio * 0.19;
            doc.text(`IVA (19%): $${iva.toLocaleString()} COP`, 25, yPosition);
            
            yPosition += 8;
            const precioConIva = product.precio + iva;
            doc.text(`Precio con IVA: $${precioConIva.toLocaleString()} COP`, 25, yPosition);
            
            // Estado del inventario
            yPosition += 20;
            doc.setFont(undefined, 'bold');
            doc.text('ESTADO DEL INVENTARIO', 20, yPosition);
            
            yPosition += 10;
            doc.setFont(undefined, 'normal');
            let estadoInventario = '';
            let colorEstado = [0, 0, 0];
            
            if (product.stock === 0) {
                estadoInventario = 'AGOTADO';
                colorEstado = [192, 57, 43]; // Rojo
            } else if (product.stock <= 10) {
                estadoInventario = 'STOCK BAJO';
                colorEstado = [230, 126, 34]; // Naranja
            } else if (product.stock <= 25) {
                estadoInventario = 'STOCK MEDIO';
                colorEstado = [241, 196, 15]; // Amarillo
            } else {
                estadoInventario = 'STOCK ALTO';
                colorEstado = [39, 174, 96]; // Verde
            }
            
            doc.setTextColor(colorEstado[0], colorEstado[1], colorEstado[2]);
            doc.text(`Estado: ${estadoInventario}`, 25, yPosition);
            doc.setTextColor(0, 0, 0);
            
            // Calcular ventas potenciales
            yPosition += 20;
            doc.setFont(undefined, 'bold');
            doc.text('PROYECCIONES', 20, yPosition);
            
            yPosition += 10;
            doc.setFont(undefined, 'normal');
            const ventaCompleta = product.stock * product.precio;
            doc.text(`Ingreso por venta total del stock: $${ventaCompleta.toLocaleString()} COP`, 25, yPosition);
            
            yPosition += 8;
            const ventaSemanal = Math.ceil(product.stock / 4) * product.precio;
            doc.text(`Ingreso estimado semanal (25% del stock): $${ventaSemanal.toLocaleString()} COP`, 25, yPosition);
            
            // Información adicional
            yPosition += 20;
            doc.setFont(undefined, 'bold');
            doc.text('INFORMACIÓN ADICIONAL', 20, yPosition);
            
            yPosition += 10;
            doc.setFont(undefined, 'normal');
            doc.text(`Fecha de generación: ${new Date().toLocaleDateString('es-ES')}`, 25, yPosition);
            
            yPosition += 8;
            doc.text(`Hora: ${new Date().toLocaleTimeString('es-ES')}`, 25, yPosition);
            
            yPosition += 8;
            doc.text(`Generado por: ${user.email}`, 25, yPosition);
            
            // Nota sobre la imagen
            if (product.imagen && product.imagen !== 'https://via.placeholder.com/150') {
                yPosition += 15;
                doc.setFontSize(10);
                doc.setTextColor(100, 100, 100);
                doc.text('Nota: La imagen del producto está disponible en el sistema digital.', 25, yPosition);
            }
            
            // Pie de página
            doc.setFontSize(8);
            doc.setTextColor(150, 150, 150);
            doc.text('SuperBurguer - Sistema de Gestión de Productos', 20, 280);
            doc.text(`Documento generado automáticamente - ${new Date().toISOString()}`, 20, 285);
            
            // Guardar el PDF
            const fileName = `producto-${product.nombre.replace(/[^a-zA-Z0-9]/g, '_')}-${Date.now()}.pdf`;
            doc.save(fileName);
        }
        
        // Eventos de búsqueda y filtros
        const productSearch = document.getElementById('productSearch');
        const categoryFilter = document.getElementById('categoryFilter');
        const clearFilters = document.getElementById('clearFilters');
        
        function filterProducts() {
            const searchTerm = productSearch.value.toLowerCase();
            const category = categoryFilter.value;
            
            const allProducts = AppData.load('products');
            const filtered = allProducts.filter(product => {
                const matchesSearch = !searchTerm || 
                                    product.nombre.toLowerCase().includes(searchTerm) || 
                                    product.id.toLowerCase().includes(searchTerm) ||
                                    product.categoria.toLowerCase().includes(searchTerm);
                const matchesCategory = !category || product.categoria === category;
                return matchesSearch && matchesCategory;
            });
            
            renderProducts(filtered);
            
            // Mostrar contador de resultados
            const resultCount = document.getElementById('resultCount') || document.createElement('div');
            if (!document.getElementById('resultCount')) {
                resultCount.id = 'resultCount';
                resultCount.style.marginBottom = '10px';
                resultCount.style.fontStyle = 'italic';
                productList.parentNode.insertBefore(resultCount, productList);
            }
            resultCount.textContent = `Mostrando ${filtered.length} de ${allProducts.length} productos`;
        }
        
        productSearch.addEventListener('input', filterProducts);
        categoryFilter.addEventListener('change', filterProducts);
        clearFilters.addEventListener('click', function() {
            productSearch.value = '';
            categoryFilter.value = '';
            renderProducts();
            document.getElementById('resultCount')?.remove();
        });
        
        // Renderizar todos los productos inicialmente
        renderProducts(AppData.load('products'));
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
                    ${product.nombre} - $${product.precio}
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
            
            // Actualizar el selector de usuarios
            updateUserFilter();
            
            renderOrders();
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
            
            // Actualizar total
            updateOrderTotal();
            
            // Cambiar texto del formulario
            orderFormTitle.textContent = `Editar Orden #${order.id}`;
            orderSubmitBtn.textContent = 'Actualizar Orden';
            cancelEditBtn.style.display = 'inline-block';
            
            // Scroll al formulario
            orderForm.scrollIntoView({ behavior: 'smooth' });
        }
        
        // Evento para cancelar edición
        cancelEditBtn.addEventListener('click', resetOrderForm);
        
        // Función para actualizar el selector de usuarios
        function updateUserFilter() {
            const userFilter = document.getElementById('userFilter');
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
        
        // Poblar selector de usuarios (clientes y creadores)
        updateUserFilter();
        
        // Función para renderizar órdenes filtradas
        function renderOrders(filteredOrders = null) {
            const ordersToShow = filteredOrders || orders;
            
            if (ordersToShow.length === 0) {
                orderList.innerHTML = '<p style="text-align: center; color: #666; padding: 20px;">No se encontraron órdenes con esos filtros.</p>';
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
            
            // Mostrar contador de resultados
            const resultCount = document.getElementById('orderResultCount') || document.createElement('div');
            if (!document.getElementById('orderResultCount')) {
                resultCount.id = 'orderResultCount';
                resultCount.style.marginBottom = '10px';
                resultCount.style.fontStyle = 'italic';
                resultCount.style.color = '#666';
                orderList.parentNode.insertBefore(resultCount, orderList);
            }
            resultCount.textContent = `Mostrando ${ordersToShow.length} de ${orders.length} órdenes`;
            
            // Añadir eventos a los botones
            document.querySelectorAll('.btn-export-single').forEach(btn => {
                btn.addEventListener('click', () => {
                    const orderId = btn.dataset.id;
                    const order = orders.find(o => o.id === orderId);
                    if (!order) return;
                    
                    const { jsPDF } = window.jspdf;
                    const doc = new jsPDF();
                    
                    doc.setFontSize(16);
                    doc.text('SuperBurguer - Factura', 20, 20);
                    doc.setFontSize(12);
                    doc.text(`Orden #: ${order.id}`, 20, 30);
                    doc.text(`Cliente: ${order.clienteEmail}`, 20, 40);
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
                });
            });
            
            document.querySelectorAll('.btn-edit').forEach(btn => {
                btn.addEventListener('click', () => {
                    editOrder(btn.dataset.id);
                });
            });
            
            document.querySelectorAll('.btn-delete').forEach(btn => {
                btn.addEventListener('click', () => {
                    if (confirm('¿Está seguro de eliminar esta orden?')) {
                        AppData.delete('orders', btn.dataset.id);
                        // Recargar órdenes y aplicar filtros actuales
                        const updatedOrders = AppData.load('orders');
                        // Actualizar la variable orders local
                        orders.length = 0;
                        orders.push(...updatedOrders);
                        // Aplicar filtros actuales
                        filterOrders();
                    }
                });
            });
        }
        
        // Renderizar todas las órdenes inicialmente
        renderOrders(orders);
        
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
            
            doc.save('reporte-ordenes.pdf');
        });
        
        // Eventos de búsqueda
        const orderSearch = document.getElementById('orderSearch');
        const dateFilter = document.getElementById('dateFilter');
        const clearFilters = document.getElementById('clearFilters');
        
        function filterOrders() {
            const searchTerm = orderSearch.value.toLowerCase();
            const dateValue = dateFilter.value ? new Date(dateFilter.value) : null;
            const userValue = userFilter.value.toLowerCase();
            
            const allOrders = AppData.load('orders');
            const filtered = allOrders.filter(order => {
                // Filtro por texto (ID, cliente, productos)
                const matchesSearch = !searchTerm || 
                                    order.id.toLowerCase().includes(searchTerm) ||
                                    order.clienteEmail.toLowerCase().includes(searchTerm) ||
                                    (order.creadaPor && order.creadaPor.toLowerCase().includes(searchTerm)) ||
                                    order.items.some(item => item.nombre.toLowerCase().includes(searchTerm));
                
                // Filtro por fecha
                let matchesDate = true;
                if (dateValue) {
                    const orderDate = new Date(order.fecha);
                    matchesDate = orderDate.toDateString() === dateValue.toDateString();
                }
                
                // Filtro por usuario
                const matchesUser = !userValue || 
                                  order.clienteEmail.toLowerCase() === userValue ||
                                  (order.creadaPor && order.creadaPor.toLowerCase() === userValue);
                
                return matchesSearch && matchesDate && matchesUser;
            });
            
            renderOrders(filtered);
        }
        
        orderSearch.addEventListener('input', filterOrders);
        dateFilter.addEventListener('change', filterOrders);
        userFilter.addEventListener('change', filterOrders);
        clearFilters.addEventListener('click', function() {
            orderSearch.value = '';
            dateFilter.value = '';
            userFilter.value = '';
            renderOrders();
            document.getElementById('orderResultCount')?.remove();
        });
    }

    function loadUsers(container) {
        container.innerHTML = `
            <div class="card form-container">
                <h3 id="userFormTitle">Añadir Usuario</h3>
                <form id="userForm" class="form-block">
                    <input type="hidden" id="userId">
                    <div class="form-group"><label for="userEmail">Email</label><input type="email" id="userEmail" required></div>
                    <div class="form-group"><label for="userPassword">Contraseña</label><input type="password" id="userPassword" required></div>
                    <div class="form-group">
                        <label for="userRole">Rol</label>
                        <select id="userRole" required>
                            <option value="cliente">Cliente</option>
                            <option value="vendedor">Vendedor</option>
                            <option value="admin">Admin</option>
                        </select>
                    </div>
                    <button type="submit" id="userSaveBtn">Guardar Usuario</button>
                </form>
            </div>
            <h3>Usuarios Registrados</h3>
            <div id="userList" class="item-list"></div>`;

        const userList = document.getElementById('userList');
        const form = document.getElementById('userForm');
        const formTitle = document.getElementById('userFormTitle');
        const saveBtn = document.getElementById('userSaveBtn');

        function populateUserForm(id) {
            const userToEdit = AppData.load('users').find(u => u.id === id);
            if (!userToEdit) return;
            form.userId.value = userToEdit.id;
            form.userEmail.value = userToEdit.email;
            form.userPassword.value = userToEdit.password;
            form.userRole.value = userToEdit.role;
            formTitle.textContent = 'Editar Usuario';
            saveBtn.textContent = 'Actualizar Usuario';
            form.scrollIntoView({ behavior: 'smooth' });
        }

        form.onsubmit = (e) => {
            e.preventDefault();
            const userData = {
                id: form.userId.value || `user-${Date.now()}`,
                email: form.userEmail.value,
                password: form.userPassword.value,
                role: form.userRole.value
            };
            AppData.save('users', userData);
            form.reset();
            form.userId.value = '';
            formTitle.textContent = 'Añadir Usuario';
            saveBtn.textContent = 'Guardar Usuario';
            renderUsers();
        };

        function renderUsers() {
            const users = AppData.load('users');
            userList.innerHTML = users.map(u => `
                <div class="item-card">
                    <div class="item-card-info">
                        <div class="user-details">
                            <strong>${u.email}</strong><br>
                            <small>ID: ${u.id}</small><br>
                            <small>Pass: <strong>${u.password}</strong></small>
                        </div>
                    </div>
                    <div class="item-card-actions">
                        <button class="btn-edit" data-id="${u.id}" ${u.id === user.id ? 'disabled' : ''}>Editar</button>
                        <select class="role-select" data-id="${u.id}" ${u.id === user.id ? 'disabled' : ''}>
                            <option value="admin" ${u.role === 'admin' ? 'selected' : ''}>Admin</option>
                            <option value="vendedor" ${u.role === 'vendedor' ? 'selected' : ''}>Vendedor</option>
                            <option value="cliente" ${u.role === 'cliente' ? 'selected' : ''}>Cliente</option>
                        </select>
                        <button class="btn-delete" data-id="${u.id}" ${u.id === user.id ? 'disabled' : ''}>Eliminar</button>
                    </div>
                </div>`).join('');

            userList.querySelectorAll('.btn-edit').forEach(btn => {
                btn.onclick = () => populateUserForm(btn.dataset.id);
            });

            userList.querySelectorAll('.role-select').forEach(select => {
                select.onchange = () => {
                    const userId = select.dataset.id;
                    const newRole = select.value;
                    const allUsers = AppData.load('users');
                    const userToUpdate = allUsers.find(us => us.id === userId);
                    if (userToUpdate) {
                        userToUpdate.role = newRole;
                        AppData.save('users', userToUpdate);
                    }
                };
            });

            userList.querySelectorAll('.btn-delete').forEach(btn => {
                btn.onclick = () => {
                    if (confirm('¿Seguro que quieres eliminar este usuario?')) {
                        AppData.delete('users', btn.dataset.id);
                        renderUsers();
                    }
                };
            });
        }
        renderUsers();
    }

    function loadInventory(container) {
        container.innerHTML = `<h3>Gestionar Inventario</h3><div id="inventoryList" class="item-list"></div>`;
        const inventoryList = document.getElementById('inventoryList');

        function renderInventory() {
            const products = AppData.load('products');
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

    document.getElementById('logoutBtn').addEventListener('click', () => {
        localStorage.removeItem('user');
        window.location.href = 'index.html';
    });

    loadView('dashboard', 'Dashboard');
});