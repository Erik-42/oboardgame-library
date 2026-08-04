import React from 'react';
import { Link } from 'react-router-dom';
import { Card } from 'primereact/card';
import { InputText } from 'primereact/inputtext';
import { Password } from 'primereact/password';
import { Button } from 'primereact/button';
import PropTypes from 'prop-types';
import '../Login.css';

const LoginFormCard = ({ 
  className = '', 
  email, 
  setEmail, 
  password, 
  setPassword, 
  handleSubmit, 
  loading, 
  localError = null 
}) => {
  return (
    <Card title="Connexion" className={className}>
      <form onSubmit={handleSubmit} className="login-form">
        <div className="field">
          <label htmlFor="login-email" className="block font-medium mb-2" style={{ color: 'var(--color-text)' }}>
            Email
          </label>
          <InputText
            id="login-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Votre email"
            required
            className="w-full mb-3"
            disabled={loading}
            autoComplete="email"
          />
        </div>

        <div className="field">
          <label htmlFor="login-password" className="block font-medium mb-2" style={{ color: 'var(--color-text)' }}>
            Mot de passe
          </label>
          <Password
            inputId="login-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Votre mot de passe"
            required
            toggleMask
            feedback={false}
            className="w-full mb-3"
            inputClassName="w-full"
            disabled={loading}
            autoComplete="current-password"
          />
        </div>

        {localError && (
          <div className="error-message">
            {localError}
          </div>
        )}

        <div className="mb-3 text-right">
          <Link to="/mot-de-passe-oublie">Mot de passe oublié ?</Link>
        </div>

        <Button
          type="submit"
          label={loading ? 'Connexion en cours...' : 'Se connecter'}
          icon={loading ? 'pi pi-spin pi-spinner' : 'pi pi-sign-in'}
          className="w-full"
          disabled={loading}
        />
      </form>
    </Card>
  );
};

LoginFormCard.propTypes = {
  className: PropTypes.string,
  email: PropTypes.string.isRequired,
  setEmail: PropTypes.func.isRequired,
  password: PropTypes.string.isRequired,
  setPassword: PropTypes.func.isRequired,
  handleSubmit: PropTypes.func.isRequired,
  loading: PropTypes.bool.isRequired,
  localError: PropTypes.string,
};


export default LoginFormCard;
