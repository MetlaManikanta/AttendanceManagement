import React, { useEffect, useState } from 'react';
import api from '../api';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

function EmployeeList() {
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({
    name: '',
    email: '',
    phone: '',
    departmentId: ''
  });
  const [selectedIds, setSelectedIds] = useState([]);
  const [selectMultiple, setSelectMultiple] = useState(false);
  const [attendanceForms, setAttendanceForms] = useState({});

  // States for View modal and attendance
  const [viewingEmployee, setViewingEmployee] = useState(null);
  const [employeeAttendance, setEmployeeAttendance] = useState([]);
  const [showViewModal, setShowViewModal] = useState(false);

  useEffect(() => {
    fetchEmployees();
    fetchDepartments();
  }, []);

  const fetchEmployees = () => {
    api.get('/employees')
      .then(res => {
        if (Array.isArray(res.data)) {
          setEmployees(res.data);
        } else if (res.data && Array.isArray(res.data.employees)) {
          setEmployees(res.data.employees);
        } else {
          setEmployees([]);
        }
      })
      .catch(err => console.error(err));
  };

  const fetchDepartments = () => {
    api.get('/departments')
      .then(res => setDepartments(res.data))
      .catch(err => setDepartments([]));
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this employee?')) {
      await api.delete(`/employees/${id}`);
      fetchEmployees();
    }
  };

  const handleEdit = (emp) => {
    setEditingId(emp.employeeId);
    setEditForm({
      name: emp.name,
      email: emp.email,
      phone: emp.phone,
      departmentId: emp.departmentId || emp.department?.departmentId || departments[0]?.departmentId || ''
    });
  };

  const handleEditChange = (e) => {
    setEditForm({ ...editForm, [e.target.name]: e.target.value });
  };

  const handleEditSave = async (id) => {
    if (!editForm.name || !editForm.email || !editForm.phone || !editForm.departmentId) {
      alert('All fields are required');
      return;
    }
    await api.put(`/employees/${id}`, {
      employeeId: id,
      name: editForm.name,
      email: editForm.email,
      phone: editForm.phone,
      departmentId: parseInt(editForm.departmentId, 10)
    });
    setEditingId(null);
    fetchEmployees();
  };

  const handleEditCancel = () => {
    setEditingId(null);
  };

  const handleSelect = (id) => {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedIds(employees.map(emp => emp.employeeId));
    } else {
      setSelectedIds([]);
    }
  };

  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) return;
    if (!window.confirm('Delete selected employees?')) return;
    await Promise.all(selectedIds.map(id => api.delete(`/employees/${id}`)));
    setSelectedIds([]);
    fetchEmployees();
  };

  const handleToggleSelectMultiple = () => {
    setSelectMultiple((prev) => !prev);
    setSelectedIds([]);
  };

  const handleAttendanceChange = (employeeId, e) => {
    const { name, value } = e.target;
    setAttendanceForms(prev => ({
      ...prev,
      [employeeId]: {
        ...prev[employeeId],
        [name]: value
      }
    }));
  };

  const handleSubmitAttendance = async (employeeId) => {
    const form = attendanceForms[employeeId];
    if (!form?.date || !form?.status) {
      alert('Please select date and status');
      return;
    }

    const formattedDate = new Date(form.date).toISOString();

    try {
      await api.post('/attendance', {
        employeeId: parseInt(employeeId, 10),
        date: formattedDate,
        status: form.status
      });

      alert(`Attendance marked for Employee ID ${employeeId}`);
      setAttendanceForms(prev => ({
        ...prev,
        [employeeId]: { date: '', status: '' }
      }));
    } catch (error) {
      console.error('Attendance submission failed:', error.response?.data || error.message);
      alert('Failed to mark attendance. Please check the inputs and try again.');
    }
  };

  // Fetch attendance for a specific employee
  const fetchEmployeeAttendance = async (employeeId) => {
    try {
      const res = await api.get(`/attendance/employee/${employeeId}`);
      setEmployeeAttendance(res.data);
    } catch (error) {
      console.error('Failed to fetch attendance:', error);
      setEmployeeAttendance([]);
    }
  };

  // Handle View button click
  const handleView = async (employee) => {
    setViewingEmployee(employee);
    await fetchEmployeeAttendance(employee.employeeId);
    setShowViewModal(true);
  };

  // Generate and download PDF with employee details and attendance
  const downloadPdf = () => {
    if (!viewingEmployee) return;

    const doc = new jsPDF();

    // Title
    doc.setFontSize(18);
    doc.text('Employee Details', 14, 22);

    // Employee info
    doc.setFontSize(12);
    doc.text(`Name: ${viewingEmployee.name}`, 14, 32);
    doc.text(`Email: ${viewingEmployee.email}`, 14, 40);
    doc.text(`Phone: ${viewingEmployee.phone}`, 14, 48);
    doc.text(`Department: ${viewingEmployee.department?.departmentName || 'N/A'}`, 14, 56);

    // Attendance table title
    doc.setFontSize(16);
    doc.text('Attendance Records', 14, 70);

    // Prepare attendance data for table
    const tableColumn = ["Date", "Status"];
    const tableRows = employeeAttendance.map(record => [
      new Date(record.date).toLocaleDateString(),
      record.status
    ]);

    // Add table
    autoTable(doc, {
    startY: 75,
    head: [tableColumn],
    body: tableRows,
    theme: 'grid',
    headStyles: { fillColor: [22, 160, 133] }
  });

    // Save the PDF
    doc.save(`${viewingEmployee.name}_Details.pdf`);
  };

  return (
    <div>
      <h2>Employee's List</h2>
      <button onClick={handleToggleSelectMultiple}>
        {selectMultiple ? 'Cancel Multiple Select' : 'Select Multiple'}
      </button>
      {selectMultiple && (
        <button onClick={handleBulkDelete} disabled={selectedIds.length === 0} style={{ marginLeft: 8 }}>
          Delete Selected
        </button>
      )}
      {employees.length === 0 ? (
        <p>No employees found.</p>
      ) : (
        <table>
          <thead>
            <tr>
              {selectMultiple && (
                <th>
                  <input
                    type="checkbox"
                    checked={selectedIds.length === employees.length && employees.length > 0}
                    onChange={handleSelectAll}
                  />
                </th>
              )}
              <th>Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Department</th>
              <th>Actions</th>
              <th>Attendance</th>
            </tr>
          </thead>
          <tbody>
            {employees.map(emp => (
              <tr key={emp.employeeId}>
                {selectMultiple && (
                  <td>
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(emp.employeeId)}
                      onChange={() => handleSelect(emp.employeeId)}
                    />
                  </td>
                )}
                {editingId === emp.employeeId ? (
                  <>
                    <td>
                      <input
                        name="name"
                        value={editForm.name}
                        onChange={handleEditChange}
                      />
                    </td>
                    <td>
                      <input
                        name="email"
                        value={editForm.email}
                        onChange={handleEditChange}
                      />
                    </td>
                    <td>
                      <input
                        name="phone"
                        value={editForm.phone}
                        onChange={handleEditChange}
                      />
                    </td>
                    <td>
                      <select
                        name="departmentId"
                        value={editForm.departmentId}
                        onChange={handleEditChange}
                      >
                        <option value="">Select Department</option>
                        {departments.map(d => (
                          <option key={d.departmentId} value={d.departmentId}>{d.departmentName}</option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <button onClick={() => handleEditSave(emp.employeeId)}>Save</button>
                      <button onClick={handleEditCancel}>Cancel</button>
                    </td>
                    <td></td>
                  </>
                ) : (
                  <>
                    <td>{emp.name}</td>
                    <td>{emp.email}</td>
                    <td>{emp.phone}</td>
                    <td>{emp.department?.departmentName}</td>
                    <td>
                      {!selectMultiple && (
                        <>
                          <button onClick={() => handleEdit(emp)}>Edit</button>
                          <button onClick={() => handleDelete(emp.employeeId)}>Delete</button>
                          <button onClick={() => handleView(emp)}>View</button>
                        </>
                      )}
                    </td>
                    <td>
                      <input
                        type="date"
                        name="date"
                        value={attendanceForms[emp.employeeId]?.date || ''}
                        onChange={(e) => handleAttendanceChange(emp.employeeId, e)}
                      />
                      <select
                        name="status"
                        value={attendanceForms[emp.employeeId]?.status || ''}
                        onChange={(e) => handleAttendanceChange(emp.employeeId, e)}
                      >
                        <option value="">Status</option>
                        <option value="Present">Present</option>
                        <option value="Half Day">Half Day</option>
                        <option value="Leave">Leave</option>
                      </select>
                      <button onClick={() => handleSubmitAttendance(emp.employeeId)}>Mark</button>
                    </td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {/* View Modal */}
      {showViewModal && viewingEmployee && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex',
          justifyContent: 'center', alignItems: 'center',
          zIndex: 1000
        }}>
          <div style={{ backgroundColor: 'white', padding: 20, maxWidth: 600, width: '90%', maxHeight: '80%', overflowY: 'auto' }}>
            <h3>Employee Details</h3>
            <p><strong>Name:</strong> {viewingEmployee.name}</p>
            <p><strong>Email:</strong> {viewingEmployee.email}</p>
            <p><strong>Phone:</strong> {viewingEmployee.phone}</p>
            <p><strong>Department:</strong> {viewingEmployee.department?.departmentName}</p>

            <h4>Attendance Records</h4>
            {employeeAttendance.length === 0 ? (
              <p>No attendance records found.</p>
            ) : (
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr>
                    <th style={{ border: '1px solid #ccc', padding: 8 }}>Date</th>
                    <th style={{ border: '1px solid #ccc', padding: 8 }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {employeeAttendance.map(record => (
                    <tr key={record.attendanceId}>
                      <td style={{ border: '1px solid #ccc', padding: 8 }}>{new Date(record.date).toLocaleDateString()}</td>
                      <td style={{ border: '1px solid #ccc', padding: 8 }}>{record.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            <button onClick={downloadPdf} style={{ marginRight: 10, marginTop: 20 }}>
              Download Information (PDF)
            </button>
            <button onClick={() => setShowViewModal(false)} style={{ marginTop: 20 }}>
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default EmployeeList;