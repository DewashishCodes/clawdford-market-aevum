import { FareChartSkeleton, Loader } from "@/components/loader";
import { Nameboard } from "@/components/ui";

export default function Loading() {
  return (
    <div className="space-y-10">
      <Nameboard />
      <Loader label="Reading the chain" note="Stalls, receipts and passes come straight from Aevum; the first load can take a few seconds." />
      <FareChartSkeleton />
    </div>
  );
}
