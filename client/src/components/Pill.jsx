import { Link } from "react-router-dom";

const KINDS = {
  rosa: "border-rosa bg-rosa px-10 text-xl text-white hover:border-night hover:bg-night",
  red: "border-chile bg-chile px-6 text-lg text-white hover:border-night hover:bg-night",
  outline: "border-enamel px-6 text-lg text-enamel hover:bg-enamel hover:text-white",
};

// The round buttons. With "to" it's a link to another page, without it it's a button.
function Pill({ kind = "outline", to, className = "", ...props }) {
  const classes = `inline-flex min-h-13 items-center justify-center rounded-full border-2 text-center font-bold cursor-pointer focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-enamel disabled:opacity-60 ${KINDS[kind]} ${className}`;
  return to ? <Link to={to} className={classes} {...props} /> : <button type="button" className={classes} {...props} />;
}

export default Pill;
