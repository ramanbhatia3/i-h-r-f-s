import { useEffect, useState } from "react";

export default function App() {
  const [users, setUsers] = useState([]);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [pagination, setPagination] = useState({
    page: 1,
    totalCount: 0,
    totalPages: 1,
    hasPrevPage: false,
    hasNextPage: false,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Runs every time page or limit changes
  useEffect(() => {
    async function loadUsers() {
      setLoading(true);
      setError("");

      try {
        const res = await fetch(
          `http://localhost:5000/api/users?page=${page}&limit=${limit}`
        );
        if (!res.ok) throw new Error("Failed to fetch data");

        const result = await res.json();
        setUsers(result.data);
        setPagination(result.pagination);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadUsers();
  }, [page, limit]);

  return (
    <div style={{ maxWidth: 700, margin: "40px auto", fontFamily: "sans-serif" }}>
      <h2>Users List (Server-Side Pagination)</h2>

      {/* Limit dropdown */}
      <div style={{ marginBottom: 16 }}>
        <label>
          Items per page:{" "}
          <select
            value={limit}
            onChange={(e) => {
              setLimit(Number(e.target.value));
              setPage(1); // Always reset to page 1 when limit changes
            }}
          >
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={20}>20</option>
          </select>
        </label>
      </div>

      {error && <p style={{ color: "red" }}>Error: {error}</p>}

      {/* Users Table */}
      <table width="100%" border="1" cellPadding="8" style={{ borderCollapse: "collapse" }}>
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Email</th>
            <th>Role</th>
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr>
              <td colSpan="4" align="center">Loading...</td>
            </tr>
          ) : (
            users.map((user) => (
              <tr key={user.id}>
                <td>{user.id}</td>
                <td>{user.name}</td>
                <td>{user.email}</td>
                <td>{user.role}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      {/* Pagination Controls */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginTop: 16,
        }}
      >
        <span>
          Total Users: <strong>{pagination.totalCount}</strong> | Page{" "}
          <strong>{pagination.page}</strong> of{" "}
          <strong>{pagination.totalPages}</strong>
        </span>

        <div style={{ display: "flex", gap: 8 }}>
          <button
            disabled={!pagination.hasPrevPage || loading}
            onClick={() => setPage((p) => p - 1)}
          >
            Previous
          </button>
          <button
            disabled={!pagination.hasNextPage || loading}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}