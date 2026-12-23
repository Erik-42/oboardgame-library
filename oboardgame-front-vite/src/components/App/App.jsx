import React, { Suspense, lazy, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ProgressSpinner } from 'primereact/progressspinner';
import { ConfirmDialog } from 'primereact/confirmdialog';
import { checkAuth, sessionExpired } from '../../actions/user_actions';
import { AUTH_EXPIRED_EVENT } from '../../services/api';
import Header from '../Header/Header.jsx';
import 'primereact/resources/themes/lara-dark-amber/theme.css';
import 'primereact/resources/primereact.min.css';
import 'primeicons/primeicons.css';
import 'primeflex/primeflex.css';
import './App.css';

const Home = lazy(() => import('../Home/Home.jsx'));
const BoardGames = lazy(() => import('../BoardGames/BoardGames.jsx'));
const BoardGameDetail = lazy(() => import('../BoardGameDetail/BoardGameDetail.jsx'));
const Search = lazy(() => import('../Search/Search.jsx'));
const About = lazy(() => import('../About/About.jsx'));
const LoginPage = lazy(() => import('../../pages/LoginPage/LoginPage'));
const Register = lazy(() => import('../Register/Register.jsx'));
const ContactPage = lazy(() => import('../../pages/ContactPage/ContactPage'));
const ForgotPassword = lazy(() => import('../Login/ForgotPassword/ForgotPassword.jsx'));
const ResetPassword = lazy(() => import('../Login/UpdatePassword/ResetPassword.jsx'));
const RandomGame = lazy(() => import('../RandomGame/RandomGame.jsx'));
const Settings = lazy(() => import('../Settings/Settings.jsx'));
const Library = lazy(() => import('../Library/Library.jsx'));
const Loans = lazy(() => import('../Loans/Loans.jsx'));
const Wishlist = lazy(() => import('../Wishlist/Wishlist.jsx'));
const Error404 = lazy(() => import('../Error404/Error404.jsx'));

const RouteFallback = () => (
  <div className="app__loading" role="status" aria-live="polite">
    <ProgressSpinner />
  </div>
);

const PrivateRoute = ({ children }) => {
  const { logged, loading } = useSelector((state) => state.user);
  const location = useLocation();

  if (loading) {
    return <RouteFallback />;
  }

  if (!logged) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
};

function App() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    dispatch(checkAuth());
  }, [dispatch]);

  useEffect(() => {
    const handleAuthExpired = () => {
      dispatch(sessionExpired());
      navigate('/login', {
        replace: true,
        state: { from: location },
      });
    };

    window.addEventListener(AUTH_EXPIRED_EVENT, handleAuthExpired);
    return () => window.removeEventListener(AUTH_EXPIRED_EVENT, handleAuthExpired);
  }, [dispatch, navigate, location]);

  return (
    <div className="app">
      <Header />
      <ConfirmDialog />
      <main className="app__main">
        <Suspense fallback={<RouteFallback />}>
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
              path="/wishlist"
              element={
                <PrivateRoute>
                  <Wishlist />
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
        </Suspense>
      </main>
    </div>
  );
}

export default App;
