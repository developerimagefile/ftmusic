import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { SiteHeader } from './components/SiteHeader';
import { ChordsPage } from './pages/ChordsPage';
import { ScalesPage } from './pages/ScalesPage';
import { ExamplesPage } from './pages/ExamplesPage';

export function App() {
  return (
    <BrowserRouter>
      <div className="app-shell">
        <SiteHeader />
        <div className="page-container">
          <Routes>
            <Route path="/" element={<Navigate to="/chords" replace />} />
            <Route path="/chords" element={<ChordsPage />} />
            <Route path="/scales" element={<ScalesPage />} />
            <Route path="/examples" element={<ExamplesPage />} />
            <Route path="*" element={<Navigate to="/chords" replace />} />
          </Routes>
        </div>
      </div>
    </BrowserRouter>
  );
}

export default App;
