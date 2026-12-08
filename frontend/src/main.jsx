import { lazy, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './AuthContext';
import NavBar from './components/NavBar';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import BookParcelPage from './pages/BookParcelPage';
import MyParcelsPage from './pages/MyParcelsPage';
import './style.css';

const AgentPanel = lazy(() => import('./pages/AgentPanel'));

createRoot(document.getElementById('root')).render(
  <BrowserRouter><AuthProvider>
    <NavBar />
    <main>
      <Routes>
        <Route path="/" element={<LoginPage key="customer" />} />
        <Route path="/agent-login" element={<LoginPage key="agent" agentOnly />} />
        <Route path="/book" element={<ProtectedRoute role="customer"><BookParcelPage /></ProtectedRoute>} />
        <Route path="/my-parcels" element={<ProtectedRoute><MyParcelsPage /></ProtectedRoute>} />
        <Route path="/agent" element={<ProtectedRoute role="agent">
          <Suspense fallback={<p role="status">Loading agent tools…</p>}><AgentPanel /></Suspense>
        </ProtectedRoute>} />
        <Route path="*" element={<h1>Page not found</h1>} />
      </Routes>
    </main>
  </AuthProvider></BrowserRouter>,
);
