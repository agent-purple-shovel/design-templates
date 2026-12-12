import FieldKey from "./FieldKey";
import { collection } from "./collection";
import "./folio.css";

export default function App() {
  return <FieldKey items={collection} />;
}
