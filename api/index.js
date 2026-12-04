require('dotenv').config();
const express = require('express');
const { MongoClient } = require('mongodb');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 4000;

app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'public')));

let cachedDb = null;

async function conectarDB() {
  if (cachedDb) {
    return cachedDb;
  }

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('La variable de entorno MONGODB_URI no esta configurada.');
  }

  const client = new MongoClient(uri);
  await client.connect();
  cachedDb = client.db('comercial_db');
  return cachedDb;
}

app.get('/api/productos', async (req, res) => {
  try {
    const db = await conectarDB();
    const coleccionProductos = db.collection('productos');

    const productos = await coleccionProductos
      .find({})
      .sort({ _id: 1 })
      .toArray();

    res.status(200).json(productos);
  } catch (error) {
    console.error('Error al consultar comercial_db.productos:', error);
    res.status(500).json({
      error: 'No se pudo consultar la base de datos comercial_db.'
    });
  }
});

if (require.main === module) {
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Servidor activo en http://localhost:${PORT}`);
  });
}

module.exports = app;