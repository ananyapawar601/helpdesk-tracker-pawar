using Microsoft.EntityFrameworkCore;
using HelpDesk.Api.Data;
using HelpDesk.Api.Services;
using HelpDesk.Api.Models;

var builder = WebApplication.CreateBuilder(args);

// ✅ Configure controllers and JSON handling
builder.Services.AddControllers()
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.ReferenceHandler = System.Text.Json.Serialization.ReferenceHandler.IgnoreCycles;
    });

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// ✅ SQLite database
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlite("Data Source=helpdesk.db"));

// ✅ Register services
builder.Services.AddScoped<ITicketService, TicketService>();
builder.Services.AddScoped<IAssetService, AssetService>();
builder.Services.AddScoped<IUserService, UserService>();

// ✅ CORS (for Angular frontend)
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAngular", policy =>
    {
        policy.WithOrigins("http://localhost:4200")
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});

var app = builder.Build();

// ✅ Swagger + Dev setup
if (app.Environment.IsDevelopment())
{
    app.UseDeveloperExceptionPage();
    app.UseSwagger();
    app.UseSwaggerUI();

    // Disable HTTPS redirect during local dev (simplifies Angular connection)
    // app.UseHttpsRedirection();
}
else
{
    app.UseHttpsRedirection();
}

app.UseCors("AllowAngular");
app.UseAuthorization();
app.MapControllers();

// ✅ Seed data if DB empty
// using Microsoft.EntityFrameworkCore;

using (var scope = app.Services.CreateScope())
{
    var context = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    context.Database.Migrate();  // ← use migrations instead of EnsureCreated

    if (!context.Users.Any())
    {
        var user = new User { UserID = Guid.NewGuid(), FullName = "Test User", Email = "test@example.com", IsActive = true };
        context.Users.Add(user);

        var asset = new Asset
        {
            AssetID = Guid.NewGuid(),
            AssetType = "Property",
            AssetName = "Test House",
            Description = "Test description",
            IsActive = true
        };
        context.Assets.Add(asset);

        var ticket = new Ticket
        {
            TicketID = Guid.NewGuid(),
            UserID = user.UserID,
            AssetID = asset.AssetID,
            Title = "Test Ticket",
            Description = "Test description",
            Priority = "Medium",
            Status = "Open",
            CreatedDate = DateTime.UtcNow,
            LastUpdatedDate = DateTime.UtcNow
        };
        context.Tickets.Add(ticket);

        context.SaveChanges();
    }
}


app.Run();
