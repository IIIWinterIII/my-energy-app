import { createContext, useContext } from "react";

export const CollectionContext = createContext(null);

export function useCollection() {
  const value = useContext(CollectionContext);
  if (!value) {
    throw new Error("useCollection нужно вызывать внутри <CollectionProvider>");
  }
  return value;
}

export const EMPTY_ITEM = {
  name: "",
  brand: "",
  flavor: "",
  volume: 500,
  caffeine: "",
  taurine: "",
  sugar: "",
  sugarFree: false,
  description: "",
  note: "",
  image: "",
  rating: 0,
  favorite: false,
  timesDrunk: 1,
  triedAt: "",
};
