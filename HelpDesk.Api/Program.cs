using Microsoft.EntityFrameworkCore;
using HelpDesk.Api.Data;
using HelpDesk.Api.Services;
using HelpDesk.Api.Models;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers()
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.ReferenceHandler = System.Text.Json.Serialization.ReferenceHandler.IgnoreCycles;
    });

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlite("Data Source=helpdesk.db"));

builder.Services.AddScoped<ITicketService, TicketService>();
builder.Services.AddScoped<IAssetService, AssetService>();
builder.Services.AddScoped<IUserService, UserService>();   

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

if (app.Environment.IsDevelopment())
{
    app.UseDeveloperExceptionPage();
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();
app.UseCors("AllowAngular");
app.UseAuthorization();
app.MapControllers();


using (var scope = app.Services.CreateScope())
{
    var context = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    context.Database.EnsureCreated();
    
    if (!context.Users.Any())
    {
        var user = new User { UserID = Guid.NewGuid(), FullName = "Test User", Email = "test@example.com" };
        context.Users.Add(user);
        
        var asset = new Asset { AssetID = Guid.NewGuid(), AssetType = "Home", AssetName = "Test House", Description = "Test description" };
        context.Assets.Add(asset);
        
        var ticket = new Ticket { 
            TicketID = Guid.NewGuid(), 
            UserID = user.UserID, 
            AssetID = asset.AssetID, 
            Title = "Test Ticket", 
            Description = "Test description", 
            Priority = "Medium", 
            Status = "Open" 
        };
        context.Tickets.Add(ticket);
        
        context.SaveChanges();
    }
}

app.Run();