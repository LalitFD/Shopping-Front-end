import "react-toastify/dist/ReactToastify.css";
import "./styles/theme.css";
import { Routes, Route, Navigate } from "react-router-dom";
import { ToastContainer } from "react-toastify";

import Login from "./component/log-in/Login.js";
import Index from "./component/index/Index.js";
import Sign from "./component/sign-up/Sign.js";
import Profile from "./component/profile/Profile.js";
import Message from "./component/MessagePage/Message.js";
import Main from "./component/main/Main.js";
import Auth from "./component/auth/Auth.js";
import CreatePost from "./component/createPost/Creat-Post.js";
import CreateStroy from "./component/createStory/CreateStroy.js";
import Discover from "./component/discover/discover.js";
import EditProfile from "./component/editProfile/EditProfile.js";
import Notification from "./component/notification/Notification.js";
import Music from "./music/Music.js";
import ProfileUpdate from "./component/profileUpdate/ProfileUpdate.js";
import Story from "./component/Stories/Story.js";
import Reel from "./component/reel/Reel.js";
import CreateReel from "./component/createReel/CreateReelPage.js";

function App() {
  return (
    <>
      <ToastContainer position="top-right" autoClose={3000} theme="dark" newestOnTop />
      <Routes>
        <Route path="/" element={<Index />} />
        <Route path="/log-in" element={<Login />} />
        <Route path="/login" element={<Navigate to="/log-in" replace />} />
        <Route path="/sign-up" element={<Sign />} />
        <Route path="/Main" element={<Auth><Main /></Auth>} />
        <Route path="/main" element={<Auth><Main /></Auth>} />
        <Route path="/profile" element={<Auth><Profile /></Auth>} />
        <Route path="/Message" element={<Auth><Message /></Auth>} />
        <Route path="/message" element={<Auth><Message /></Auth>} />
        <Route path="/createPost" element={<Auth><CreatePost /></Auth>} />
        <Route path="/createStory" element={<Auth><CreateStroy /></Auth>} />
        <Route path="/discover" element={<Auth><Discover /></Auth>} />
        <Route path="/editProfile" element={<Auth><EditProfile /></Auth>} />
        <Route path="/EditProfile" element={<Auth><EditProfile /></Auth>} />
        <Route path="/Notification" element={<Auth><Notification /></Auth>} />
        <Route path="/Music" element={<Auth><Music /></Auth>} />
        <Route path="/profileUpdate" element={<Auth><ProfileUpdate /></Auth>} />
        <Route path="/Stories" element={<Auth><Story /></Auth>} />
        <Route path="/user-stories/:userId" caseSensitive={false} element={<Auth><Story /></Auth>} />
        <Route path="/reel" element={<Auth><Reel /></Auth>} />
        <Route path="/Reel" element={<Auth><Reel /></Auth>} />
        <Route path="/create-reel" element={<Auth><CreateReel /></Auth>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

export default App;
