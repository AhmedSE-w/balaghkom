import {BrowserRouter, Routes, Route} from "react-router";
import Signup from './Signup';
import Login from './Login';
import Report from './Report';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Signup />} />
        <Route path="login" element={<Login />} />
        <Route path="report" element={<Report />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;