
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import DesignPreview from "./pages/DesignPreview";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/design-preview" replace />} />
        <Route path="/design-preview" element={<DesignPreview />} />
        <Route path="/events" element={<Navigate to="/design-preview" replace />} />
        <Route path="*" element={<Navigate to="/design-preview" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
