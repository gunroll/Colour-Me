import { Route, Routes } from "react-router-dom";
import Landing from "./pages/Landing";
import Create from "./pages/Create";
import SharedPuzzle from "./pages/SharedPuzzle";
import About from "./pages/About";
import NotFound from "./pages/NotFound";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/create" element={<Create />} />
      <Route path="/p/:id" element={<SharedPuzzle />} />
      <Route path="/about" element={<About />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
