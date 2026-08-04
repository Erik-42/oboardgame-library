import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { registerUser } from '../../actions/user_actions';
import { InputText } from 'primereact/inputtext';
import { Password } from 'primereact/password';
import { Button } from 'primereact/button';
import { Card } from 'primereact/card';
import { Message } from 'primereact/message';
import './Register.css';

const Register = () => {
  const [formData, setFormData] = useState({
    pseudo: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [validationErrors, setValidationErrors] = useState({});
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error: serverError } = useSelector((state) => state.user);

  const validateForm = () => {
    const newErrors = {};
    if (!formData.pseudo.trim()) newErrors.pseudo = 'Le pseudo est requis';
    if (!formData.email) newErrors.email = "L'email est requis";
    else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = 'Email invalide';
    if (!formData.password) newErrors.password = 'Le mot de passe est requis';
    else if (!/^(?=.*[A-Z])(?=.*[a-z])(?=.*\d).{8,}$/.test(formData.password)) {
      newErrors.password =
        'Minimum 8 caractères, avec majuscule, minuscule et chiffre';
    }
    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Les mots de passe ne correspondent pas';
    }

    setValidationErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (validationErrors[name]) {
      setValidationErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validateForm()) {
      dispatch(registerUser(formData))
        .unwrap()
        .then(() => {
          navigate('/login?registered=true');
        })
        .catch(() => {});
    }
  };

  return (
    <div className="register">
      <Card title="Créer un compte" className="register__card">
        <form onSubmit={handleSubmit} className="register__form">
          {serverError && (
            <Message severity="error" text={serverError} className="mb-3" />
          )}

          <div className="register__field">
            <label htmlFor="register-pseudo">Pseudo</label>
            <InputText
              id="register-pseudo"
              name="pseudo"
              value={formData.pseudo}
              onChange={handleChange}
              className={validationErrors.pseudo ? 'p-invalid w-full' : 'w-full'}
              autoComplete="username"
            />
            {validationErrors.pseudo && (
              <small className="p-error">{validationErrors.pseudo}</small>
            )}
          </div>

          <div className="register__field">
            <label htmlFor="register-email">Email</label>
            <InputText
              id="register-email"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              className={validationErrors.email ? 'p-invalid w-full' : 'w-full'}
              autoComplete="email"
            />
            {validationErrors.email && (
              <small className="p-error">{validationErrors.email}</small>
            )}
          </div>

          <div className="register__field">
            <label htmlFor="register-password">Mot de passe</label>
            <Password
              inputId="register-password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              toggleMask
              feedback={false}
              className={validationErrors.password ? 'p-invalid w-full' : 'w-full'}
              inputClassName="w-full"
              autoComplete="new-password"
            />
            {validationErrors.password && (
              <small className="p-error">{validationErrors.password}</small>
            )}
          </div>

          <div className="register__field">
            <label htmlFor="register-confirm">Confirmer le mot de passe</label>
            <Password
              inputId="register-confirm"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              toggleMask
              feedback={false}
              className={
                validationErrors.confirmPassword ? 'p-invalid w-full' : 'w-full'
              }
              inputClassName="w-full"
              autoComplete="new-password"
            />
            {validationErrors.confirmPassword && (
              <small className="p-error">{validationErrors.confirmPassword}</small>
            )}
          </div>

          <Button
            type="submit"
            label={loading ? 'Inscription…' : "S'inscrire"}
            className="w-full"
            loading={loading}
          />

          <p className="register__footer">
            Déjà inscrit ? <Link to="/login">Se connecter</Link>
          </p>
        </form>
      </Card>
    </div>
  );
};

export default Register;
