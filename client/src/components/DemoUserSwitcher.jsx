import { useState, useEffect } from "react";
import { apiFetch } from "../api/client";
import { useUser } from "../context/UserContext";

// The strip at the top of every page. It says this is a demo and lets visitors switch people.
function DemoUserSwitcher() {
  const { userId, setUserId } = useUser();
  const [users, setUsers] = useState([]);

  useEffect(() => {
    apiFetch("/users").then(setUsers).catch(() => {});
  }, []);

  function handleChange(e) {
    const value = e.target.value;
    setUserId(value ? parseInt(value) : null);
  }

  return (
    <div className="bg-amber-50 text-amber-900 text-sm flex flex-wrap justify-center items-center gap-x-4 gap-y-1 py-2 px-4">
      <div>
        <label htmlFor="demo-user" className="font-medium mr-2">Demo as:</label>
        <select
          id="demo-user"
          value={userId || ""}
          onChange={handleChange}
          className="border border-amber-900 rounded p-1 bg-white"
        >
          <option value="">Choose someone</option>
          {users.map((u) => (
            <option key={u.id} value={u.id}>{u.name}</option>
          ))}
        </select>
      </div>
      <p>Sample data, resets every night</p>
    </div>
  );
}

export default DemoUserSwitcher;