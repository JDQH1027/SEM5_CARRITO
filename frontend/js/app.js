const user = JSON.parse(localStorage.getItem('sb-user'));
if (!user) return window.location.href = 'index.html';
document.getElementById('userRole').textContent = user.role;

// Control UI
if (user.role === 'client') {
  document.getElementById('adminPanel').style.display = 'none';
}

// PRODUCTOS
async function loadProducts() {
  const res = await fetch('/api/products');
  const products = await res.json();
  const list = document.getElementById('productsList');
  list.innerHTML = products.map(p => `
    <div class="product-card">
      <img src="${p.image||'https://via.placeholder.com/100'}" alt="${p.name}">
      <h4>${p.name}</h4>
      <p>$${p.price.toFixed(2)}</p>
      <button onclick="addToCart(${p.id})" ${user.role==='client'?'':'style="display:none"'}>Añadir al carrito</button>
    </div>
  `).join('');
}

let cart = [];
function addToCart(id) {
  cart.push(id);
  document.getElementById('cartInfo').textContent = `Carrito: ${cart.length} ítems`;
}

// CREAR PRODUCTO (solo admin)
if (user.role === 'admin') {
  document.getElementById('productForm').addEventListener('submit', async e => {
    e.preventDefault();
    const form = e.target;
    const prod = {
      name: form.name.value,
      price: parseFloat(form.price.value),
      image: form.image.value
    };
    await fetch('/api/products', {
      method: 'POST',
      headers: { 'Content-Type':'application/json' },
      body: JSON.stringify(prod)
    });
    form.reset();
    loadProducts();
  });
} else {
  document.getElementById('productForm').style.display = 'none';
}

// PEDIDOS
async function placeOrder() {
  if (!cart.length) return alert('Carrito vacío');
  await fetch('/api/orders', {
    method: 'POST',
    headers: { 'Content-Type':'application/json' },
    body: JSON.stringify({ userId: user.id, items: cart })
  });
  cart = [];
  document.getElementById('cartInfo').textContent = 'Carrito: 0 ítems';
  loadOrders();
}

document.getElementById('placeOrderBtn').addEventListener('click', placeOrder);

async function loadOrders() {
  const res = await fetch(`/api/orders?userId=${user.role==='client'?user.id:''}`);
  const orders = await res.json();
  const ul = document.getElementById('orderHistory');
  ul.innerHTML = orders.map(o => `<li>Pedido #${o.id} – ${new Date(o.createdAt).toLocaleString()}</li>`).join('');
}

// EXPORTAR PDF Productos
document.getElementById('exportProductsPdf').addEventListener('click', async () => {
  const { jsPDF } = window.jspdf;
  const res = await fetch('/api/products');
  const products = await res.json();
  const doc = new jsPDF();
  doc.text('Productos SuperBurger', 10, 10);
  products.forEach((p,i) => {
    doc.text(`${i+1}. ${p.name} - $${p.price}`, 10, 20 + i*10);
  });
  doc.save('productos.pdf');
});

// EXPORTAR PDF Órdenes
document.getElementById('exportOrdersPdf').addEventListener('click', async () => {
  const { jsPDF } = window.jspdf;
  const res = await fetch(`/api/orders?userId=${user.role==='client'?user.id:''}`);
  const orders = await res.json();
  const doc = new jsPDF();
  doc.text('Órdenes SuperBurger', 10, 10);
  orders.forEach((o,i) => {
    doc.text(`${i+1}. ID:${o.id} - ${new Date(o.createdAt).toLocaleString()}`, 10, 20 + i*10);
  });
  doc.save('ordenes.pdf');
});

// DASHBOARD GRÁFICAS (solo admin)
if (user.role === 'admin') {
  // Simular métricas: pedidos diarios
  fetch('/api/orders').then(r=>r.json()).then(orders=>{
    const daily = orders.reduce((acc,o)=>{
      const d = o.createdAt.split('T')[0];
      acc[d] = (acc[d]||0)+1;
      return acc;
    }, {});
    const labels = Object.keys(daily);
    const data = Object.values(daily);
    new Chart(document.getElementById('ordersChart'), {
      type:'line', data:{ labels, datasets:[{ label:'Pedidos', data, borderColor: 'var(--red)' }] }
    });
  });
  // Ventas (suma precios)
  fetch('/api/orders').then(r=>r.json()).then(orders=>{
    // No tenemos precios en order, omitimos o simulamos
    new Chart(document.getElementById('salesChart'), {
      type:'doughnut', data:{
        labels:['Efectivo','Tarjeta','App'],
        datasets:[{ data:[30,50,20], backgroundColor:['var(--red)','var(--yellow)','#333'] }]
      }
    });
  });
}

function logout() {
  localStorage.removeItem('sb-user');
  window.location.href = 'index.html';
}

// Carga inicial
loadProducts();
loadOrders();