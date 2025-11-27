import React, { useEffect, useState } from 'react';
import { getDepartments, createDepartment, deleteDepartment } from '../api';

function Departments() {
  const [departments, setDepartments] = useState([]);
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  const fetchDepartments = async () => {
    try {
      const res = await getDepartments();
      setDepartments(res.data);
    } catch {
      setError('Failed to fetch departments');
    }
  };

  useEffect(() => {
    fetchDepartments();
  }, []);

  const handleAdd = async e => {
    e.preventDefault();
    try {
      await createDepartment({ departmentName: name });
      setName('');
      fetchDepartments();
    } catch {
      setError('Failed to add department');
    }
  };

  const handleDelete = async id => {
    try {
      await deleteDepartment(id);
      fetchDepartments();
    } catch {
      setError('Failed to delete department');
    }
  };

  return (
    <div>
      <h2>Departments</h2>
      {error && <p style={{ color: 'red' }}>{error}</p>}
      <form onSubmit={handleAdd}>
        <input
          placeholder="Department Name"
          value={name}
          onChange={e => setName(e.target.value)}
        />
        <button type="submit">Add</button>
      </form>
      <ul>
        {departments.map(dep => (
          <li key={dep.departmentId}>
            {dep.departmentName}
            <button onClick={() => handleDelete(dep.departmentId)}>Delete</button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default Departments;