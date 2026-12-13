import "./App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Layout from "./Components/Layout";
import Home from "./Components/Home";
import Events from "./Components/Events";
import EventDetails from "./Components/EventDetails";
import Skills from "./Components/Skills";
import Dashboard from "./Components/Dashboard";
import { Login, Register } from "./Components/Auth";
import { About } from "./Components/About";
import Record from "./Components/Record";
import Clubs from "./Components/Clubs";
import Profile from "./Components/Profile";
import Organizer from "./Components/Organizer";

const App = () => (
  <BrowserRouter>
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="events" element={<Events />} />
        <Route path="events/:id" element={<EventDetails />} />
        <Route path="skills" element={<Skills />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="record" element={<Record />} />
        <Route path="clubs" element={<Clubs />} />
        <Route path="organizer" element={<Organizer />} />
        <Route path="profile" element={<Profile />} />
        <Route path="about" element={<About />} />
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />
      </Route>
    </Routes>
  </BrowserRouter>
);
export default App;
