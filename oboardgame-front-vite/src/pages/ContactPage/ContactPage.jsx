import React, { useState } from 'react';
import { Card } from 'primereact/card';
import { InputText } from 'primereact/inputtext';
import { InputTextarea } from 'primereact/inputtextarea';
import { Button } from 'primereact/button';
import { Message } from 'primereact/message';
import { classNames } from 'primereact/utils';
import { Divider } from 'primereact/divider';
import { useNavigate } from 'react-router-dom';
import * as api from '../../services/api';

const ContactPage = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formErrors, setFormErrors] = useState({});

  const validateForm = () => {
    const errors = {};
    if (!formData.name.trim()) errors.name = 'Le nom est requis';
    if (!formData.email) {
      errors.email = 'L\'email est requis';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      errors.email = 'Veuillez entrer un email valide';
    }
    if (!formData.subject.trim()) errors.subject = 'Le sujet est requis';
    if (!formData.message.trim()) errors.message = 'Le message est requis';
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error when user starts typing
    if (formErrors[name]) {
      setFormErrors(prev => ({
        ...prev,
        [name]: null
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setLoading(true);
    
    try {
      await api.sendContactForm(formData);
      setSubmitted(true);
      setFormData({
        name: '',
        email: '',
        subject: '',
        message: ''
      });
    } catch (error) {
      console.error('Erreur lors de l\'envoi du formulaire:', error);
      setFormErrors({
        message:
          error.response?.data?.message ||
          "Impossible d'envoyer le message pour le moment.",
      });
    } finally {
      setLoading(false);
    }
  };

  const getFormErrorMessage = (name) => {
    return formErrors[name] && (
      <small className="p-error">{formErrors[name]}</small>
    );
  };

  if (submitted) {
    return (
      <div className="flex justify-content-center align-items-center min-h-screen">
        <Card className="w-full max-w-30rem p-4">
          <div className="text-center">
            <i className="pi pi-check-circle text-6xl text-green-500 mb-3" />
            <h2>Message envoyé avec succès !</h2>
            <p className="text-600 mt-2 mb-4">
              Nous avons bien reçu votre message et nous vous répondrons dans les plus brefs délais.
            </p>
            <Button
              label="Retour à l'accueil"
              icon="pi pi-home"
              onClick={() => navigate('/')}
              className="p-button-text"
            />
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex justify-content-center align-items-center min-h-screen p-4">
      <Card 
        title="Contactez-nous" 
        className="w-full max-w-40rem"
        header={
          <div className="text-center">
            <i className="pi pi-envelope text-6xl text-primary-500 mb-3" />
            <h1 className="text-3xl font-bold m-0">Contactez-nous</h1>
            <p className="text-600 mt-2 mb-0">
              Une question, une suggestion ou un retour ? N'hésitez pas à nous contacter.
            </p>
          </div>
        }
      >
        <form onSubmit={handleSubmit} className="p-fluid">
          <div className="field">
            <label htmlFor="name" className="block text-900 font-medium mb-2">
              Nom complet <span className="text-red-500">*</span>
            </label>
            <span className="p-float-label">
              <InputText
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className={classNames({ 'p-invalid': formErrors.name }, 'w-full')}
              />
            </span>
            {getFormErrorMessage('name')}
          </div>

          <div className="field mt-4">
            <label htmlFor="email" className="block text-900 font-medium mb-2">
              Email <span className="text-red-500">*</span>
            </label>
            <span className="p-float-label">
              <InputText
                id="email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                className={classNames({ 'p-invalid': formErrors.email }, 'w-full')}
              />
            </span>
            {getFormErrorMessage('email')}
          </div>

          <div className="field mt-4">
            <label htmlFor="subject" className="block text-900 font-medium mb-2">
              Sujet <span className="text-red-500">*</span>
            </label>
            <span className="p-float-label">
              <InputText
                id="subject"
                name="subject"
                value={formData.subject}
                onChange={handleChange}
                className={classNames({ 'p-invalid': formErrors.subject }, 'w-full')}
              />
            </span>
            {getFormErrorMessage('subject')}
          </div>

          <div className="field mt-4">
            <label htmlFor="message" className="block text-900 font-medium mb-2">
              Votre message <span className="text-red-500">*</span>
            </label>
            <InputTextarea
              id="message"
              name="message"
              value={formData.message}
              onChange={handleChange}
              rows={5}
              className={classNames({ 'p-invalid': formErrors.message }, 'w-full')}
              autoResize
            />
            {getFormErrorMessage('message')}
          </div>

          <div className="flex justify-content-end gap-3 mt-5">
            <Button
              type="button"
              label="Annuler"
              icon="pi pi-times"
              className="p-button-text"
              onClick={() => navigate(-1)}
              disabled={loading}
            />
            <Button
              type="submit"
              label={loading ? 'Envoi en cours...' : 'Envoyer le message'}
              icon={loading ? 'pi pi-spinner pi-spin' : 'pi pi-send'}
              disabled={loading}
            />
          </div>
        </form>

        <Divider align="center">
          <span className="text-600 font-normal">OU</span>
        </Divider>

        <div className="grid">
          <div className="col-12 md:col-4 text-center">
            <i className="pi pi-phone text-3xl text-primary-500 mb-2" />
            <h3 className="text-xl font-medium mb-1">Téléphone</h3>
            <p className="text-600 m-0">+33 1 23 45 67 89</p>
            <p className="text-500 text-sm mt-2">Lun-Ven, 9h-18h</p>
          </div>
          <div className="col-12 md:col-4 text-center">
            <i className="pi pi-envelope text-3xl text-primary-500 mb-2" />
            <h3 className="text-xl font-medium mb-1">Email</h3>
            <p className="text-600 m-0">contact@oboardgame.fr</p>
            <p className="text-500 text-sm mt-2">Réponse sous 24h</p>
          </div>
          <div className="col-12 md:col-4 text-center">
            <i className="pi pi-map-marker text-3xl text-primary-500 mb-2" />
            <h3 className="text-xl font-medium mb-1">Adresse</h3>
            <p className="text-600 m-0">123 Rue du Jeu</p>
            <p className="text-500 text-sm mt-2">75000 Paris, France</p>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default ContactPage;
