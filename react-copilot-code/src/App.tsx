import './App.css'
import { Routes, Route } from 'react-router-dom';
import Home from './Pages/Home';
import About from './Pages/About';
import Register from './Pages/Register';
import Employees from './Pages/Employees';

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/about" element={<About />} />
      <Route path="/register" element={<Register />} /> {/* Add the new route */}
      <Route path='/employee' element={<Employees />} />
    </Routes>
  );
}

export default App;
