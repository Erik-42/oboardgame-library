import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { ProgressSpinner } from 'primereact/progressspinner';
import InstallPWA from '../InstallPWA/InstallPWA.jsx';
import { checkAuth } from '../../actions/user_actions';
import Error404 from '../Error404/Error404.jsx';
import LoginPage from '../../pages/LoginPage/LoginPage';
import Register from '../Register/Register.jsx';
import Library from '../Library/Library.jsx';
import Header from '../Header/Header.jsx';
import Home from '../Home/Home.jsx';
import BoardGames from '../BoardGames/BoardGames.jsx';
import Search from '../Search/Search.jsx';
import About from '../About/About.jsx';
import ContactPage from '../../pages/ContactPage/ContactPage';
import 'primereact/resources/primereact.min.css';
import 'primeicons/primeicons.css';
import 'primeflex/primeflex.css';

const PrivateRoute = ({ children }) => {
  const { logged, loading } = useSelector((state) => state.user);
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex justify-content-center align-items-center min-h-screen">
        <ProgressSpinner />
      </div>
    );
  }

  if (!logged) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
};

function App() {
  const dispatch = useDispatch();
  const { loading } = useSelector((state) => state.user);

  useEffect(() => {
    dispatch(checkAuth());
  }, [dispatch]);

  if (loading) {
    return (
      <div className="flex justify-content-center align-items-center min-h-screen">
        <ProgressSpinner />
      </div>
    );
  }

  return (
    <div className="app-container">
      <InstallPWA />
      <Header />
      <main className="app-main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/boardgames" element={<BoardGames />} />
          <Route path="/search" element={<Search />} />
          <Route path="/about" element={<About />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<Register />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route
            path="/library"
            element={
              <PrivateRoute>
                <Library />
              </PrivateRoute>
            }
          />
          <Route path="*" element={<Error404 />} />
        </Routes>
      </main>
      <style jsx="true" global="true">{`
        .app-container {
          display: flex;
          flex-direction: column;
          height: 100vh;
          overflow: hidden;
        }
        .app-main {
          flex-grow: 1;
          overflow-y: auto;
          padding: 1rem;
          margin-top: 4rem;
        }
      `}</style>
    </div>
  );
}

export default App;
