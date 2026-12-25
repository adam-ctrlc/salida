import WarningIcon from "@material-symbols/svg-400/rounded/warning.svg";
import { Button } from "@/components/ui/button";

export default function ErrorDisplay({ title = "Error", message, retryAction, retryText = "Try Again" }) {
  return (
    <div role="alert" className="flex min-h-[60vh] flex-col items-center justify-center p-4 text-center">
      <WarningIcon className="size-20 text-violet-500 md:size-24" />
      <h2 className="mt-4 text-3xl font-black tracking-tight text-white md:text-5xl">{title}</h2>
      {message && <p className="mt-3 max-w-md text-base text-gray-300 md:text-lg">{message}</p>}
      {retryAction && (
        <Button
          onClick={retryAction}
          className="mt-6 h-12 cursor-pointer rounded-full bg-violet-600 px-8 text-base font-bold text-white hover:bg-violet-500"
        >
          {retryText}
        </Button>
      )}
    </div>
  );
}
