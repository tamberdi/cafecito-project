import { useState, useEffect } from "react";
import { apiFetch } from "../api/client";
import { useUser } from "../context/UserContext";

// Loads everything you need to walk down the street: your neighbors, your own languages,
// and the partnerships you already have. "street" is null until all three arrive.
export function useStreet() {
  const { userId } = useUser();
  const [street, setStreet] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let changed = false; // true if you switch people or leave before the answer arrives

    Promise.all([
      apiFetch(userId ? `/users?currentUserId=${userId}` : "/users"),
      userId ? apiFetch(`/languages/user/${userId}`) : [],
      userId ? apiFetch(`/partnerships/user/${userId}`) : [],
    ])
      .then(([neighbors, myLanguages, partnerships]) => {
        if (changed) return;
        setStreet({ neighbors, myLanguages, partnerships });
        setError("");
      })
      .catch(() => {
        if (!changed) setError("The street didn't load. Reload the page to try again.");
      });

    return () => { changed = true; };
  }, [userId]);

  // After you knock, add the new partnership without loading everything again
  function addPartnership(partnership) {
    setStreet((old) => ({ ...old, partnerships: [...old.partnerships, partnership] }));
  }

  return { street, error, addPartnership };
}
