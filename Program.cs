using Microsoft.EntityFrameworkCore;
using we_ccp_project.Data;
using we_ccp_project.Models;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
var connectionString = builder.Configuration.GetConnectionString("DefaultConnection") 
    ?? "Data Source=ecodrive.db";

builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlite(connectionString));

// Add CORS policies to allow frontend requests
builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(policy =>
    {
        policy.AllowAnyOrigin()
              .AllowAnyMethod()
              .AllowAnyHeader();
    });
});

var app = builder.Build();

// Configure the HTTP request pipeline.
app.UseDefaultFiles(); // Enables index.html as the default file
app.UseStaticFiles();  // Serves files from wwwroot
app.UseCors();

// Automatically create database schema on application start
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    db.Database.EnsureCreated();
}

// REST API Endpoints for Booking CRUD Operations

// 1. CREATE Booking
app.MapPost("/api/bookings", async (Booking booking, AppDbContext db) =>
{
    if (booking == null)
    {
        return Results.BadRequest("Invalid booking data.");
    }

    // Set default initial state
    booking.Status = "Pending";
    booking.CreatedAt = DateTime.UtcNow;

    // Server-side validation
    if (string.IsNullOrWhiteSpace(booking.FullName) ||
        string.IsNullOrWhiteSpace(booking.Email) ||
        string.IsNullOrWhiteSpace(booking.Phone) ||
        string.IsNullOrWhiteSpace(booking.EVModel))
    {
        return Results.BadRequest("Required fields are missing.");
    }

    db.Bookings.Add(booking);
    await db.SaveChangesAsync();

    return Results.Created($"/api/bookings/{booking.Id}", booking);
});

// 2. READ All Bookings (Get list)
app.MapGet("/api/bookings", async (AppDbContext db) =>
{
    var bookings = await db.Bookings.OrderByDescending(b => b.CreatedAt).ToListAsync();
    return Results.Ok(bookings);
});

// 3. READ Single Booking Details
app.MapGet("/api/bookings/{id:int}", async (int id, AppDbContext db) =>
{
    var booking = await db.Bookings.FindAsync(id);
    return booking is not null ? Results.Ok(booking) : Results.NotFound();
});

// 4. UPDATE Booking Status (Confirm / Complete / Cancel)
app.MapPut("/api/bookings/{id:int}", async (int id, BookingUpdateDto updateDto, AppDbContext db) =>
{
    var booking = await db.Bookings.FindAsync(id);
    if (booking is null)
    {
        return Results.NotFound();
    }

    if (string.IsNullOrWhiteSpace(updateDto.Status))
    {
        return Results.BadRequest("Status cannot be empty.");
    }

    // Validate allowed statuses
    var allowedStatuses = new[] { "Pending", "Confirmed", "Completed", "Cancelled" };
    if (!allowedStatuses.Contains(updateDto.Status))
    {
        return Results.BadRequest($"Invalid status. Allowed values: {string.Join(", ", allowedStatuses)}");
    }

    booking.Status = updateDto.Status;
    await db.SaveChangesAsync();

    return Results.Ok(booking);
});

// 5. DELETE Booking
app.MapDelete("/api/bookings/{id:int}", async (int id, AppDbContext db) =>
{
    var booking = await db.Bookings.FindAsync(id);
    if (booking is null)
    {
        return Results.NotFound();
    }

    db.Bookings.Remove(booking);
    await db.SaveChangesAsync();

    return Results.NoContent();
});

app.Run();

// Data Transfer Object for Status Updates
public record BookingUpdateDto(string Status);
