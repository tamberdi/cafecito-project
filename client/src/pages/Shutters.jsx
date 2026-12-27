import { useEffect, useRef, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { apiFetch } from "../api/client";
import { useUser } from "../context/UserContext";
import EmptyStreet from "../components/EmptyStreet";
import Pill from "../components/Pill";
import ShutterWindow from "../components/ShutterWindow";
import { houseFor } from "../data/houses";
import { useStreet } from "../utils/useStreet";

const REASONS = ["Unkind or rude", "Not here to practice a language", "Made me uncomfortable", "Something else"];

// Block a neighbor, and report them too if you want
function Shutters() {
  const id = Number(useParams().id);
  const { userId } = useUser();
  const { street, error } = useStreet();

  const [reason, setReason] = useState("");
  const [note, setNote] = useState("");
  const [block, setBlock] = useState(null); // the saved block, once the shutters are closed
  const [reported, setReported] = useState(false);
  const [problem, setProblem] = useState("");
  const [saving, setSaving] = useState(false);
  const title = useRef(null);

  // The buttons change when the shutters close, so move keyboard focus to the new title
  useEffect(() => {
    if (block) title.current?.focus();
  }, [block]);

  if (id === userId) return <Navigate to="/profile" replace />;
  if (error) return <EmptyStreet role="alert">{error}</EmptyStreet>;
  if (!street) return <EmptyStreet role="status">One moment. The first visit can take a minute.</EmptyStreet>;

  const neighbor = street.neighbors.find((person) => person.id === id);
  if (!neighbor) {
    return <EmptyStreet>Nobody lives here. <Link to="/browse" className="underline">Back to the street</Link></EmptyStreet>;
  }
  const firstName = neighbor.name.split(" ")[0];

  async function closeShutters(withReport) {
    if (!userId) {
      setProblem("First choose who you are in “Demo as,” at the top of the page.");
      return;
    }
    setProblem("");
    setSaving(true);
    try {
      if (withReport) {
        await apiFetch("/safety/reports", {
          method: "POST",
          body: JSON.stringify({
            reporterId: userId,
            reportedId: id,
            reason: [reason, note.trim()].filter(Boolean).join(": "),
          }),
        });
      }
      const saved = await apiFetch("/safety/blocks", {
        method: "POST",
        body: JSON.stringify({ blockerId: userId, blockedId: id }),
      });
      setReported(withReport);
      setBlock(saved);
    } catch {
      setProblem("That didn’t go through. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  async function openAgain() {
    try {
      await apiFetch(`/safety/blocks/${block.id}`, { method: "DELETE" });
      setBlock(null);
      setProblem("");
    } catch {
      setProblem("They’re stuck. Please try again.");
    }
  }

  return (
    <div className="grid overflow-hidden lg:min-h-[clamp(600px,100svh-43px,960px)] lg:grid-cols-2">
      <title>Close your shutters | Cafecito</title>

      <ShutterWindow
        mine={houseFor(userId ?? 3)}
        theirs={houseFor(id)}
        closed={Boolean(block)}
        className="h-[clamp(200px,30svh,320px)] w-full lg:h-[76svh] lg:max-h-[700px] lg:self-center"
      />

      <div className="plaque z-10 m-4 lg:mt-28 lg:mr-[8%] lg:mb-8 lg:ml-0 lg:max-w-[610px] lg:self-center">
        {block ? (
          <>
            <h1 ref={title} tabIndex={-1} className="plaque-title">Your shutters are closed</h1>
            <p className="my-4 text-lg font-medium">
              {firstName} won’t see your house or be able to knock. We won’t tell them.
              {reported && " Thank you for telling us what happened."}
            </p>
            {problem && <p role="alert" className="mb-4 font-semibold text-chile">{problem}</p>}
            <div className="flex flex-wrap gap-3">
              <Pill kind="rosa" to="/browse" className="px-7">Back to the street</Pill>
              <Pill onClick={openAgain}>Open them again</Pill>
            </div>
          </>
        ) : (
          <form onSubmit={(e) => { e.preventDefault(); closeShutters(true); }}>
            <h1 className="plaque-title">Close your shutters to {firstName}</h1>
            <p className="mt-2 text-lg font-medium">{firstName} won’t see your house or be able to knock again. We won’t tell them.</p>

            <fieldset className="mt-5">
              <legend className="font-semibold text-soft">What happened? You can skip this.</legend>
              {REASONS.map((option) => (
                <label key={option} className="mt-2 flex cursor-pointer items-center gap-3 text-lg font-medium has-checked:font-bold">
                  <input
                    type="radio"
                    name="reason"
                    value={option}
                    checked={reason === option}
                    onChange={(e) => setReason(e.target.value)}
                    className="size-5.5 shrink-0 accent-enamel"
                  />
                  {option}
                </label>
              ))}
            </fieldset>

            <label className="mt-5 block font-semibold text-soft">
              Anything we should know? Only Cafecito reads this.
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                maxLength={400}
                className="mt-1 block w-full border-b-3 border-night py-1.5 text-lg text-night focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-enamel"
              />
            </label>

            {problem && <p role="alert" className="mt-4 font-semibold text-chile">{problem}</p>}

            <div className="mt-6 flex flex-wrap gap-3">
              <Pill kind="red" type="submit" disabled={saving}>Close and report</Pill>
              <Pill onClick={() => closeShutters(false)} disabled={saving}>Just close them</Pill>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export default Shutters;
