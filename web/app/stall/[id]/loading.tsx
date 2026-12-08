import { Loader } from "@/components/loader";

export default function Loading() {
  return (
    <div className="space-y-6">
      <div className="border-b-[6px] border-ink pb-3">
        <div className="pulse h-14 w-2/3 max-w-md bg-zinc-300" />
        <div className="pulse mt-3 h-4 w-1/2 max-w-sm bg-zinc-300" />
      </div>
      <Loader label="Loading the stall" note="Price, payee, stake, receipts and ratings, read from Aevum." />
    </div>
  );
}
