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
    <aside aria-label="Demo settings" className="bg-night text-cream text-sm flex flex-wrap justify-center items-center gap-x-4 gap-y-1 py-2 px-4">
      <div>
        <label htmlFor="demo-user" className="font-medium mr-2">Demo as:</label>
        <select
          id="demo-user"
          value={userId || ""}
          onChange={handleChange}
          className="rounded p-1 bg-cream text-night"
        >
          <option value="">Choose someone</option>
          {users.map((u) => (
            <option key={u.id} value={u.id}>{u.name}</option>
          ))}
        </select>
      </div>
      <p className="max-sm:hidden">Sample data, resets every night</p>
      <p className="sm:hidden">Resets nightly</p>
    </aside>
  );
}

export default DemoUserSwitcher;