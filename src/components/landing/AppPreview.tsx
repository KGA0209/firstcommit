import Image from "next/image";
import lightShot from "../../../public/brand/screens/app-light.png";
import darkShot from "../../../public/brand/screens/app-dark.png";

// A real screenshot of the app in a retro frame. The light or dark picture is shown to match the mode.
export function AppPreview() {
  return (
    <div className="retro-lg overflow-hidden rounded-[14px] bg-bg">
      <Image
        src={lightShot}
        alt="The FirstCommit issue list: issues for you, filters, difficulty chips and a Continue panel"
        className="block h-auto w-full in-data-[theme=dark]:hidden"
        sizes="(max-width: 1180px) 100vw, 1180px"
      />
      <Image
        src={darkShot}
        alt="The FirstCommit issue list in dark mode"
        className="hidden h-auto w-full in-data-[theme=dark]:block"
        sizes="(max-width: 1180px) 100vw, 1180px"
      />
    </div>
  );
}
