import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './components/Login';
import Dashboard from './components/Dashboard';

// Este componente funciona como un "guardia" que revisa el token en tiempo real
function RutaPrivada({ children }) {
    const token = localStorage.getItem('token');
    return token ? children : <Navigate to="/" />;
}

function App() {
  return (
    <Router>
      <Routes>
        {/* Ruta pública */}
        <Route path="/" element={<Login />} />
        
        {/* Ruta protegida por nuestro guardia */}
        <Route path="/dashboard" element={
            <RutaPrivada>
                <Dashboard />
            </RutaPrivada>
        } />
      </Routes>
    </Router>
  );
}

export default App;