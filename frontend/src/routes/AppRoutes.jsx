import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "../components/login";
import Register from "../components/signup";
import Home from "../components/home";
import Project from "../components/project";
import UserAuth from "../auth/auth";

const AppRoutes = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<UserAuth><Home/></UserAuth>} />
        <Route path="/login" element={<Login/>} />
        <Route path="/register" element={<Register/>}/>
         <Route path="/project" element={ <UserAuth><Project/></UserAuth>  }
         />
      </Routes>
    </BrowserRouter>
  );
};

export default AppRoutes;
