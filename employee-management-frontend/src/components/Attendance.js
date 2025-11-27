import React, { useState } from 'react';
import api from '../api';

function AttendanceTracker() {
  const [employeeId, setEmployeeId] = useState('');
  const [date, setDate] = useState('');
  const [status, setStatus] = useState('');
  const [xmlData, setXmlData] = useState('');

  const submitAttendance = async () => {
    await api.post('/attendance', {
      employeeId: parseInt(employeeId),
      date,
      status
    });
    alert('Attendance submitted!');
  };

  const fetchXml = async () => {
    const response = await api.get('/attendance/xml', {
      headers: { Accept: 'application/xml' }
    });
    setXmlData(response.data);
  };

  return (
    <div>
      <h2>Attendance Tracker</h2>
      <input type="number" placeholder="Employee ID" value={employeeId} onChange={e => setEmployeeId(e.target.value)} />
      <input type="date" value={date} onChange={e => setDate(e.target.value)} />
      <select value={status} onChange={e => setStatus(e.target.value)}>
        <option value="">Select Status</option>
        <option value="Present">Present</option>
        <option value="Half Day">Half Day</option>
        <option value="Leave">Leave</option>
      </select>
      <button onClick={submitAttendance}>Submit</button>
      <button onClick={fetchXml}>Get XML</button>

      {xmlData && (
        <pre style={{ whiteSpace: 'pre-wrap', marginTop: '20px' }}>
          {xmlData}
        </pre>
      )}
    </div>
  );
}

export default AttendanceTracker;