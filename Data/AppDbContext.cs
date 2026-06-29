using Microsoft.EntityFrameworkCore;
using we_ccp_project.Models;

namespace we_ccp_project.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
        {
        }

        public DbSet<Booking> Bookings => Set<Booking>();
    }
}
