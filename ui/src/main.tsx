import ReactDOM from "react-dom/client";
import App from "./App";
import "./styles.css";

// No StrictMode: CraftUI boots once into #app (double-mount would fight DOM).
ReactDOM.createRoot(document.getElementById("root")!).render(<App />);
