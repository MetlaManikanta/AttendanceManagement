namespace EmployeeManagementAPI.Models
{
    public class AttendanceDto
    {
        public int EmployeeId { get; set; }
        public DateTime Date { get; set; }
        public string Status { get; set; }
    }
}
