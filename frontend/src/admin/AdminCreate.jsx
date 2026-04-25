import React, { useState } from 'react';
import axios from 'axios';

export default function AdminCreate() {
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');

  const create = () => {
    const form = new FormData();
    form.append('name', name);
    form.append('price', price);

    axios.post('http://localhost:3001/api/products', form);

    alert('Produto criado!');
  };

  return (
    <div style={{ padding: 20 }}>
      <h2>Criar Produto</h2>

      <input placeholder='Nome' onChange={e => setName(e.target.value)} />
      <br/>
      <input placeholder='Preço' onChange={e => setPrice(e.target.value)} />
      <br/><br/>

      <button onClick={create}>Criar</button>
    </div>
  );
}
