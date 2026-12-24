"use client";
import React, { createContext, useContext } from "react";

export type Role = "admin" | "supplier";
type Value = { role: Role | null; supplierId: number | null };

const RoleContext = createContext<Value>({ role: null, supplierId: null });

export const RoleProvider = ({ value, children }: { value: Value; children: React.ReactNode }) => (
  <RoleContext.Provider value={value}>{children}</RoleContext.Provider>
);

export const useRole = () => useContext(RoleContext);
