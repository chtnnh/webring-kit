import { createRoot } from "react-dom/client";
import { WebringNav } from "@webring-kit/react";

function App() {
  return (
    <main style={{ maxWidth: 680, margin: "4rem auto", fontFamily: "system-ui" }}>
      <h1>React Example</h1>
      <WebringNav src="/rings/example.json" site="https://alice.example.com" random />
    </main>
  );
}

createRoot(document.getElementById("root")!).render(<App />);
