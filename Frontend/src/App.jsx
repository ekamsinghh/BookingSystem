
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import AppLayout from "./components/layout/AppLayout";
import PlaceholderPage from "./pages/PlaceholderPage";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route path="/" element={<Navigate to="/events" replace />} />
          <Route path="/events" element={<PlaceholderPage />} />
          <Route path="/dashboard" element={<PlaceholderPage />} />
          <Route path="/admin" element={<PlaceholderPage />} />
          <Route path="/login" element={<PlaceholderPage />} />
          <Route path="/register" element={<PlaceholderPage />} />
          <Route path="*" element={<Navigate to="/events" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
