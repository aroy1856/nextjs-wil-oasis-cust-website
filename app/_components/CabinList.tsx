import { getCabins } from "../_lib/data-service";
import CabinCard from "./CabinCard";

export default async function CabinList({ filter }: { filter: string }) {
  const cabins = await getCabins();

  if (cabins.length === 0 || !cabins) {
    return <p className="text-primary-200 text-lg mb-10">No cabins found</p>;
  }

  let filteredCabins = cabins;
  if (filter === "all") filteredCabins = cabins;
  if (filter == "small")
    filteredCabins = cabins.filter(
      (cabin) => cabin?.maxCapacity && cabin.maxCapacity <= 3
    );
  if (filter == "medium")
    filteredCabins = cabins.filter(
      (cabin) =>
        cabin?.maxCapacity && cabin.maxCapacity >= 4 && cabin.maxCapacity <= 7
    );
  if (filter == "large")
    filteredCabins = cabins.filter(
      (cabin) => cabin?.maxCapacity && cabin.maxCapacity >= 8
    );

  return (
    <div className="grid sm:grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12 xl:gap-14">
      {filteredCabins.map((cabin) => (
        <CabinCard cabin={cabin} key={cabin.id} />
      ))}
    </div>
  );
}
