import { format, parseISO } from "date-fns";

export const formatDateDisplay = (isoStr) => {
  if (!isoStr) return "";
  try {
    return format(parseISO(isoStr), "do MMM, yyyy");
  } catch {
    return isoStr;
  }
};
