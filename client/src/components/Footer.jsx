const SOURCE_CODE = "https://github.com/tamberdi/cafecito-project";
const GITHUB_PROFILE = "https://github.com/tamberdi";

function Footer() {
  return (
    <footer className="border-t mt-16 py-6 px-4 text-sm text-gray-600 flex flex-wrap justify-center gap-x-6 gap-y-2">
      <p>Built by Tamara Berdichevsky</p>
      <a href={SOURCE_CODE} className="text-blue-600 underline">View the code</a>
      <a href={GITHUB_PROFILE} className="text-blue-600 underline">My GitHub</a>
    </footer>
  );
}

export default Footer;