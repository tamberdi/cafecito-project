// A night sky with one message, for when there's nothing to show: still loading, or something went wrong.
function EmptyStreet({ role, children }) {
  return (
    <div>
      <h1 className="sr-only">Calle Cafecito</h1>
      <div className="sky-night grid place-items-center h-[60svh] p-8 text-center text-balance">
        <div role={role} className="animate-late font-sign text-4xl text-white">{children}</div>
      </div>
      <div className="sidewalk bg-night h-16" />
    </div>
  );
}

export default EmptyStreet;
