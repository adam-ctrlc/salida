import Link from "next/link";
import SearchOffIcon from "@material-symbols/svg-400/rounded/search_off.svg";
import { Button } from "@/components/ui/button";

export const metadata = { title: "Page Not Found" };

export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center p-4 text-center">
      <SearchOffIcon className="size-20 text-violet-500 md:size-24" />
      <h1 className="mt-4 text-3xl font-black tracking-tight text-white md:text-5xl">Page Not Found</h1>
      <p className="mt-3 max-w-md text-base text-gray-300 md:text-lg">
        The link may be old, or the page may have moved.
      </p>
      <Button
        asChild
        className="mt-6 h-12 rounded-full bg-violet-600 px-8 text-base font-bold text-white hover:bg-violet-500"
      >
        <Link href="/">Back to Home</Link>
      </Button>
    </div>
  );
}
