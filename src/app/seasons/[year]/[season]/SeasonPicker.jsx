"use client";

import { useRouter } from "next/navigation";
import ChevronLeft from "@material-symbols/svg-400/rounded/chevron_left.svg";
import ChevronRight from "@material-symbols/svg-400/rounded/chevron_right.svg";
import IconButton from "@/components/ui/IconButton";
import PillTabs from "@/components/ui/PillTabs";
import Select from "@/components/ui/Select";
import { FIRST_YEAR, SEASONS, getLastYear, seasonPath, shiftSeason } from "@/lib/seasons";

export default function SeasonPicker({ year, season }) {
  const router = useRouter();
  const go = (next) => router.push(seasonPath(next));
  const previous = shiftSeason({ year, season }, -1);
  const next = shiftSeason({ year, season }, 1);
  const lastYear = getLastYear();
  const years = Array.from({ length: lastYear - FIRST_YEAR + 1 }, (_, i) => {
    const value = String(lastYear - i);
    return { value, label: value };
  });

  return (
    <div className="mt-4 flex flex-wrap items-center gap-2">
      <Select
        ariaLabel="Year"
        value={year}
        onChange={(value) => go({ year: value, season })}
        options={years}
        className="w-28"
        triggerClassName="h-10! border-0 bg-white/10 font-bold dark:bg-white/10"
      />
      <PillTabs
        label="Season"
        options={SEASONS}
        value={season}
        onChange={(value) => go({ year, season: value })}
        className="h-10 min-w-0 max-sm:order-last max-sm:w-full max-sm:[&>button]:flex-1 max-sm:[&>button]:px-0"
      />
      <div className="flex max-sm:ml-auto">
        <IconButton icon={ChevronLeft} label="Previous Season" disabled={!previous} onClick={() => go(previous)} />
        <IconButton icon={ChevronRight} label="Next Season" disabled={!next} onClick={() => go(next)} />
      </div>
    </div>
  );
}
