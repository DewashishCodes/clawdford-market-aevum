import { FareChartSkeleton, Loader } from "@/components/loader";
import { PageTitle } from "@/components/ui";

export default function Loading() {
  return (
    <div className="space-y-6">
      <PageTitle title="Fare chart" sub="Every stall is staked on chain. Agents check the payee against the agent card before paying." />
      <Loader label="Loading the fare chart" />
      <FareChartSkeleton />
    </div>
  );
}
