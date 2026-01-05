import { useOutletContext } from "react-router-dom";

import type { User } from "@/types";

type LayoutOutletContext = {
  user: User | null;
};

export const useCurrentUser = (): User | null => {
  const { user } = useOutletContext<LayoutOutletContext>();
  return user;
};
