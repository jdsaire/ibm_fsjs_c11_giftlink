import { Route, Routes } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import './App.css';
import Navbar from './components/Navbar/Navbar';
import MainPage from './components/MainPage/MainPage';
import LoginPage from './components/LoginPage/LoginPage';
import RegisterPage from './components/RegisterPage/RegisterPage';
import DetailsPage from './components/DetailsPage/DetailsPage';
import SearchPage from './components/SearchPage/SearchPage';
import Profile from './components/Profile/Profile';

function App() {
  return (
    <div className="app-shell">
      <Navbar />
      <main className="app-main">
        <Routes>
          <Route path="/" element={<MainPage />} />
          <Route path="/app" element={<MainPage />} />
          <Route path="/app/login" element={<LoginPage />} />
          <Route path="/app/register" element={<RegisterPage />} />
          <Route path="/app/product/:productId" element={<DetailsPage />} />
          <Route path="/app/search" element={<SearchPage />} />
          <Route path="/app/profile" element={<Profile />} />
        </Routes>
      </main>
      <footer className="lab-colophon" aria-label="Lab attribution">
        <span>JD·SAIRE AI LAB</span>
        <span aria-hidden="true">·</span>
        <span className="lab-colophon__version">v1.0.0</span>
        <span aria-hidden="true">·</span>
        <a href="https://jdsaire.com/about/#lab" target="_blank" rel="noopener noreferrer">
          Architecture Brief
        </a>
        <span aria-hidden="true">·</span>
        <a href="https://jdsaire.com" target="_blank" rel="noopener noreferrer">
          jdsaire.com
        </a>
      </footer>
    </div>
  );
}

export default App;
