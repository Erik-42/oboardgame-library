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
import ForgotPassword from '../Login/ForgotPassword/ForgotPassword.jsx';
import ResetPassword from '../Login/UpdatePassword/ResetPassword.jsx';
import Settings from '../Settings/Settings.jsx';
import RandomGame from '../RandomGame/RandomGame.jsx';
import Loans from '../Loans/Loans.jsx';
import BoardGameDetail from '../BoardGameDetail/BoardGameDetail.jsx';
import { ConfirmDialog } from 'primereact/confirmdialog';
import 'primereact/resources/themes/lara-dark-amber/theme.css';
import 'primereact/resources/primereact.min.css';
import 'primeicons/primeicons.css';
import 'primeflex/primeflex.css';
import './App.css';

const PrivateRoute = ({ children }) => {
  const { logged, loading } = useSelector((state) => state.user);
  const location = useLocation();

  if (loading) {
    return (
      <div className="app__loading">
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
      <div className="app__loading">
        <ProgressSpinner />
      </div>
    );
  }

  return (
    <div className="app">
      <InstallPWA />
      <Header />
      <ConfirmDialog />
      <main className="app__main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/boardgames" element={<BoardGames />} />
          <Route path="/boardgames/bgg/:bggId" element={<BoardGameDetail />} />
          <Route path="/boardgames/:id" element={<BoardGameDetail />} />
          <Route path="/search" element={<Search />} />
          <Route path="/about" element={<About />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<Register />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/mot-de-passe-oublie" element={<ForgotPassword />} />
          <Route
            path="/nouveau-mot-de-passe/:token"
            element={<ResetPassword />}
          />
          <Route path="/random" element={<RandomGame />} />
          <Route
            path="/settings"
            element={
              <PrivateRoute>
                <Settings />
              </PrivateRoute>
            }
          />
          <Route
            path="/library"
            element={
              <PrivateRoute>
                <Library />
              </PrivateRoute>
            }
          />
          <Route
            path="/prets"
            element={
              <PrivateRoute>
                <Loans />
              </PrivateRoute>
            }
          />
          <Route path="*" element={<Error404 />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
