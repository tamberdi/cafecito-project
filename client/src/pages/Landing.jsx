import { useNavigate } from "react-router-dom";
import { useUser } from "../context/UserContext";

// Reina is the first sample person. The nightly reset keeps her there.
const REINA_ID = 1;

function Landing() {
  const { setUserId } = useUser();
  const navigate = useNavigate();

  function tryAsReina() {
    setUserId(REINA_ID);
    navigate("/dashboard");
  }

  return (
    <div className="max-w-md mx-auto mt-16 p-6 text-center">
      <h1 className="text-4xl font-bold text-blue-600 mb-2">Cafecito</h1>
      <p className="text-gray-600 mb-6">
        Practice a new language like you're catching up with a friend — no pressure, just consistent conversation.
      </p>

      <button
        type="button"
        onClick={tryAsReina}
        className="bg-blue-600 text-white font-medium py-3 px-6 rounded mb-2"
      >
        Try it as Reina
      </button>
      <p className="text-sm text-gray-600 text-balance mb-10">
        She speaks Spanish and practices English with Ben.
      </p>

      <div className="flex justify-center gap-8 mb-10">
        <div className="w-24">
          <div className="text-2xl mb-1">🗣️</div>
          <p className="text-xs font-medium">Find a partner</p>
          <p className="text-xs text-gray-600">Matched by language and timezone</p>
        </div>
        <div className="w-24">
          <div className="text-2xl mb-1">📝</div>
          <p className="text-xs font-medium">Log sessions</p>
          <p className="text-xs text-gray-600">Quick notes, right after you talk</p>
        </div>
        <div className="w-24">
          <div className="text-2xl mb-1">🔥</div>
          <p className="text-xs font-medium">Build a streak</p>
          <p className="text-xs text-gray-600">Stay consistent, see your progress</p>
        </div>
      </div>

      <div className="border rounded p-4 text-left">
        <h2 className="font-medium mb-1">This is a demo</h2>
        <p className="text-sm text-gray-600">
          Everyone here is a sample person. To see the other side of a partnership, switch people
          in the “Demo as” menu at the top of the page.
        </p>
        <p className="text-sm text-gray-600 mt-2">
          Change anything you like: the sample data resets every night. Sign-up opens once real login is added.
        </p>
      </div>
    </div>
  );
}

export default Landing;