import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import Home from './pages/Home';
import Listings from './pages/Listings';
import PropertyDetails from './pages/PropertyDetails';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import PropertyForm from './pages/PropertyForm';
import AdForm from './pages/AdForm';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/listings" element={<Listings />} />
          <Route path="/properties/:id" element={<PropertyDetails />} />
          <Route path="/login" element={<Login />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/properties/new" element={<PropertyForm />} />
          <Route path="/properties/:id/edit" element={<PropertyForm />} />
          <Route path="/ads/new" element={<AdForm />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
