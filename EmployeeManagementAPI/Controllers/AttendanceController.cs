using Microsoft.AspNetCore.Mvc;
using EmployeeManagementAPI.Models;
using System.Collections.Generic;
using System.Linq;
using System.Xml.Serialization;
using System.IO;
using System.Text;
using EmployeeManagementAPI.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;

namespace EmployeeManagementAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AttendanceController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        public AttendanceController(ApplicationDbContext context)
        {
            _context = context;
        }


        // [HttpPost]
        // public IActionResult AddAttendance([FromBody] Attendance attendance)
        // {
        //     // Basic null check
        //     if (attendance == null)
        //     {
        //         return BadRequest("Attendance data is missing.");
        //     }

        //     // Validate required fields
        //     if (attendance.EmployeeId <= 0)
        //     {
        //         return BadRequest("Invalid EmployeeId.");
        //     }

        //     if (attendance.Date == default)
        //     {
        //         return BadRequest("Invalid Date.");
        //     }

        //     if (string.IsNullOrWhiteSpace(attendance.Status))
        //     {
        //         return BadRequest("Status is required.");
        //     }

        //     // Optional: Log incoming data for debugging
        //     Console.WriteLine($"Received Attendance: EmployeeId={attendance.EmployeeId}, Date={attendance.Date}, Status={attendance.Status}");

        //     // Assign ID and store
        //     attendance.AttendanceId = _attendanceRecords.Count + 1;
        //     _attendanceRecords.Add(attendance);

        //     return Ok(attendance);
        // }
        [HttpPost]
        public async Task<IActionResult> AddAttendance([FromBody] AttendanceDto dto)
        {
            if (dto == null || dto.EmployeeId <= 0 || string.IsNullOrWhiteSpace(dto.Status) || dto.Date == default)
                return BadRequest("Invalid attendance data.");

            var attendance = new Attendance
            {
                EmployeeId = dto.EmployeeId,
                Date = dto.Date,
                Status = dto.Status
            };

            try
            {
                _context.Attendances.Add(attendance);
                await _context.SaveChangesAsync();
            }
            catch (Exception ex)
            {
                Console.WriteLine("DB Save Error: " + ex.Message);
                return StatusCode(500, "Internal server error");
            }


            return Ok(attendance);
        }

        [HttpGet("employee/{employeeId}")]
        public IActionResult GetAttendanceByEmployee(int employeeId)
        {
            var records = _context.Attendances
                .Where(a => a.EmployeeId == employeeId)
                .OrderByDescending(a => a.Date)
                .ToList();
            return Ok(records);
        }

        [HttpGet("xml")]
        public IActionResult GetAttendanceXml()
        {
            var records = _context.Attendances.ToList();
            var serializer = new XmlSerializer(typeof(List<Attendance>));
            using var stream = new MemoryStream();
            serializer.Serialize(stream, records);
            string xml = Encoding.UTF8.GetString(stream.ToArray());
            return Content(xml, "application/xml");
        }

    }
}