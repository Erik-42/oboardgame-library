import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useLocation } from "react-router-dom";
import { ProgressSpinner } from 'primereact/progressspinner';
import { loginUser } from '../../actions/user_actions';
import PropTypes from 'prop-types';
import WelcomeCard from './partials/WelcomeCard';
import LoginFormCard from './partials/LoginFormCard';
import RegisterCard from './partials/RegisterCard';

// Inline styles
const styles = {
  loginPage: {
    height: 'calc(100vh - var(--header-height) - (var(--spacing-lg) * 2))',
    padding: 'var(--spacing-lg)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'var(--color-background)',
    overflow: 'hidden',
  },
  cardsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
    gap: 'var(--spacing-lg)',
    width: '100%',
    maxWidth: '1080px',
  },
  card: {
    backgroundColor: 'var(--color-surface)',
    boxShadow: 'var(--shadow)',
    border: '1px solid var(--color-border)',
    position: 'relative',
    cursor: 'pointer',
    transition: 'transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease',
  },
  cardHover: {
    transform: 'translateY(-4px)',
    boxShadow: 'var(--shadow-lg)',
    borderColor: 'var(--color-primary)',
  },
  cardActive: {
    transform: 'translateY(-2px)',
  },
  loginForm: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
  },
  infoList: {
    listStyle: 'none',
    margin: 0,
    padding: 0,
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
  },
  infoItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    color: 'var(--color-text-secondary)',
  },
  errorMessage: {
    color: 'var(--color-error)',
    backgroundColor: 'var(--color-card)',
    padding: '0.75rem',
    borderRadius: '6px',
    border: '1px solid var(--color-border)',
  },
  helpBox: {
    marginTop: 'var(--spacing-md)',
    display: 'flex',
    alignItems: 'flex-start',
    gap: '0.75rem',
    color: 'var(--color-text-secondary)',
    backgroundColor: 'var(--color-card)',
    borderRadius: '6px',
    padding: 'var(--spacing-sm)',
    border: '1px solid var(--color-border)',
  },
  '@media (max-width: 1200px)': {
    cardsGrid: {
      gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
    },
  },
  '@media (max-width: 768px)': {
    loginPage: {
      padding: 'var(--spacing-md)',
      height: 'auto',
      minHeight: 'calc(100vh - var(--header-height))',
      overflowY: 'auto',
    },
    cardsGrid: {
      gridTemplateColumns: '1fr',
    },
  },
};

const Login = ({ onSuccess, onError, redirectTo = '/' }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { loading, error } = useSelector((state) => state.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const handleSubmit = (e) => {
    e.preventDefault();
    dispatch(loginUser({ email, password }))
      .unwrap()
      .then(() => {
        const from = location.state?.from?.pathname || redirectTo;
        navigate(from, { replace: true });
      })
      .catch(() => {
        // L'erreur est déjà gérée par le reducer, on peut laisser ce bloc vide
        // ou logger l'erreur côté client si nécessaire.
      });
  };

  return (
    <div style={styles.loginPage}>
      <div style={styles.cardsGrid}>
        <div style={styles.card} onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-4px)'} 
                               onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
                               onMouseDown={e => e.currentTarget.style.transform = 'translateY(-2px)'}
                               onMouseUp={e => e.currentTarget.style.transform = 'translateY(-4px)'}>
          <WelcomeCard />
        </div>
        <div style={styles.card} onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-4px)'} 
                               onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
                               onMouseDown={e => e.currentTarget.style.transform = 'translateY(-2px)'}
                               onMouseUp={e => e.currentTarget.style.transform = 'translateY(-4px)'}>
          <LoginFormCard 
            email={email} 
            setEmail={setEmail} 
            password={password} 
            setPassword={setPassword} 
            handleSubmit={handleSubmit} 
            loading={loading} 
            localError={error} 
          />
        </div>
        <div style={styles.card} onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-4px)'} 
                               onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
                               onMouseDown={e => e.currentTarget.style.transform = 'translateY(-2px)'}
                               onMouseUp={e => e.currentTarget.style.transform = 'translateY(-4px)'}>
          <RegisterCard />
        </div>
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
