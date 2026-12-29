const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors()); // Allow frontend requests
app.use(express.json());

// 1. Fake database with 47 users
const users = Array.from({ length: 47 }, (_, i) => ({
  id: i + 1,
  name: `User ${i + 1}`,
  email: `user${i + 1}@example.com`,
  role: i % 5 === 0 ? "Admin" : "Member",
}));

// 2. API Route: GET http://localhost:5000/api/users?page=1&limit=10
app.get("/api/users", (req, res) => {
  // Read page and limit from the URL query string
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.max(1, Math.min(100, parseInt(req.query.limit, 10) || 10));

  // Total items & pages
  const totalCount = users.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / limit));
  const safePage = Math.min(page, totalPages);

  // Calculate which slice of users to send back
  const startIndex = (safePage - 1) * limit;
  const endIndex = startIndex + limit;
  const data = users.slice(startIndex, endIndex);

  // Send JSON response with data + pagination info
  res.status(200).json({
    data: data,
    pagination: {
      page: safePage,
      limit: limit,
      totalCount: totalCount,
      totalPages: totalPages,
      hasPrevPage: safePage > 1,
      hasNextPage: safePage < totalPages,
    },
  });
});

// 3. Start the server
const PORT = 5000;
app.listen(PORT, () => {
  console.log(`Backend running at http://localhost:${PORT}`);
});