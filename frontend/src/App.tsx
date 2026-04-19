import { Routes, Route } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import DashboardPage from './pages/DashboardPage';
import ChatbotPage from './pages/ChatbotPage';
import CanvasPage from './pages/CanvasPage';
import CustomDashboardPage from './pages/CustomDashboardPage';

function App() {
  return (
    <Routes>
      <Route path="/" element={<MainLayout />}>
        <Route index element={<DashboardPage />} />
        <Route path="chat" element={<ChatbotPage />} />
        <Route path="canvas" element={<CanvasPage />} />
        <Route path="custom" element={<CustomDashboardPage />} />
      </Route>
    </Routes>
  );
}

export default App;
