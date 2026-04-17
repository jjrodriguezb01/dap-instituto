import React, { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';
import './style.css';

// 1. PEGA AQUÍ TUS DATOS DE SUPABASE
const supabaseUrl = "https://wydsehomsriwydtyirds.supabase.co";
const supabaseAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Ind5ZHNlaG9tc3Jpd3lkdHlpcmRzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzY0MDc4NjUsImV4cCI6MjA5MTk4Mzg2NX0.uKjsWkAy3e9e0rVG04lFUK_8zQ2w63eibOTtbnb2VXY";

const supabase = createClient(supabaseUrl, supabaseAnonKey);

export default function App() {
  const [session, setSession] = useState(null);
  const [solicitudes, setSolicitudes] = useState([]);
  const [fecha, setFecha] = useState('');

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => setSession(session));
    supabase.auth.onAuthStateChange((_event, session) => setSession(session));
  }, []);

  useEffect(() => {
    if (session) cargarSolicitudes();
  }, [session]);

  async function cargarSolicitudes() {
    const { data } = await supabase.from('solicitudes').select('*');
    if (data) setSolicitudes(data);
  }

  async function loginGoogle() {
    await supabase.auth.signInWithOAuth({ provider: 'google' });
  }

  async function pedirDia() {
    if (!fecha) return alert('Por favor, elige una fecha primero.');
    
    const { error } = await supabase.from('solicitudes').insert([{
      profesor_id: session.user.id,
      fecha_solicitada: fecha
    }]);

    if (error) {
      alert('Error: ' + error.message);
    } else {
      alert('¡Día solicitado correctamente!');
      cargarSolicitudes();
    }
  }

  if (!session) {
    return (
      <div className="container" style={{ textAlign: 'center', marginTop: '50px' }}>
        <h1>Gestión de Días (DAP)</h1>
        <p>Portal del Profesorado</p>
        <button onClick={loginGoogle} style={{ padding: '10px 20px', fontSize: '16px', cursor: 'pointer' }}>
          Iniciar sesión con Google
        </button>
      </div>
    );
  }

  return (
    <div style={{ padding: '20px', maxWidth: '600px', margin: '0 auto', fontFamily: 'sans-serif' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>Hola, {session.user.email}</h2>
        <button onClick={() => supabase.auth.signOut()} style={{ padding: '5px 10px', cursor: 'pointer' }}>
          Cerrar sesión
        </button>
      </div>
      
      <hr style={{ margin: '20px 0' }}/>
      
      <h3>1. Solicitar un nuevo día</h3>
      <div style={{ display: 'flex', gap: '10px' }}>
        <input 
          type="date" 
          value={fecha} 
          onChange={e => setFecha(e.target.value)} 
          style={{ padding: '10px' }}
        />
        <button onClick={pedirDia} style={{ padding: '10px', backgroundColor: '#007bff', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer' }}>
          Solicitar
        </button>
      </div>

      <hr style={{ margin: '20px 0' }}/>

      <h3>2. Mis Peticiones Anteriores</h3>
      {solicitudes.length === 0 ? (
        <p>Aún no has solicitado ningún día.</p>
      ) : (
        <ul>
          {solicitudes.map(solicitud => (
            <li key={solicitud.id} style={{ marginBottom: '10px', padding: '10px', backgroundColor: '#f8f9fa', borderRadius: '5px' }}>
              Día solicitado: <strong>{solicitud.fecha_solicitada}</strong> | 
              Estado: <strong style={{ color: solicitud.estado === 'Concedido' ? 'green' : 'orange' }}> {solicitud.estado}</strong>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}