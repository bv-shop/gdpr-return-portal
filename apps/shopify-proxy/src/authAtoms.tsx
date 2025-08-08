import { atom } from "jotai";
import { atomWithStorage } from "jotai/utils";
// Initialize the atom with null initially
const storageCustomerAccessToken = atomWithStorage<string | null>(
  "gpc-customerAccessToken",
  localStorage.getItem("gpc-customerAccessToken")
);

export const customerAccessTokenAtom = atom(
  (get) => get(storageCustomerAccessToken)?.replaceAll('"', ""),
  (get, set, value: string | null) => {
    set(storageCustomerAccessToken, value);
  }
);

export const orderItemData = atom<string | null>(null);
