using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SmartQueue.Data;
using SmartQueue.DTOs;

namespace SmartQueue.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class DoctorsController : ControllerBase
    {
        private readonly AppDbContext _context;

        public DoctorsController(AppDbContext context)
        {
            _context = context;
        }

        [HttpPost]
        public async Task<IActionResult> CreateDoctor(CreateDoctorDto dto)
        {
            var department = await _context.Departments
                .FindAsync(dto.DepartmentId);

            if (department == null)
                return BadRequest("Invalid department.");

            var doctor = new Doctor
            {
                Name = dto.Name,
                Specialization = dto.Specialization,
                Phone = dto.Phone,
                Email = dto.Email,
                DepartmentId = dto.DepartmentId,
                IsAvailable = true
            };

            _context.Doctors.Add(doctor);

            await _context.SaveChangesAsync();

            return Ok(new DoctorResponseDto
            {
                Id = doctor.Id,
                Name = doctor.Name,
                Specialization = doctor.Specialization,
                Phone = doctor.Phone,
                Email = doctor.Email,
                IsAvailable = doctor.IsAvailable,
                Department = new DepartmentResponseDto
                {
                    Id = department.Id,
                    Name = department.Name
                }
            });
        }

        [HttpGet]
        public async Task<IActionResult> GetDoctors()
        {
            var doctors = await _context.Doctors
                .Include(d => d.Department)
                .Select(d => new
                {
                    d.Id,
                    d.Name,
                    d.Specialization,
                    d.Email,
                    d.Phone,
                    Department = d.Department.Name,
                    d.IsAvailable
                })
                .ToListAsync();

            return Ok(doctors);
        }
    }
}
