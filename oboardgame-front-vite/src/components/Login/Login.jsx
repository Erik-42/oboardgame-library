import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useLocation } from 'react-router-dom';
import { loginUser } from '../../actions/user_actions';
import PropTypes from 'prop-types';
import WelcomeCard from './partials/WelcomeCard';
import LoginFormCard from './partials/LoginFormCard';
import RegisterCard from './partials/RegisterCard';
import './Login.css';

const Login = ({ redirectTo = '/' }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { loading, error } = useSelector((state) => state.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const registrationSucceeded = new URLSearchParams(location.search).get('registered') === 'true';

  const handleSubmit = (e) => {
    e.preventDefault();
    dispatch(loginUser({ email, password }))
      .unwrap()
      .then(() => {
        const from = location.state?.from?.pathname || redirectTo;
        navigate(from, { replace: true });
      })
      .catch(() => {});
  };

  return (
    <div className="login">
      {registrationSucceeded && (
        <p className="login__success" role="status">
          Inscription réussie. Vous pouvez maintenant vous connecter.
        </p>
      )}
      <div className="login__grid">
        <WelcomeCard className="login__card" />
        <LoginFormCard
          className="login__card login__card--form"
          email={email}
          setEmail={setEmail}
          password={password}
          setPassword={setPassword}
          handleSubmit={handleSubmit}
          loading={loading}
          localError={error}
        />
        <RegisterCard className="login__card" />
      </div>
    </div>
  );
};

Login.propTypes = {
  onSuccess: PropTypes.func,
  onError: PropTypes.func,
  redirectTo: PropTypes.string,
};

export default Login;
