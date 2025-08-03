import Chatbot from "./components/Chatbot.tsx";
import { ModeToggle } from "./components/mode-toggle.tsx";



function App() {
  return(
    <div>
    <ModeToggle/>

    <Chatbot />
    </div>

  )
}

export default App;