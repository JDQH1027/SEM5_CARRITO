document.addEventListener('DOMContentLoaded', function() {
    console.log("Cliente JS loaded");
    
    // *** VERIFICACIÓN DE SESIÓN ***
    let user;
    try {
        user = JSON.parse(localStorage.getItem('user') || 'null');
        if (!user) {
            console.error("No hay sesión activa");
            alert("No hay sesión activa");
            window.location.href = 'index.html';
            return;
        }
        
        if (user.role !== 'cliente') {
            console.error("Rol incorrecto:", user.role);
            alert("No tienes permiso para acceder");
            window.location.href = 'index.html';
            return;
        }
        
        console.log("Sesión válida:", user);
    } catch (e) {
        console.error("Error de sesión:", e);
        alert("Error al verificar sesión");
        window.location.href = 'index.html';
        return;
    }
    
    // *** SISTEMA DE DATOS MEJORADO ***
    const AppData = {
        // Datos predefinidos
        defaultData: {
            products: [
                { 
                    id: "prod-01", 
                    nombre: "Hamburguesa Clásica", 
                    categoria: "Hamburguesas", 
                    precio: 15000, 
                    stock: 50, 
                    imagen: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&h=400&fit=crop" 
                },
                { 
                    id: "prod-02", 
                    nombre: "Papas Fritas", 
                    categoria: "Acompañamientos", 
                    precio: 5000, 
                    stock: 100, 
                    imagen: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=400&h=400&fit=crop" 
                },
                { 
                    id: "prod-03", 
                    nombre: "Hamburguesa BBQ", 
                    categoria: "Hamburguesas", 
                    precio: 18000, 
                    stock: 30, 
                    imagen: "https://images.unsplash.com/photo-1571091718767-18b5b1457add?w=400&h=400&fit=crop" 
                },
                { 
                    id: "prod-04", 
                    nombre: "Coca Cola", 
                    categoria: "Bebidas", 
                    precio: 3000, 
                    stock: 80, 
                    imagen: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=400&fit=crop" 
                },
                { 
                    id: "prod-05", 
                    nombre: "Hamburguesa Vegetariana", 
                    categoria: "Hamburguesas", 
                    precio: 16000, 
                    stock: 25, 
                    imagen: "https://images.unsplash.com/photo-1520072959219-c595dc870360?w=400&h=400&fit=crop" 
                },
                { 
                    id: "prod-06", 
                    nombre: "Aros de Cebolla", 
                    categoria: "Acompañamientos", 
                    precio: 6000, 
                    stock: 40, 
                    imagen: "https://images.unsplash.com/photo-1639024471283-03518883512d?w=400&h=400&fit=crop" 
                },
                { 
                    id: "prod-07", 
                    nombre: "Agua Mineral", 
                    categoria: "Bebidas", 
                    precio: 2000, 
                    stock: 100, 
                    imagen: "https://images.unsplash.com/photo-1523362628745-0c100150b504?w=400&h=400&fit=crop" 
                },
                { 
                    id: "prod-08", 
                    nombre: "Hamburguesa Doble Carne", 
                    categoria: "Hamburguesas", 
                    precio: 22000, 
                    stock: 20, 
                    imagen: "https://images.unsplash.com/photo-1572802419224-296b0aeee0d9?w=400&h=400&fit=crop" 
                }
            ]
        },
        
        // Cargar datos
        load: function(key) {
            try {
                // Cargar datos guardados
                const stored = JSON.parse(localStorage.getItem(key) || '[]');
                
                // Si es la primera carga de productos, inicializar con valores predeterminados
                if (key === 'products' && stored.length === 0) {
                    return this.defaultData.products;
                }
                
                return stored;
            } catch (e) {
                console.error(`Error cargando ${key}:`, e);
                return key === 'products' ? this.defaultData.products : [];
            }
        },
        
        // Guardar datos
        save: function(key, data) {
            try {
                const stored = JSON.parse(localStorage.getItem(key) || '[]');
                const index = stored.findIndex(item => item.id === data.id);
                
                if (index >= 0) {
                    stored[index] = data;
                } else {
                    stored.push(data);
                }
                
                localStorage.setItem(key, JSON.stringify(stored));
                return true;
            } catch (e) {
                console.error(`Error guardando ${key}:`, e);
                return false;
            }
        },
        
        // Añadir funcionalidad para eliminar
        delete: function(key, id) {
            try {
                const stored = JSON.parse(localStorage.getItem(key) || '[]');
                const filtered = stored.filter(item => item.id !== id);
                localStorage.setItem(key, JSON.stringify(filtered));
                return true;
            } catch (e) {
                console.error(`Error eliminando ${key}:`, e);
                return false;
            }
        }
    };
    
    // *** ELEMENTOS DEL DOM ***
    const mainContent = document.getElementById('main-content');
    const logoutBtn = document.getElementById('logoutBtn');
    
    // *** EVENTOS PRINCIPALES ***
    // Navegación
    document.querySelectorAll('.sidebar-nav a').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            document.querySelectorAll('.sidebar-nav a').forEach(l => l.classList.remove('active'));
            this.classList.add('active');
            loadView(this.dataset.view);
        });
    });
    
    // Cerrar sesión
    logoutBtn.addEventListener('click', function() {
        localStorage.removeItem('user');
        window.location.href = 'index.html';
    });
    
    // *** VISTAS MEJORADAS ***
    // Cargar vista
    function loadView(view) {
        console.log("Cargando vista:", view);
        
        mainContent.innerHTML = `
            <header class="main-header">
                <h1>${view === 'tienda' ? 'Tienda' : (view === 'ordenes' ? 'Mis Órdenes' : 'Dashboard')}</h1>
                <div class="user-info">Usuario: <strong>${user.email}</strong></div>
            </header>
            <div id="view-container" class="view-container"></div>
        `;
        
        const container = document.getElementById('view-container');
        
        if (view === 'tienda') {
            loadStoreView(container);
        } else if (view === 'ordenes') {
            loadOrdersView(container);
        } else if (view === 'dashboard') {
            // Usar la función de dashboard que definimos en client.html
            if (typeof window.loadClientDashboard === 'function') {
                window.loadClientDashboard(container, user);
            } else {
                container.innerHTML = '<div class="card"><p>Dashboard no disponible.</p></div>';
            }
        }
    }
    
    // Vista de Tienda con funcionalidades mejoradas estilo Amazon
    function loadStoreView(container) {
        // Estructura básica con buscador
        container.innerHTML = `
            <div class="search-container">
                <input type="text" id="productSearch" class="search-input" placeholder="Buscar productos...">
                <select id="categoryFilter" class="search-filter">
                    <option value="">Todas las categorías</option>
                    <option value="Hamburguesas">Hamburguesas</option>
                    <option value="Acompañamientos">Acompañamientos</option>
                    <option value="Bebidas">Bebidas</option>
                </select>
                <select id="sortFilter" class="search-filter">
                    <option value="">Ordenar por</option>
                    <option value="name-asc">Nombre A-Z</option>
                    <option value="name-desc">Nombre Z-A</option>
                    <option value="price-asc">Precio menor a mayor</option>
                    <option value="price-desc">Precio mayor a menor</option>
                </select>
            </div>
            <div class="store-layout">
                <div class="products-section">
                    <div class="store-grid" id="productGrid"></div>
                </div>
                <div class="cart-sidebar">
                    <div class="cart-section">
                        <div class="cart-header">
                            <h3>Mi Carrito</h3>
                            <span class="cart-count" id="cartCount">0</span>
                        </div>
                        <div class="cart-body" id="cartItems">
                            <div class="empty-cart">
                                <div class="empty-cart-icon">🛒</div>
                                <p>Tu carrito está vacío</p>
                            </div>
                        </div>
                    </div>
                    <div class="cart-summary" id="cartSummary" style="display: none;">
                        <div class="cart-summary-header">Resumen del pedido</div>
                        <div class="summary-row">
                            <span>Subtotal:</span>
                            <span id="subtotal">$0</span>
                        </div>
                        <div class="summary-row">
                            <span>Envío:</span>
                            <span id="shipping">Gratis</span>
                        </div>
                        <div class="summary-row total">
                            <span>Total:</span>
                            <span id="cartTotal">$0</span>
                        </div>
                        <button id="checkoutBtn" class="checkout-btn">Proceder al pago</button>
                    </div>
                </div>
            </div>
        `;
        
        // Cargar productos
        const products = AppData.load('products');
        console.log("Productos cargados:", products.length);
        
        // Gestión del carrito - estado global
        let cart = JSON.parse(localStorage.getItem('userCart') || '[]');
        
        // Función para renderizar productos filtrados
        function renderProducts(filteredProducts) {
            const productGrid = document.getElementById('productGrid');
            productGrid.innerHTML = filteredProducts.map(p => `
                <div class="product-card card">
                    <img src="${p.imagen}" alt="${p.nombre}" 
                         onerror="this.src='data:image/svg+xml,%3Csvg xmlns=\\'http://www.w3.org/2000/svg\\' width=\\'300\\' height=\\'300\\'%3E%3Crect width=\\'300\\' height=\\'300\\' fill=\\'%23cccccc\\'/%3E%3Ctext x=\\'50%25\\' y=\\'50%25\\' text-anchor=\\'middle\\' dy=\\'.3em\\' fill=\\'%23666\\'%3E${p.nombre}%3C/text%3E%3C/svg%3E'">
                    <h4>${p.nombre}</h4>
                    <p class="price">$${p.precio.toLocaleString()}</p>
                    <p class="stock-info">
                        ${p.stock > 0 ? 
                            `<span class="in-stock">✓ ${p.stock} disponibles</span>` : 
                            `<span class="out-of-stock">Sin stock</span>`
                        }
                    </p>
                    <div class="product-controls">
                        <button class="add-to-cart-btn" data-id="${p.id}" ${p.stock <= 0 ? 'disabled' : ''}>
                            ${p.stock <= 0 ? 'Sin Stock' : 'Añadir al Carrito'}
                        </button>
                    </div>
                </div>
            `).join('') || '<p>No se encontraron productos</p>';
            
            // Volver a añadir eventos a los botones
            attachProductEvents();
        }
        
        // Función para adjuntar eventos a productos
        function attachProductEvents() {
            document.querySelectorAll('.add-to-cart-btn').forEach(btn => {
                btn.addEventListener('click', function() {
                    const productId = this.dataset.id;
                    addToCart(productId);
                });
            });
        }
        
        // Función para añadir al carrito
        function addToCart(productId) {
            const product = products.find(p => p.id === productId);
            if (!product || product.stock <= 0) {
                showAlert('Producto no disponible', 'error');
                return;
            }
            
            const cartItem = cart.find(item => item.id === productId);
            if (cartItem) {
                if (cartItem.quantity < product.stock) {
                    cartItem.quantity++;
                    showAlert(`${product.nombre} añadido al carrito`, 'success');
                } else {
                    showAlert('No hay más stock disponible', 'warning');
                    return;
                }
            } else {
                cart.push({ 
                    id: productId, 
                    quantity: 1,
                    addedAt: new Date().toISOString()
                });
                showAlert(`${product.nombre} añadido al carrito`, 'success');
            }
            
            saveCart();
            updateCartView();
        }
        
        // Función para mostrar alertas
        function showAlert(message, type = 'success') {
            const alertDiv = document.createElement('div');
            alertDiv.className = `alert alert-${type}`;
            alertDiv.textContent = message;
            alertDiv.style.position = 'fixed';
            alertDiv.style.top = '20px';
            alertDiv.style.right = '20px';
            alertDiv.style.zIndex = '9999';
            alertDiv.style.minWidth = '300px';
            
            document.body.appendChild(alertDiv);
            
            setTimeout(() => {
                alertDiv.remove();
            }, 3000);
        }
        
        // Función para guardar carrito
        function saveCart() {
            localStorage.setItem('userCart', JSON.stringify(cart));
        }
        
        // Función para actualizar vista del carrito
        function updateCartView() {
            const cartItemsEl = document.getElementById('cartItems');
            const cartCountEl = document.getElementById('cartCount');
            const cartSummaryEl = document.getElementById('cartSummary');
            const subtotalEl = document.getElementById('subtotal');
            const cartTotalEl = document.getElementById('cartTotal');
            
            cartCountEl.textContent = cart.reduce((total, item) => total + item.quantity, 0);
            
            if (cart.length === 0) {
                cartItemsEl.innerHTML = `
                    <div class="empty-cart">
                        <div class="empty-cart-icon">🛒</div>
                        <p>Tu carrito está vacío</p>
                        <button class="continue-shopping-btn" onclick="document.querySelector('.sidebar-nav a[data-view=\\'tienda\\']').click()">
                            Continuar comprando
                        </button>
                    </div>
                `;
                cartSummaryEl.style.display = 'none';
                return;
            }
            
            cartSummaryEl.style.display = 'block';
            
            let subtotal = 0;
            cartItemsEl.innerHTML = cart.map(item => {
                const product = products.find(p => p.id === item.id);
                if (!product) return '';
                
                const itemTotal = product.precio * item.quantity;
                subtotal += itemTotal;
                
                return `
                    <div class="cart-item">
                        <img src="${product.imagen}" alt="${product.nombre}" class="cart-item-image"
                             onerror="this.src='data:image/svg+xml,%3Csvg xmlns=\\'http://www.w3.org/2000/svg\\' width=\\'80\\' height=\\'80\\'%3E%3Crect width=\\'80\\' height=\\'80\\' fill=\\'%23cccccc\\'/%3E%3C/svg%3E'">
                        <div class="cart-item-details">
                            <div class="cart-item-name">${product.nombre}</div>
                            <div class="cart-item-price">$${product.precio.toLocaleString()}</div>
                            <div class="cart-item-stock">En stock: ${product.stock}</div>
                            <button class="remove-item-btn" data-id="${item.id}">Eliminar</button>
                        </div>
                        <div class="cart-item-controls">
                            <button class="quantity-btn decrease-btn" data-id="${item.id}">-</button>
                            <span class="quantity-display">${item.quantity}</span>
                            <button class="quantity-btn increase-btn" data-id="${item.id}">+</button>
                        </div>
                        <div class="cart-item-total">$${itemTotal.toLocaleString()}</div>
                    </div>
                `;
            }).join('');
            
            subtotalEl.textContent = `$${subtotal.toLocaleString()}`;
            cartTotalEl.textContent = `$${subtotal.toLocaleString()}`;
            
            // Añadir eventos a los controles del carrito
            attachCartEvents();
        }
        
        // Función para adjuntar eventos del carrito
        function attachCartEvents() {
            document.querySelectorAll('.increase-btn').forEach(btn => {
                btn.addEventListener('click', function() {
                    const productId = this.dataset.id;
                    const cartItem = cart.find(item => item.id === productId);
                    const product = products.find(p => p.id === productId);
                    
                    if (cartItem && product && cartItem.quantity < product.stock) {
                        cartItem.quantity++;
                        saveCart();
                        updateCartView();
                    } else {
                        showAlert('No hay más stock disponible', 'warning');
                    }
                });
            });
            
            document.querySelectorAll('.decrease-btn').forEach(btn => {
                btn.addEventListener('click', function() {
                    const productId = this.dataset.id;
                    const cartItem = cart.find(item => item.id === productId);
                    
                    if (cartItem) {
                        cartItem.quantity--;
                        if (cartItem.quantity <= 0) {
                            cart = cart.filter(item => item.id !== productId);
                        }
                        saveCart();
                        updateCartView();
                    }
                });
            });
            
            document.querySelectorAll('.remove-item-btn').forEach(btn => {
                btn.addEventListener('click', function() {
                    const productId = this.dataset.id;
                    cart = cart.filter(item => item.id !== productId);
                    saveCart();
                    updateCartView();
                    showAlert('Producto eliminado del carrito', 'success');
                });
            });
        }
        
        
        // Eventos de búsqueda y filtros
        const searchInput = document.getElementById('productSearch');
        const categoryFilter = document.getElementById('categoryFilter');
        const sortFilter = document.getElementById('sortFilter');
        
        function filterAndSortProducts() {
            const searchTerm = searchInput.value.toLowerCase();
            const category = categoryFilter.value;
            const sortType = sortFilter.value;
            
            let filtered = products.filter(product => {
                const matchesSearch = product.nombre.toLowerCase().includes(searchTerm) || 
                                     product.id.toLowerCase().includes(searchTerm);
                const matchesCategory = category === '' || product.categoria === category;
                return matchesSearch && matchesCategory;
            });
            
            // Aplicar ordenamiento
            if (sortType) {
                switch(sortType) {
                    case 'name-asc':
                        filtered.sort((a, b) => a.nombre.localeCompare(b.nombre));
                        break;
                    case 'name-desc':
                        filtered.sort((a, b) => b.nombre.localeCompare(a.nombre));
                        break;
                    case 'price-asc':
                        filtered.sort((a, b) => a.precio - b.precio);
                        break;
                    case 'price-desc':
                        filtered.sort((a, b) => b.precio - a.precio);
                        break;
                }
            }
            
            renderProducts(filtered);
        }
        
        searchInput.addEventListener('input', filterAndSortProducts);
        categoryFilter.addEventListener('change', filterAndSortProducts);
        sortFilter.addEventListener('change', filterAndSortProducts);
        
        
        // Renderizar todos los productos inicialmente
        renderProducts(products);
        
        // Configurar checkout button
        document.getElementById('checkoutBtn').addEventListener('click', function() {
            if (cart.length === 0) {
                showAlert('El carrito está vacío', 'warning');
                return;
            }
            openCheckoutModal();
        });
        
        // Actualizar carrito inicial
        updateCartView();
    }
    
    // Función para abrir modal de checkout estilo Amazon
    function openCheckoutModal() {
        const modal = document.createElement('div');
        modal.className = 'checkout-modal';
        modal.id = 'checkoutModal';
        
        const products = AppData.load('products');
        const cart = JSON.parse(localStorage.getItem('userCart') || '[]');
        
        let subtotal = 0;
        const cartItems = cart.map(item => {
            const product = products.find(p => p.id === item.id);
            if (product) {
                const itemTotal = product.precio * item.quantity;
                subtotal += itemTotal;
                return { ...product, quantity: item.quantity, itemTotal };
            }
            return null;
        }).filter(item => item !== null);
        
        modal.innerHTML = `
            <div class="checkout-content">
                <div class="checkout-left">
                    <div class="checkout-header">
                        <h2 class="checkout-title">Finalizar Pedido</h2>
                        <button class="close-modal" onclick="closeCheckoutModal()">&times;</button>
                    </div>
                    
                    <!-- Información de envío -->
                    <div class="checkout-section">
                        <h3 class="section-title">📍 Dirección de entrega</h3>
                        <form id="addressForm">
                            <div class="form-group">
                                <label class="form-label">Nombre completo</label>
                                <input type="text" class="form-input" id="fullName" required>
                            </div>
                            <div class="form-group">
                                <label class="form-label">Dirección</label>
                                <input type="text" class="form-input" id="address" placeholder="Calle y número" required>
                            </div>
                            <div class="form-row">
                                <div class="form-group">
                                    <label class="form-label">Ciudad</label>
                                    <input type="text" class="form-input" id="city" required>
                                </div>
                                <div class="form-group">
                                    <label class="form-label">Código postal (opcional)</label>
                                    <input type="text" class="form-input" id="postalCode" placeholder="Código postal (opcional)">
                                </div>
                            </div>
                            <div class="form-group">
                                <label class="form-label">Teléfono</label>
                                <input type="tel" class="form-input" id="phone" required>
                            </div>
                        </form>
                    </div>
                    
                    <!-- Método de pago -->
                    <div class="checkout-section">
                        <h3 class="section-title">💳 Método de pago</h3>
                        <div class="payment-methods">
                            <label class="payment-option" for="card">
                                <input type="radio" name="payment" value="card" id="card" checked>
                                <span class="payment-icon">💳</span>
                                <div class="payment-details">
                                    <div class="payment-name">Tarjeta de crédito/débito</div>
                                    <div class="payment-description">Visa, Mastercard, American Express</div>
                                </div>
                            </label>
                            <label class="payment-option" for="cash">
                                <input type="radio" name="payment" value="cash" id="cash">
                                <span class="payment-icon">💵</span>
                                <div class="payment-details">
                                    <div class="payment-name">Efectivo contra entrega</div>
                                    <div class="payment-description">Paga cuando recibas tu pedido</div>
                                </div>
                            </label>
                            <label class="payment-option" for="transfer">
                                <input type="radio" name="payment" value="transfer" id="transfer">
                                <span class="payment-icon">🏦</span>
                                <div class="payment-details">
                                    <div class="payment-name">Transferencia bancaria</div>
                                    <div class="payment-description">Banco Nacional, BAC, otros</div>
                                </div>
                            </label>
                        </div>
                        
                        <div class="card-details" id="cardDetails">
                            <div class="form-row">
                                <div class="form-group">
                                    <label class="form-label">Número de tarjeta</label>
                                    <input type="text" class="form-input" id="cardNumber" placeholder="1234 5678 9012 3456" maxlength="19">
                                </div>
                                <div class="form-group">
                                    <label class="form-label">CVV</label>
                                    <input type="text" class="form-input" id="cvv" placeholder="123" maxlength="4">
                                </div>
                            </div>
                            <div class="form-row">
                                <div class="form-group">
                                    <label class="form-label">Mes de vencimiento</label>
                                    <select class="form-select" id="expMonth">
                                        <option value="">MM</option>
                                        ${Array.from({length: 12}, (_, i) => i + 1).map(month => 
                                            `<option value="${month.toString().padStart(2, '0')}">${month.toString().padStart(2, '0')}</option>`
                                        ).join('')}
                                    </select>
                                </div>
                                <div class="form-group">
                                    <label class="form-label">Año de vencimiento</label>
                                    <select class="form-select" id="expYear">
                                        <option value="">YYYY</option>
                                        ${Array.from({length: 10}, (_, i) => new Date().getFullYear() + i).map(year => 
                                            `<option value="${year}">${year}</option>`
                                        ).join('')}
                                    </select>
                                </div>
                            </div>
                            <div class="form-group">
                                <label class="form-label">Nombre en la tarjeta</label>
                                <input type="text" class="form-input" id="cardName" placeholder="Como aparece en la tarjeta">
                            </div>
                        </div>
                    </div>
                </div>
                
                <div class="checkout-right">
                    <div class="order-summary">
                        <h3 class="cart-summary-header">Resumen del pedido</h3>
                        <div class="summary-items">
                            ${cartItems.map(item => `
                                <div class="summary-item">
                                    <div class="summary-item-info">
                                        <img src="${item.imagen}" alt="${item.nombre}" class="summary-item-image"
                                             onerror="this.src='data:image/svg+xml,%3Csvg xmlns=\\'http://www.w3.org/2000/svg\\' width=\\'40\\' height=\\'40\\'%3E%3Crect width=\\'40\\' height=\\'40\\' fill=\\'%23cccccc\\'/%3E%3C/svg%3E'">
                                        <div class="summary-item-details">
                                            <div class="summary-item-name">${item.nombre}</div>
                                            <div class="summary-item-quantity">Cantidad: ${item.quantity}</div>
                                        </div>
                                    </div>
                                    <div class="summary-item-price">$${item.itemTotal.toLocaleString()}</div>
                                </div>
                            `).join('')}
                        </div>
                        
                        <div class="summary-row">
                            <span>Subtotal (${cartItems.length} ${cartItems.length === 1 ? 'artículo' : 'artículos'}):</span>
                            <span>$${subtotal.toLocaleString()}</span>
                        </div>
                        <div class="summary-row">
                            <span>Envío:</span>
                            <span>Gratis</span>
                        </div>
                        <div class="summary-row">
                            <span>Impuestos:</span>
                            <span>$0</span>
                        </div>
                        <div class="summary-row total">
                            <span>Total del pedido:</span>
                            <span>$${subtotal.toLocaleString()}</span>
                        </div>
                        
                        <button class="place-order-btn" id="placeOrderBtn">
                            <span class="spinner" id="orderSpinner" style="display: none;"></span>
                            Realizar Pedido
                        </button>
                        
                        <div class="alert alert-success" id="orderSuccess" style="display: none;">
                            ✅ ¡Pedido realizado con éxito!
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        
        // Configurar eventos del modal
        setupCheckoutEvents();
    }
    
    // Función para configurar eventos del checkout
    function setupCheckoutEvents() {
        // Formatear número de tarjeta
        const cardNumberInput = document.getElementById('cardNumber');
        if (cardNumberInput) {
            cardNumberInput.addEventListener('input', function(e) {
                let value = e.target.value.replace(/\s/g, '').replace(/[^0-9]/gi, '');
                let formattedValue = value.match(/.{1,4}/g)?.join(' ') || value;
                e.target.value = formattedValue;
            });
        }
        
        // Mostrar/ocultar detalles de tarjeta
        document.querySelectorAll('input[name="payment"]').forEach(radio => {
            radio.addEventListener('change', function() {
                const cardDetails = document.getElementById('cardDetails');
                cardDetails.style.display = this.value === 'card' ? 'block' : 'none';
            });
        });
        
        // Manejar envío del pedido
        document.getElementById('placeOrderBtn').addEventListener('click', function() {
            processOrder();
        });
    }
    
    // Función para procesar el pedido
    function processOrder() {
        const form = document.getElementById('addressForm');
        const paymentMethod = document.querySelector('input[name="payment"]:checked').value;
        
        // Validar formulario
        if (!form.checkValidity()) {
            form.reportValidity();
            return;
        }
        
        // Validar método de pago
        if (paymentMethod === 'card') {
            const cardNumber = document.getElementById('cardNumber').value;
            const cvv = document.getElementById('cvv').value;
            const expMonth = document.getElementById('expMonth').value;
            const expYear = document.getElementById('expYear').value;
            const cardName = document.getElementById('cardName').value;
            
            if (!cardNumber || !cvv || !expMonth || !expYear || !cardName) {
                showAlert('Por favor completa todos los datos de la tarjeta', 'error');
                return;
            }
        }
        
        // Mostrar spinner de carga
        const spinner = document.getElementById('orderSpinner');
        const button = document.getElementById('placeOrderBtn');
        spinner.style.display = 'inline-block';
        button.disabled = true;
        button.textContent = ' Procesando...';
        button.insertBefore(spinner, button.firstChild);
        
        // Simular procesamiento
        setTimeout(() => {
            completeOrder();
        }, 2000);
    }
    
    // Función para completar el pedido
    function completeOrder() {
        const products = AppData.load('products');
        const cart = JSON.parse(localStorage.getItem('userCart') || '[]');
        
        // Crear orden
        const orderItems = [];
        let total = 0;
        
        cart.forEach(item => {
            const product = products.find(p => p.id === item.id);
            if (product && product.stock >= item.quantity) {
                const subtotal = product.precio * item.quantity;
                total += subtotal;
                
                orderItems.push({
                    id: product.id,
                    nombre: product.nombre,
                    precio: product.precio,
                    cantidad: item.quantity,
                    subtotal: subtotal
                });
                
                // Actualizar stock
                const updatedProduct = {...product};
                updatedProduct.stock -= item.quantity;
                AppData.save('products', updatedProduct);
            }
        });
        
        if (orderItems.length === 0) {
            showAlert('Error al procesar productos', 'error');
            return;
        }
        
        // Recopilar datos del formulario
        const addressData = {
            fullName: document.getElementById('fullName').value,
            address: document.getElementById('address').value,
            city: document.getElementById('city').value,
            postalCode: document.getElementById('postalCode').value,
            phone: document.getElementById('phone').value
        };
        
        const paymentMethod = document.querySelector('input[name="payment"]:checked').value;
        
        // Guardar orden
        const order = {
            id: `order-${Date.now()}`,
            clienteEmail: user.email,
            fecha: new Date().toISOString(),
            items: orderItems,
            total: total,
            creadaPor: user.email,
            shippingAddress: addressData,
            paymentMethod: paymentMethod,
            status: 'pending'
        };
        
        AppData.save('orders', order);
        
        // Limpiar carrito
        localStorage.removeItem('userCart');
        
        // Mostrar éxito
        const successAlert = document.getElementById('orderSuccess');
        successAlert.style.display = 'block';
        
        setTimeout(() => {
            closeCheckoutModal();
            showAlert('¡Pedido realizado con éxito! Número de orden: ' + order.id, 'success');
            
            // Recargar vista para actualizar carrito
            const container = document.getElementById('view-container');
            if (container) {
                loadStoreView(container);
            }
        }, 1500);
    }
    
    // Función para cerrar modal de checkout
    function closeCheckoutModal() {
        const modal = document.getElementById('checkoutModal');
        if (modal) {
            modal.remove();
        }
    }
    
    // Hacer funciones globales para que sean accesibles desde el HTML
    window.closeCheckoutModal = closeCheckoutModal;
    
    // Vista de Órdenes mejorada con exportación a PDF
    function loadOrdersView(container) {
        // Cargar órdenes del cliente actual
        const orders = AppData.load('orders').filter(o => o.clienteEmail === user.email);
        console.log("Órdenes cargadas:", orders.length);
        
        if (orders.length === 0) {
            container.innerHTML = '<p>No has realizado ninguna orden todavía.</p>';
            return;
        }
        
        // Estructura con buscador
        container.innerHTML = `
            <div class="search-container">
                <input type="text" id="orderSearch" class="search-input" placeholder="Buscar por ID o productos...">
                <input type="date" id="dateFilter" class="search-filter">
                <button id="clearFilters" class="btn-filter">Limpiar Filtros</button>
            </div>
            <div id="ordersList"></div>
        `;
        
        const ordersList = document.getElementById('ordersList');
        
        // Función para renderizar órdenes filtradas
        function renderOrders(filteredOrders) {
            if (filteredOrders.length === 0) {
                ordersList.innerHTML = '<p>No se encontraron órdenes con esos filtros.</p>';
                return;
            }
            
            ordersList.innerHTML = filteredOrders.map(order => `
                <div class="item-card">
                    <div class="order-details">
                        <strong>Orden #${order.id}</strong><br>
                        <small>Fecha: ${new Date(order.fecha).toLocaleString()}</small>
                        
                        <div class="order-products">
                            <h4>Productos:</h4>
                            <ul>
                                ${order.items.map(item => `
                                    <li>${item.cantidad} x ${item.nombre} - $${(item.precio * item.cantidad).toLocaleString()}</li>
                                `).join('')}
                            </ul>
                            <p><strong>Total: $${order.total.toLocaleString()}</strong></p>
                        </div>
                    </div>
                    <div class="item-card-actions">
                        <button class="btn-export-pdf" data-id="${order.id}">Exportar PDF</button>
                        <button class="btn-cancel-order" data-id="${order.id}">Cancelar Orden</button>
                    </div>
                </div>
            `).join('');
            
            // Volver a añadir eventos a los botones
            document.querySelectorAll('.btn-export-pdf').forEach(btn => {
                btn.addEventListener('click', function() {
                    exportOrderToPdf(this.dataset.id);
                });
            });
            
            document.querySelectorAll('.btn-cancel-order').forEach(btn => {
                btn.addEventListener('click', function() {
                    const orderId = this.dataset.id;
                    if (confirm('¿Estás seguro de cancelar esta orden?')) {
                        AppData.delete('orders', orderId);
                        loadOrdersView(container);
                    }
                });
            });
        }
        
        // Renderizar todas las órdenes inicialmente
        renderOrders(orders);
        
        // Eventos de búsqueda
        const orderSearch = document.getElementById('orderSearch');
        const dateFilter = document.getElementById('dateFilter');
        const clearFilters = document.getElementById('clearFilters');
        
        function filterOrders() {
            const searchTerm = orderSearch.value.toLowerCase();
            const dateValue = dateFilter.value ? new Date(dateFilter.value) : null;
            
            const filtered = orders.filter(order => {
                // Filtro por texto (ID u orden)
                const matchesSearch = !searchTerm || 
                                     order.id.toLowerCase().includes(searchTerm) ||
                                     order.items.some(item => item.nombre.toLowerCase().includes(searchTerm));
                
                // Filtro por fecha
                let matchesDate = true;
                if (dateValue) {
                    const orderDate = new Date(order.fecha);
                    matchesDate = orderDate.toDateString() === dateValue.toDateString();
                }
                
                return matchesSearch && matchesDate;
            });
            
            renderOrders(filtered);
        }
        
        orderSearch.addEventListener('input', filterOrders);
        dateFilter.addEventListener('change', filterOrders);
        clearFilters.addEventListener('click', function() {
            orderSearch.value = '';
            dateFilter.value = '';
            renderOrders(orders);
        });
    }
    
    // Función para exportar a PDF
    function exportOrderToPdf(orderId) {
        const order = AppData.load('orders').find(o => o.id === orderId);
        if (!order) return;
        
        try {
            // Verificar si la librería jsPDF está disponible
            if (typeof window.jspdf === 'undefined') {
                // Cargar librería si no está disponible
                const script1 = document.createElement('script');
                script1.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
                document.head.appendChild(script1);
                
                const script2 = document.createElement('script');
                script2.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf-autotable/3.5.28/jspdf.plugin.autotable.min.js';
                document.head.appendChild(script2);
                
                alert('Preparando PDF... por favor intenta de nuevo en unos segundos.');
                return;
            }
            
            const { jsPDF } = window.jspdf;
            const doc = new jsPDF();
            
            // Encabezado
            doc.setFontSize(18);
            doc.text('SuperBurguer - Factura', 105, 15, null, null, 'center');
            
            doc.setFontSize(12);
            doc.text(`Orden: ${order.id}`, 14, 30);
            doc.text(`Cliente: ${order.clienteEmail}`, 14, 38);
            doc.text(`Fecha: ${new Date(order.fecha).toLocaleString()}`, 14, 46);
            
            // Tabla de productos
            doc.autoTable({
                startY: 55,
                head: [['Cantidad', 'Producto', 'Precio Unit.', 'Subtotal']],
                body: order.items.map(item => [
                    item.cantidad,
                    item.nombre,
                    `$${item.precio.toLocaleString()}`,
                    `$${(item.precio * item.cantidad).toLocaleString()}`
                ])
            });
            
            // Total
            const finalY = doc.lastAutoTable.finalY || 150;
            doc.text(`Total: $${order.total.toLocaleString()}`, 14, finalY + 10);
            
            // Guardar PDF
            doc.save(`superburguer-orden-${order.id}.pdf`);
        } catch (e) {
            console.error('Error exportando PDF:', e);
            alert('Error al generar PDF. Verifica que las librerías estén cargadas correctamente.');
        }
    }
    
    // *** INICIALIZACIÓN ***
    // Cargar vista inicial
    loadView('tienda');
    
    // Añadir estilos dinámicos para mejorar la interfaz
    const style = document.createElement('style');
    style.textContent = `
        .item-controls {
            margin-top: 5px;
            display: flex;
            gap: 5px;
        }
        .item-controls button {
            width: 25px;
            height: 25px;
            font-weight: bold;
            cursor: pointer;
        }
        .btn-cancel-order {
            background-color: #f44336;
            color: white;
            border: none;
            padding: 5px 10px;
            border-radius: 4px;
            cursor: pointer;
        }
        .product-controls {
            margin-top: 10px;
        }
        .search-container {
            display: flex;
            gap: 10px;
            margin-bottom: 20px;
        }
        .search-input, .search-filter {
            padding: 10px;
            font-size: 16px;
            border: 1px solid #ccc;
            border-radius: 4px;
            flex: 1;
        }
        .btn-filter {
            padding: 10px 15px;
            font-size: 16px;
            background-color: #007bff;
            color: white;
            border: none;
            border-radius: 4px;
            cursor: pointer;
        }
        
        /* Layout de la tienda con carrito sidebar */
        .store-layout {
            display: grid;
            grid-template-columns: 1fr 350px;
            gap: 20px;
            margin-top: 20px;
        }
        
        .products-section {
            min-height: 500px;
        }
        
        .cart-sidebar {
            display: flex;
            flex-direction: column;
            gap: 20px;
        }
        
        /* Responsive para el layout de la tienda */
        @media (max-width: 1024px) {
            .store-layout {
                grid-template-columns: 1fr;
                gap: 20px;
            }
            
            .cart-sidebar {
                order: -1;
            }
        }
        
        /* Estilos adicionales para productos */
        .product-card {
            transition: transform 0.2s, box-shadow 0.2s;
        }
        
        .product-card:hover {
            transform: translateY(-2px);
            box-shadow: 0 4px 12px rgba(0,0,0,0.1);
        }
        
        .stock-info {
            margin: 8px 0;
            font-size: 0.9rem;
        }
        
        .in-stock {
            color: var(--success-green, #067d62);
        }
        
        .out-of-stock {
            color: var(--warning-red, #b12704);
        }
        
        .add-to-cart-btn {
            width: 100%;
            padding: 10px;
            background: var(--amazon-orange, #27ae60);
            color: white;
            border: none;
            border-radius: 6px;
            font-weight: bold;
            cursor: pointer;
            transition: background 0.3s;
        }
        
        .add-to-cart-btn:hover {
            background: #219a52;
        }
        
        .add-to-cart-btn:disabled {
            background: #cccccc;
            cursor: not-allowed;
        }
    `;
    document.head.appendChild(style);
    
    // Hacer que AppData sea accesible desde window para que loadClientDashboard pueda usarlo
    window.AppData = AppData;
});
