using System;
using System.ComponentModel.DataAnnotations;

namespace we_ccp_project.Models
{
    public class Booking
    {
        public int Id { get; set; }

        [Required]
        [StringLength(100)]
        public string FullName { get; set; } = string.Empty;

        [Required]
        [EmailAddress]
        public string Email { get; set; } = string.Empty;

        [Required]
        [Phone]
        public string Phone { get; set; } = string.Empty;

        [Required]
        [StringLength(50)]
        public string EVModel { get; set; } = string.Empty;

        [Required]
        [StringLength(20)]
        public string BookingType { get; set; } = "Rental"; // Rental or Service

        [Required]
        public DateTime BookingDate { get; set; }

        [Range(1, 30)]
        public int DaysOrSlots { get; set; } = 1; // Number of days for rent, or slot hours/type

        [Required]
        public decimal TotalPrice { get; set; }

        [Required]
        [StringLength(20)]
        public string Status { get; set; } = "Pending"; // Pending, Confirmed, Completed, Cancelled

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }
}
