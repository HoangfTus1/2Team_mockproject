import { Navigate, Route, Routes } from 'react-router-dom';
import { GuestRoute, ProtectedRoute } from './components/RouteGuards.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import ForgotPassword from './pages/ForgotPassword.jsx';
import MainMenu from './pages/MainMenu.jsx';
import Settings from './pages/Settings.jsx';
import TutorialPage from './pages/TutorialPage.jsx';
import CharacterSelectPage from './pages/CharacterSelectPage.jsx';
import PlayPage from './pages/PlayPage.jsx';
import AdminPage from './pages/AdminPage.jsx';

export default function App() {
  return (
    <Routes>
      <Route element={<GuestRoute />}>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
      </Route>
      <Route element={<ProtectedRoute />}>
        <Route path="/menu" element={<MainMenu />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/tutorial" element={<TutorialPage />} />
        <Route path="/select-character" element={<CharacterSelectPage />} />
        <Route path="/play" element={<PlayPage />} />
        <Route path="/admin" element={<AdminPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/menu" replace />} />
    </Routes>
  );
}