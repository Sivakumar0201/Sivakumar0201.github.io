const samples = {
api: {
  title: "OrdersController.cs",
  note: "Example: thin controller, dependency injection, asynchronous service call, and clear HTTP responses.",
  code: `using Microsoft.AspNetCore.Mvc;

[ApiController]
[Route("api/[controller]")]
public sealed class OrdersController : ControllerBase
{
    private readonly IOrderService _orders;

    public OrdersController(IOrderService orders)
        => _orders = orders;

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<OrderDto>> Get(
        Guid id, CancellationToken cancellationToken)
    {
        var order = await _orders.GetByIdAsync(
            id, cancellationToken);

        return order is null ? NotFound() : Ok(order);
    }
}`
},
security: {
  title: "AuthorizationSetup.cs",
  note: "Example: policy-based authorization. In a real application, define claims and roles with the identity provider and security team.",
  code: `builder.Services.AddAuthorization(options =>
{
    options.AddPolicy("Orders.Read", policy =>
    {
        policy.RequireAuthenticatedUser();
        policy.RequireClaim("scope", "orders.read");
    });

    options.AddPolicy("Orders.Manage", policy =>
    {
        policy.RequireAuthenticatedUser();
        policy.RequireRole("OrderAdmin");
    });
});

// Apply a policy to an endpoint:
// [Authorize(Policy = "Orders.Read")]`
},
react: {
  title: "StatusSummary.jsx",
  note: "Example: small reusable React component with explicit props and accessible status text.",
  code: `export function StatusSummary({ title, count, status }) {
  return (
    <section className="status-card"
             aria-label={title}>
      <p className="status-card__label">{title}</p>
      <strong className="status-card__count">
        {count.toLocaleString()}
      </strong>
      <span className="status-card__status">
        {status}
      </span>
    </section>
  );
}`
},
sql: {
  title: "OrdersByDate.sql",
  note: "Example: parameterized date filtering and a supporting index. Validate the execution plan and selectivity against the actual workload.",
  code: `-- Parameterized query example
SELECT OrderId, CustomerId, CreatedUtc, Status
FROM dbo.Orders
WHERE CreatedUtc >= @StartUtc
  AND CreatedUtc <  @EndUtc
ORDER BY CreatedUtc DESC;

-- Candidate index (confirm with execution plan)
CREATE INDEX IX_Orders_CreatedUtc
ON dbo.Orders (CreatedUtc)
INCLUDE (CustomerId, Status);`
},
test: {
  title: "OrdersControllerTests.cs",
  note: "Example: isolated unit test using a mocked service to verify the controller's not-found behavior.",
  code: ` [Fact]
public async Task Get_ReturnsNotFound_WhenOrderIsMissing()
{
    var service = new Mock<IOrderService>();
    service.Setup(x => x.GetByIdAsync(
            It.IsAny<Guid>(), It.IsAny<CancellationToken>()))
        .ReturnsAsync((OrderDto?)null);

    var controller = new OrdersController(service.Object);

    var result = await controller.Get(
        Guid.NewGuid(), CancellationToken.None);

    Assert.IsType<NotFoundResult>(result.Result);
}`
}
};

const codeContent = document.getElementById("codeContent");
const codeTitle = document.getElementById("codeTitle");
const codeNote = document.getElementById("codeNote");
const copyButton = document.getElementById("copyCode");

function showSample(key) {
  const sample = samples[key];
  codeTitle.textContent = sample.title;
  codeContent.textContent = sample.code;
  codeNote.textContent = sample.note;
  document.querySelectorAll(".code-tab").forEach(button => {
    const selected = button.dataset.sample === key;
    button.classList.toggle("active", selected);
    button.setAttribute("aria-selected", String(selected));
  });
}
document.querySelectorAll(".code-tab").forEach(button => {
  button.addEventListener("click", () => showSample(button.dataset.sample));
});
copyButton.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(codeContent.textContent);
    copyButton.textContent = "Copied!";
    setTimeout(() => copyButton.textContent = "Copy code", 1400);
  } catch {
    copyButton.textContent = "Select code to copy";
  }
});
const menuToggle = document.getElementById("menuToggle");
const nav = document.getElementById("nav");
menuToggle.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(open));
});
nav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
  nav.classList.remove("open");
  menuToggle.setAttribute("aria-expanded", "false");
}));
document.getElementById("year").textContent = new Date().getFullYear();
showSample("api");
