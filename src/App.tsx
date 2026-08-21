import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import BasicLayout from './layouts/BasicLayout';
import ViolationManage from './pages/ViolationManage';

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<BasicLayout />}>
          <Route path="violation" element={<ViolationManage />} />
          <Route path="*" element={<Navigate to="/violation" replace />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}
