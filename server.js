const express = require('express');
const cors = require('cors');
const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

let users = [];
let productos = [];
let ordenes = [];

// Endpoints para usuarios
app.post('/users/register', (req, res) => {
  const { email, password, role } = req.body;
  if (users.find(user => user.email === email)) {
    return res.status(400).json({ message: 'El correo ya está registrado.' });
  }
  users.push({ email, password, role });
  res.status(201).json({ message: 'Usuario registrado exitosamente.' });
});

app.post('/users/login', (req, res) => {
  const { email, password } = req.body;
  const user = users.find(user => user.email === email && user.password === password);
  if (!user) {
    return res.status(401).json({ message: 'Correo o contraseña incorrectos.' });
  }
  res.json(user);
});

// Endpoints para productos
app.get('/productos', (req, res) => {
  res.json(productos);
});

app.post('/productos', (req, res) => {
  const producto = { ...req.body, id: Date.now() };
  productos.push(producto);
  res.status(201).json(producto);
});

app.put('/productos/:id', (req, res) => {
  const { id } = req.params;
  const idx = productos.findIndex(p => p.id == id);
  if (idx === -1) return res.status(404).json({ message: 'Producto no encontrado.' });
  productos[idx] = { ...productos[idx], ...req.body };
  res.json(productos[idx]);
});

app.delete('/productos/:id', (req, res) => {
  const { id } = req.params;
  productos = productos.filter(p => p.id != id);
  res.status(204).send();
});

// Endpoints para órdenes
app.get('/ordenes', (req, res) => {
  res.json(ordenes);
});

app.post('/ordenes', (req, res) => {
  const orden = { ...req.body, id: Date.now() };
  ordenes.push(orden);
  res.status(201).json(orden);
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
