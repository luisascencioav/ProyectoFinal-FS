import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

function Dashboard() {
    const [productos, setProductos] = useState([]);
    const [tasaCambio, setTasaCambio] = useState(null);
    const [page, setPage] = useState(1);
    
    // Nuevos estados para el formulario
    const [nombre, setNombre] = useState('');
    const [precio, setPrecio] = useState('');
    
    const navigate = useNavigate();
    const token = localStorage.getItem('token');

    useEffect(() => {
        cargarProductos(page);
        cargarDivisas();
    }, [page]);

    const cargarProductos = async (paginaActual) => {
        const res = await fetch(`http://localhost:3000/productos?page=${paginaActual}&limit=5`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await res.json();
        if (res.ok) setProductos(data.data);
    };

    const cargarDivisas = async () => {
        const res = await fetch('http://localhost:3000/api/divisas', {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await res.json();
        if (res.ok) setTasaCambio(data.tasaMXN);
    };

    // Función para enviar el nuevo producto al backend
    const agregarProducto = async (e) => {
        e.preventDefault();
        const res = await fetch('http://localhost:3000/productos', {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}` 
            },
            body: JSON.stringify({ nombre, precio: Number(precio) })
        });
        
        if (res.ok) {
            setNombre(''); // Limpiar formulario
            setPrecio('');
            cargarProductos(page); // Recargar la lista de productos
        } else {
            alert("Error al agregar producto. ¿Tienes permisos de admin?");
        }
    };

    const cerrarSesion = () => {
        localStorage.removeItem('token');
        navigate('/');
    };

    return (
        <div style={{ padding: '20px', maxWidth: '600px', margin: '0 auto', fontFamily: 'sans-serif' }}>
            <h2 style={{ textAlign: 'center' }}>Panel de Productos</h2>
            
            {/* Widget de API Externa */}
            {tasaCambio && (
                <div style={{ background: '#e9ecef', padding: '10px', borderRadius: '5px', textAlign: 'center', marginBottom: '20px' }}>
                    💱 Tipo de cambio actual: <strong>1 USD = {tasaCambio} MXN</strong>
                </div>
            )}

            {/* Formulario de Creación */}
            <form onSubmit={agregarProducto} style={{ display: 'flex', gap: '10px', marginBottom: '20px', padding: '15px', background: '#f8f9fa', borderRadius: '8px', border: '1px solid #ddd' }}>
                <input 
                    type="text" 
                    placeholder="Nombre del producto" 
                    value={nombre} 
                    onChange={(e) => setNombre(e.target.value)} 
                    required 
                    style={{ flex: 1, padding: '8px' }}
                />
                <input 
                    type="number" 
                    placeholder="Precio (USD)" 
                    value={precio} 
                    onChange={(e) => setPrecio(e.target.value)} 
                    required 
                    style={{ width: '100px', padding: '8px' }}
                />
                <button type="submit" style={{ padding: '8px 15px', background: '#28a745', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
                    Agregar
                </button>
            </form>

            {/* Lista de Productos Paginada */}
            <ul style={{ listStyle: 'none', padding: 0 }}>
                {productos.length === 0 && <p style={{ textAlign: 'center', color: '#666' }}>No hay productos registrados aún.</p>}
                {productos.map(p => (
                    <li key={p._id} style={{ background: '#fff', margin: '10px 0', padding: '15px', borderRadius: '5px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)', display: 'flex', justifyContent: 'space-between' }}>
                        <strong>{p.nombre}</strong>
                        <span>
                            ${p.precio} USD 
                            <span style={{ color: 'gray', fontSize: '0.85em', marginLeft: '10px' }}>
                                (aprox. ${(p.precio * tasaCambio).toFixed(2)} MXN)
                            </span>
                        </span>
                    </li>
                ))}
            </ul>

            {/* Controles de Paginación */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '20px' }}>
                <button onClick={() => setPage(page > 1 ? page - 1 : 1)} style={{ padding: '5px 15px' }}>Anterior</button>
                <span>Página {page}</span>
                <button onClick={() => setPage(page + 1)} style={{ padding: '5px 15px' }}>Siguiente</button>
            </div>

            <br /><hr /><br />
            <button onClick={cerrarSesion} style={{ width: '100%', background: '#dc3545', color: 'white', border: 'none', padding: '10px', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>
                Cerrar Sesión
            </button>
        </div>
    );
}

export default Dashboard;