using Microsoft.EntityFrameworkCore;
using SmartQueue.Models;

namespace SmartQueue.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options)
        : base(options)
    {
    }

    public DbSet<Patient> Patients => Set<Patient>();
    public DbSet<Department> Departments => Set<Department>();
    public DbSet<Token> Tokens => Set<Token>();
    public DbSet<PatientJourney> PatientJourneys => Set<PatientJourney>();
    public DbSet<FlowEvent> FlowEvents => Set<FlowEvent>();
    public DbSet<Bottleneck> Bottlenecks => Set<Bottleneck>();
    public DbSet<Doctor> Doctors => Set<Doctor>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<Department>()
            .HasData(
                new Department { Id = 1, Name = "Registration" },
                new Department { Id = 2, Name = "Doctor" },
                new Department { Id = 3, Name = "Laboratory" },
                new Department { Id = 4, Name = "Pharmacy" }
            );
    }
}
