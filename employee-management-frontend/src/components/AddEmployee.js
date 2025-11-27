import React, { useState, useEffect } from 'react';
import api from '../api';
import './AddEmployee.css'; // Import this CSS file

function AddEmployee() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [departments, setDepartments] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/departments')
      .then(res => setDepartments(res.data))
      .catch(err => console.error(err));
  }, []);

  const handleSubmit = async e => {
    e.preventDefault();
    if (!name || !email || !phone  || !departmentId) {
      setError('All fields are required');
      return;
    }
    try {
      await api.post('/employees', { name, email, phone, departmentId: parseInt(departmentId) });
      alert('Employee added');
      setName('');
      setEmail('');
      setPhone('');
      setDepartmentId('');
      setError('');
    } catch {
      setError('Failed to add employee');
    }
  };

  return (
    <div className="add-employee-container">
      <form className="add-employee-form" onSubmit={handleSubmit}>
        <h2 className="add-employee-title">Add Employee</h2>
        {error && <p className="add-employee-error">{error}</p>}
        <input className="add-employee-input" placeholder="Name" value={name} onChange={e => setName(e.target.value)} />
        <input className="add-employee-input" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} />
        <input className="add-employee-input" placeholder="Phone" value={phone} onChange={e => setPhone(e.target.value)} />
        <select className="add-employee-input" value={departmentId} onChange={e => setDepartmentId(e.target.value)}>
          <option value="">Select Department</option>
          {departments.map(d => (
            <option key={d.departmentId} value={d.departmentId}>{d.departmentName}</option>
          ))}
        </select>
        <button className="add-employee-btn" type="submit">Add</button>
      </form>
    </div>
  );
}

export default AddEmployee;
