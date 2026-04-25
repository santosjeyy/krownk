import React from 'react';
import { Link } from 'react-router-dom';

export default function AdminDashboard() {
  return (
    <div style={{ padding: 40 }}>
      <h1>Admin Dashboard</h1>

      <Link to='/admin/products'>Produtos</Link><br/>
      <Link to='/admin/create'>Criar Produto</Link>
    </div>
  );
}
