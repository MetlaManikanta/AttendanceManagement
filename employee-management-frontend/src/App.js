import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link } from 'react-router-dom';
import Login from './components/Login';
import EmployeeList from './components/EmployeeList';
import AddEmployee from './components/AddEmployee';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(!!localStorage.getItem('token'));

  const handleLogout = () => {
    localStorage.removeItem('token');
    setIsAuthenticated(false);
  };

  if (!isAuthenticated) {
    return <Login onLogin={() => setIsAuthenticated(true)} />;
  }

  return (
    <Router>
      <nav style={{ display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'space-evenly', 
        padding: '5px', 
        borderRadius: '15px', 
        background: 'bisque' }}>


        <Link to="/employees" 
        style={{ background: '#4b3efaff', 
        borderRadius: '50px', 
        color: 'white', 
        padding: '0px 3px', 
        textDecoration: 'none' }}><h3 style={{ margin: 5 }}>Employees</h3></Link>

        <h1 style={{ marginLeft: '5px', marginRight: '5px',marginTop: '15px' }}>|</h1>

        <Link to="/add-employee" 
        style={{ background: '#4b3efaff', 
        borderRadius: '50px', 
        color: 'white', 
        padding: '0px 3px', 
        textDecoration: 'none' }}>
          <h3 style={{ margin: 5 }}>Add Employee</h3></Link>

        <div style={{ marginLeft: 'auto' }}>
          <button onClick={handleLogout} 
          style={{ background: '#4b3efaff', 
          border: 'none', 
          borderRadius: '50px',
          padding: '0px 3px',
          color: 'white', 
          cursor: 'pointer' }}>
           <h4 style={{margin: '5px'}}>LogOut</h4></button></div>
      </nav>
      
      <Routes>
        <Route path="/employees" element={<EmployeeList />} />
        <Route path="/add-employee" element={<AddEmployee />} />
        <Route path="*" element={<Navigate to="/employees" />} />
      </Routes>
    </Router>
  );
}

export default App;