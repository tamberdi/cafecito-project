const SOURCE_CODE = "https://github.com/tamberdi/cafecito-project";
const GITHUB_PROFILE = "https://github.com/tamberdi";

function Footer() {
  return (
    <footer className="flex-1 bg-night text-cream py-6 px-4 text-sm flex flex-wrap justify-center content-start gap-x-6 gap-y-2">
      <p>Built by Tamara Berdichevsky</p>
      <a href={SOURCE_CODE} className="underline">View the code</a>
      <a href={GITHUB_PROFILE} className="underline">My GitHub</a>
    </footer>
  );
}

export default Footer;