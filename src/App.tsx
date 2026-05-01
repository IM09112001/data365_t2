import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { VaultProvider } from './context/VaultContext';
import { useVault } from './context/VaultContext';
import { Layout } from './components/Layout';
import { LockScreen } from './pages/LockScreen';
import { VaultPage } from './pages/VaultPage';
import { AddEditPage } from './pages/AddEditPage';
import { SettingsPage } from './pages/SettingsPage';
import { AuditPage } from './pages/AuditPage';

function AppRoutes() {
  const { isLocked } = useVault();

  if (isLocked) {
    return (
      <Routes>
        <Route path="*" element={<LockScreen />} />
      </Routes>
    );
  }

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Navigate to="/vault" replace />} />
        <Route path="/vault" element={<VaultPage />} />
        <Route path="/vault/add" element={<AddEditPage />} />
        <Route path="/vault/edit/:id" element={<AddEditPage />} />
        <Route path="/audit" element={<AuditPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="*" element={<Navigate to="/vault" replace />} />
      </Routes>
    </Layout>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <VaultProvider>
        <AppRoutes />
      </VaultProvider>
    </BrowserRouter>
  );
}
