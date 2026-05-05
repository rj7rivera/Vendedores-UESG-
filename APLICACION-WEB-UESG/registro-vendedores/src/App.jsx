import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { VentasProvider } from './contexts/VentasContext';
import { ProtectedRoute } from './components/common/ProtectedRoute';
import { Loader } from './components/common/Loader';
import { WelcomePage } from './pages/WelcomePage';
import { LoginPage } from './pages/LoginPage';
import { VendedorDashboard } from './pages/VendedorDashboard';
import { AdminDashboard } from './pages/AdminDashboard';
import { EncargadoDashboard } from './pages/EncargadoDashboard';
import { NuevaVentaPage } from './pages/NuevaVentaPage';
import { EditarVentaPage } from './pages/EditarVentaPage';
import { VentaDetailPage } from './pages/VentaDetailPage';
import { NuevoVendedor } from './pages/NuevoVendedor';
import { IncentivosPage } from './pages/IncentivosPage';
import { PedidosAdmin } from './pages/PedidosAdmin';
import { PedidosVendedor } from './pages/PedidosVendedor';
import { ProductosAdmin } from './pages/ProductosAdmin';
import { ROLES } from './utils/constants';
import './App.css';
import { InstallPWAButton } from './components/common/InstallPWAButton';

// Componente interno que usa el contexto de Auth
function AppRoutes() {
  const { loading } = useAuth();

  // Mostrar loader mientras se valida la sesión
  if (loading) {
    return <Loader show={true} message="Validando sesión..." />;
  }

  return (
    <Routes>
      {/* Rutas públicas */}
      <Route path="/" element={<WelcomePage />} />
      <Route path="/login" element={<LoginPage />} />

      {/* Rutas del Vendedor */}
      <Route
        path="/vendedor/dashboard"
        element={
          <ProtectedRoute requiredRole={ROLES.VENDEDOR}>
            <VendedorDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/vendedor/nueva-venta"
        element={
          <ProtectedRoute requiredRole={ROLES.VENDEDOR}>
            <NuevaVentaPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/vendedor/editar-venta/:id"
        element={
          <ProtectedRoute requiredRole={ROLES.VENDEDOR}>
            <EditarVentaPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/vendedor/venta/:id"
        element={
          <ProtectedRoute requiredRole={ROLES.VENDEDOR}>
            <VentaDetailPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/vendedor/pedidos"
        element={
          <ProtectedRoute requiredRole={ROLES.VENDEDOR}>
            <PedidosVendedor />
          </ProtectedRoute>
        }
      />

      {/* Rutas del Administrador */}
      <Route
        path="/admin/dashboard"
        element={
          <ProtectedRoute requiredRole={ROLES.ADMINISTRADOR}>
            <AdminDashboard />
          </ProtectedRoute>
        }
      />
      {/* Rutas del Encargado */}
      <Route
        path="/encargado/dashboard"
        element={
          <ProtectedRoute requiredRole={ROLES.ENCARGADO}>
            <EncargadoDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/encargado/vendedores"
        element={
          <ProtectedRoute requiredRole={ROLES.ENCARGADO}>
            <NuevoVendedor />
          </ProtectedRoute>
        }
      />
      <Route
        path="/encargado/productos"
        element={
          <ProtectedRoute requiredRole={ROLES.ENCARGADO}>
            <ProductosAdmin />
          </ProtectedRoute>
        }
      />
      <Route
        path="/encargado/pedidos"
        element={
          <ProtectedRoute requiredRole={ROLES.ENCARGADO}>
            <PedidosAdmin />
          </ProtectedRoute>
        }
      />
      <Route
        path="/encargado/venta/:id"
        element={
          <ProtectedRoute requiredRole={ROLES.ENCARGADO}>
            <VentaDetailPage />
          </ProtectedRoute>
        }
      />      <Route
        path="/admin/editar-venta/:id"
        element={
          <ProtectedRoute requiredRole={ROLES.ADMINISTRADOR}>
            <EditarVentaPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/venta/:id"
        element={
          <ProtectedRoute requiredRole={ROLES.ADMINISTRADOR}>
            <VentaDetailPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/vendedores"
        element={
          <ProtectedRoute requiredRole={ROLES.ADMINISTRADOR}>
            <NuevoVendedor />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/incentivos"
        element={
          <ProtectedRoute requiredRole={ROLES.ADMINISTRADOR}>
            <IncentivosPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/pedidos"
        element={
          <ProtectedRoute requiredRole={ROLES.ADMINISTRADOR}>
            <PedidosAdmin />
          </ProtectedRoute>
        }
      />

      {/* Ruta 404 */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}


function App() {
  return (
    <Router>
      <AuthProvider>
        <VentasProvider>
          <AppRoutes />
          <InstallPWAButton />
        </VentasProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
