import { useState, useCallback } from "react";
import { addDays, isAfter } from "date-fns";

export interface UseDateRangeOptions {
  initialCheckIn?: Date;
  initialCheckOut?: Date;
  onDatesChange?: () => void;
}

export function useDateRange(options: UseDateRangeOptions = {}) {
  const [checkIn, setCheckIn] = useState<Date | undefined>(
    options.initialCheckIn
  );
  const [checkOut, setCheckOut] = useState<Date | undefined>(
    options.initialCheckOut
  );

  const handleCheckInSelect = useCallback(
    (date: Date | undefined) => {
      setCheckIn(date);
      if (date && (!checkOut || !isAfter(checkOut, date))) {
        setCheckOut(addDays(date, 1));
      }
      options.onDatesChange?.();
    },
    [checkOut, options.onDatesChange]
  );

  const handleCheckOutSelect = useCallback(
    (date: Date | undefined): boolean => {
      if (date && checkIn && !isAfter(date, checkIn)) {
        return false;
      }
      setCheckOut(date);
      options.onDatesChange?.();
      return true;
    },
    [checkIn, options.onDatesChange]
  );

  const resetDates = useCallback(() => {
    setCheckIn(undefined);
    setCheckOut(undefined);
  }, []);

  return {
    checkIn,
    checkOut,
    setCheckIn,
    setCheckOut,
    handleCheckInSelect,
    handleCheckOutSelect,
    resetDates,
  };
}
