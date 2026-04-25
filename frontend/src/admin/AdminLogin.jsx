import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function AdminLogin() {
  const [user, setUser] = useState('');
  const [pass, setPass] = useState('');
  const navigate = useNavigate();

  const login = () => {
    if (user === 'admin' && pass === '123456') {
      localStorage.setItem('admin', 'true');
      navigate('/admin/dashboard');
    } else {
      alert('Credenciais inválidas');
    }
  };

  return (
    <div style={{ padding: 40 }}>
      <h2>Admin Login</h2>

      <input placeholder="Usuário" onChange={e => setUser(e.target.value)} />
      <br /><br />

      <input type="password" placeholder="Senha" onChange={e => setPass(e.target.value)} />
      <br /><br />

      <button onClick={login}>Entrar</button>
    </div>
  );
}