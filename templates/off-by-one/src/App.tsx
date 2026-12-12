import React from "react";
import Workbench from "./Workbench";
import { ledger } from "./ledger";
import "./paper.css";
export default function App() {
  return <Workbench book={ledger} />;
}
