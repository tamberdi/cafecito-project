function Landing() {
  return (
    <div className="max-w-md mx-auto mt-16 p-6 text-center">
      <h1 className="text-4xl font-bold text-blue-600 mb-2">Cafecito</h1>
      <p className="text-gray-500 mb-10">
        Practice a new language like you're catching up with a friend — no pressure, just consistent conversation.
      </p>

      <div className="flex justify-center gap-8 mb-10">
        <div className="w-24">
          <div className="text-2xl mb-1">🗣️</div>
          <p className="text-xs font-medium">Find a partner</p>
          <p className="text-xs text-gray-400">Matched by language and timezone</p>
        </div>
        <div className="w-24">
          <div className="text-2xl mb-1">📝</div>
          <p className="text-xs font-medium">Log sessions</p>
          <p className="text-xs text-gray-400">Quick notes, right after you talk</p>
        </div>
        <div className="w-24">
          <div className="text-2xl mb-1">🔥</div>
          <p className="text-xs font-medium">Build a streak</p>
          <p className="text-xs text-gray-400">Stay consistent, see your progress</p>
        </div>
      </div>

      <div className="border rounded p-4 text-left">
        <h2 className="font-medium mb-1">This is a demo</h2>
        <p className="text-sm text-gray-600">
          Cafecito is filled with sample users so you can explore it. Pick someone from the
          “Demo as” menu in the top right, then try Browse, Dashboard and Profile.
        </p>
        <p className="text-sm text-gray-600 mt-2"> Change anything you like: the sample data resets every night. 
          Sign-up opens once real login is added.</p>
      </div>
    </div>
  );
}

export default Landing;