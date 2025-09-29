"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";

export default function Filter() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathName = usePathname();

  function handleFilter(filter: "all" | "small" | "medium" | "large") {
    const param = new URLSearchParams(searchParams);
    param.set("capacity", filter);

    router.replace(`${pathName}?${param.toString()}`);
  }

  const activeFilter = searchParams.get("capacity") ?? "all";

  return (
    <div className="border border-primary-800 flex">
      <Button
        filter="all"
        activeFilter={activeFilter}
        handleFilter={handleFilter}
      >
        All cabins
      </Button>
      <Button
        filter="small"
        activeFilter={activeFilter}
        handleFilter={handleFilter}
      >
        1 &mdash; 3 guests
      </Button>
      <Button
        filter="medium"
        activeFilter={activeFilter}
        handleFilter={handleFilter}
      >
        4 &mdash; 7 guests
      </Button>
      <Button
        filter="large"
        activeFilter={activeFilter}
        handleFilter={handleFilter}
      >
        8 &mdash; 12 guests
      </Button>
    </div>
  );
}

function Button({
  activeFilter,
  filter,
  handleFilter,
  children,
}: {
  activeFilter: string;
  filter: "all" | "small" | "medium" | "large";
  handleFilter: (filter: "all" | "small" | "medium" | "large") => void;
  children: React.ReactNode;
}) {
  return (
    <button
      className={`px-5 py-2 hover:bg-primary-700 cursor-pointer ${
        activeFilter === filter && "bg-primary-700 text-primary-50"
      } `}
      onClick={() => handleFilter(filter)}
    >
      {children}
    </button>
  );
}
