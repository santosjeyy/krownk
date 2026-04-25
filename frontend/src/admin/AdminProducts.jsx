import React, { useEffect, useState } from 'react';
import axios from 'axios';

export default function AdminProducts() {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    axios.get('http://localhost:3001/api/products/admin/all')
      .then(res => setProducts(res.data));
  }, []);

  const remove = (id) => {
    axios.delete('http://localhost:3001/api/products/' + id)
      .then(() => setProducts(products.filter(p => p.id !== id)));
  };

  return (
    <div style={{ padding: 20 }}>
      <h2>Produtos</h2>

      {products.map(p => (
        <div key={p.id}>
          <b>{p.name}</b> - R$ {p.price}
          <br/>
          <button onClick={() => remove(p.id)}>Deletar</button>
        </div>
      ))}
    </div>
  );
}
