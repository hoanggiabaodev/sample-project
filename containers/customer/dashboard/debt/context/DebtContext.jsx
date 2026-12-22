import { createContext, useContext } from 'react';

const DebtContext = createContext(null);

export const DebtProvider = ({ value, children }) => (
  <DebtContext.Provider value={value}>{children}</DebtContext.Provider>
);

export const useDebt = () => useContext(DebtContext) ?? {};

export default DebtContext;
