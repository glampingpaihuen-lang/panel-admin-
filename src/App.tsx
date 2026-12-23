import { Navigate, Route, Routes } from 'react-router-dom';
import AdminApp from './admin/AdminApp';

export function App() {
  return (
    <Routes>
      <Route path="admin/*" element={<AdminApp />} />
      <Route path="*" element={<Navigate to="/admin" replace />} />
    </Routes>
  );
}
