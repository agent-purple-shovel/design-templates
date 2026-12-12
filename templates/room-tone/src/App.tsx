import { Editor } from "./Editor";
import { interviews, openingEdit, openingSelection } from "./archive";
import "./style.css";

export default function App() {
  return (
    <Editor
      sources={interviews}
      initialEdit={openingEdit}
      opening={openingSelection}
    />
  );
}
