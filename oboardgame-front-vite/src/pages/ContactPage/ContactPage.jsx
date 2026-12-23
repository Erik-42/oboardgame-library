import React, { useState } from 'react';
import { InputText } from 'primereact/inputtext';
import { InputTextarea } from 'primereact/inputtextarea';
import { Button } from 'primereact/button';
import { useNavigate } from 'react-router-dom';
import * as api from '../../services/api';
import './ContactPage.css';

const ContactPage = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formErrors, setFormErrors] = useState({});

  const validateForm = () => {
    const errors = {};
    if (!formData.name.trim()) errors.name = 'Le nom est requis';
    if (!formData.email) {
      errors.email = "L'email est requis";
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
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (formErrors[name]) {
      setFormErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);
    try {
      await api.sendContactForm(formData);
      setSubmitted(true);
      setFormData({ name: '', email: '', subject: '', message: '' });
    } catch (error) {
      setFormErrors({
        message:
          error.response?.data?.message ||
          "Impossible d'envoyer le message pour le moment.",
      });
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="contact-page">
        <div className="contact-page__panel contact-page__panel--success">
          <i className="pi pi-check-circle contact-page__success-icon" aria-hidden="true" />
          <h1 className="contact-page__title">Message envoyé</h1>
          <p className="contact-page__lead">
            Nous avons bien reçu votre message et vous répondrons rapidement.
          </p>
          <Button
            label="Retour à l'accueil"
            icon="pi pi-home"
            className="p-button-text"
            onClick={() => navigate('/')}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="contact-page">
      <div className="contact-page__panel">
        <div className="contact-page__intro">
          <i className="pi pi-envelope contact-page__intro-icon" aria-hidden="true" />
          <h1 className="contact-page__title">Contactez-nous</h1>
          <p className="contact-page__lead">
            Une question, une suggestion ou un retour ? Écrivez-nous.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="contact-page__form" noValidate>
          <div className="contact-page__field">
            <label htmlFor="contact-name" className="contact-page__label">
              Nom complet
            </label>
            <InputText
              id="contact-name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className={formErrors.name ? 'p-invalid w-full' : 'w-full'}
              disabled={loading}
            />
            {formErrors.name && (
              <small className="contact-page__error">{formErrors.name}</small>
            )}
          </div>

          <div className="contact-page__field">
            <label htmlFor="contact-email" className="contact-page__label">
              Email
            </label>
            <InputText
              id="contact-email"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              className={formErrors.email ? 'p-invalid w-full' : 'w-full'}
              disabled={loading}
              autoComplete="email"
            />
            {formErrors.email && (
              <small className="contact-page__error">{formErrors.email}</small>
            )}
          </div>

          <div className="contact-page__field">
            <label htmlFor="contact-subject" className="contact-page__label">
              Sujet
            </label>
            <InputText
              id="contact-subject"
              name="subject"
              value={formData.subject}
              onChange={handleChange}
              className={formErrors.subject ? 'p-invalid w-full' : 'w-full'}
              disabled={loading}
            />
            {formErrors.subject && (
              <small className="contact-page__error">{formErrors.subject}</small>
            )}
          </div>

          <div className="contact-page__field">
            <label htmlFor="contact-message" className="contact-page__label">
              Message
            </label>
            <InputTextarea
              id="contact-message"
              name="message"
              value={formData.message}
              onChange={handleChange}
              rows={5}
              className={formErrors.message ? 'p-invalid w-full' : 'w-full'}
              autoResize
              disabled={loading}
            />
            {formErrors.message && (
              <small className="contact-page__error">{formErrors.message}</small>
            )}
          </div>

          <div className="contact-page__actions">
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
              label={loading ? 'Envoi…' : 'Envoyer'}
              icon={loading ? 'pi pi-spin pi-spinner' : 'pi pi-send'}
              disabled={loading}
            />
          </div>
        </form>

        <div className="contact-page__meta">
          <a className="contact-page__meta-link" href="mailto:contact@oboardgame.basillecorp.dev">
            contact@oboardgame.basillecorp.dev
          </a>
        </div>
      </div>
    </div>
  );
};

export default ContactPage;
