import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { registerUser } from '../../actions/user_actions';
import { InputText } from 'primereact/inputtext';
import { Password } from 'primereact/password';
import { Button } from 'primereact/button';
import { Card } from 'primereact/card';
import { Message } from 'primereact/message';

const Register = () => {
  const [formData, setFormData] = useState({
    pseudo: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [validationErrors, setValidationErrors] = useState({});
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error: serverError } = useSelector((state) => state.user);

  const validateForm = () => {
    const newErrors = {};
    if (!formData.pseudo.trim()) newErrors.pseudo = 'Le pseudo est requis';
    if (!formData.email) newErrors.email = 'L\'email est requis';
    else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = 'Email invalide';
    if (!formData.password) newErrors.password = 'Le mot de passe est requis';
    else if (!/^(?=.*[A-Z])(?=.*[a-z])(?=.*\d).{8,}$/.test(formData.password)) {
      newErrors.password =
        'Minimum 8 caractères, avec majuscule, minuscule et chiffre';
    }
    if (formData.password !== formData.confirmPassword) newErrors.confirmPassword = 'Les mots de passe ne correspondent pas';
    
    setValidationErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (validationErrors[name]) {
      setValidationErrors(prev => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validateForm()) {
      dispatch(registerUser(formData))
        .unwrap()
        .then(() => {
          navigate('/login?registered=true'); // Rediriger avec un message de succès
        })
        .catch((err) => {
          console.error('Erreur d\'inscription:', err);
        });
    }
  };

  return (
    <div className="flex justify-content-center align-items-center min-h-screen">
      <Card title="Créer un compte" className="w-full max-w-md">
        <form onSubmit={handleSubmit} className="p-fluid">
          {serverError && <Message severity="error" text={serverError} className="mb-3" />}
          
          <div className="field mb-3">
            <label htmlFor="pseudo">Pseudo *</label>
            <InputText
              id="pseudo"
              name="pseudo"
              value={formData.pseudo}
              onChange={handleChange}
              className={validationErrors.pseudo ? 'p-invalid' : ''}
            />
            {validationErrors.pseudo && <small className="p-error">{validationErrors.pseudo}</small>}
          </div>
          
          <div className="field mb-3">
            <label htmlFor="email">Email *</label>
            <InputText
              id="email"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              className={validationErrors.email ? 'p-invalid' : ''}
            />
            {validationErrors.email && <small className="p-error">{validationErrors.email}</small>}
          </div>
          
          <div className="field mb-3">
            <label htmlFor="password">Mot de passe *</label>
            <Password
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              toggleMask
              className={validationErrors.password ? 'p-invalid' : ''}
              feedback={false}
            />
            {validationErrors.password && <small className="p-error">{validationErrors.password}</small>}
          </div>
          
          <div className="field mb-4">
            <label htmlFor="confirmPassword">Confirmer le mot de passe *</label>
            <Password
              id="confirmPassword"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              toggleMask
              className={validationErrors.confirmPassword ? 'p-invalid' : ''}
              feedback={false}
            />
            {validationErrors.confirmPassword && <small className="p-error">{validationErrors.confirmPassword}</small>}
          </div>
          
          <Button 
            type="submit" 
            label={loading ? 'Inscription en cours...' : 'S\'inscrire'} 
            className="w-full" 
            loading={loading}
          />
          
          <div className="text-center mt-3">
            <p>Déjà inscrit ? <Link to="/login">Se connecter</Link></p>
          </div>
        </form>
      </Card>
    </div>
  );
};
  
export default Register;
