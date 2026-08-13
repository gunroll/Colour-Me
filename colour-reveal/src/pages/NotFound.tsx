import { Link } from "react-router-dom";
import Header from "../components/Header";

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col bg-[#fbfaf6]">
      <Header />
      <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
        <p className="text-sm font-medium tracking-wide text-neutral-400">
          PAGE NOT FOUND
        </p>
        <Link
          to="/"
          className="rounded-full bg-neutral-900 px-6 py-2.5 text-sm font-medium text-white"
        >
          BACK HOME
        </Link>
      </div>
    </div>
  );
}
