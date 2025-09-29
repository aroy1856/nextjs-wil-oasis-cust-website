"use client";

import { createContext, ReactNode, useState } from "react";
import { DateRange } from "react-day-picker";

interface InitialStateType {
  range: DateRange | undefined;
}

interface ContextType extends InitialStateType {
  setRange: (range: DateRange | undefined) => void;
  resetRange: () => void;
}

export const ReservationContext = createContext<ContextType>({} as ContextType);

const initialState: InitialStateType = {
  range: undefined,
};

export default function ReservationProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [range, setRange] = useState<DateRange | undefined>(initialState.range);

  function resetRange() {
    setRange(initialState.range);
  }

  return (
    <ReservationContext.Provider
      value={{
        range,
        setRange,
        resetRange,
      }}
    >
      {children}
    </ReservationContext.Provider>
  );
}
