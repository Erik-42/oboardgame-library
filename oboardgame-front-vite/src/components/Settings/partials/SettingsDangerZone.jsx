import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { Button } from 'primereact/button';
import { Message } from 'primereact/message';
import { confirmDialog } from 'primereact/confirmdialog';
import './SettingsDangerZone.css';

const SettingsDangerZone = ({ onDeleteAccount }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleConfirmDelete = () => {
    setError(null);
    confirmDialog({
      message:
        'Cette action est irréversible. Votre compte, votre bibliothèque et vos notations seront définitivement supprimés.',
      header: 'Supprimer mon compte',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Oui, supprimer',
      rejectLabel: 'Annuler',
      acceptClassName: 'p-button-danger',
      accept: async () => {
        setLoading(true);
        try {
          await onDeleteAccount();
        } catch (err) {
          setError(
            err?.message ||
              err?.response?.data?.message ||
              'Impossible de supprimer le compte.'
          );
          setLoading(false);
        }
      },
    });
  };

  return (
    <section
      className="settings-danger"
      aria-labelledby="settings-danger-title"
    >
      <h2 id="settings-danger-title" className="settings-danger__title">
        Zone sensible
      </h2>
      <p className="settings-danger__lead">
        La suppression du compte efface définitivement vos données associées à
        O&apos;Boardgame Library.
      </p>
      {error && <Message severity="error" text={error} className="w-full mb-3" />}
      <Button
        type="button"
        label="Supprimer mon compte"
        icon="pi pi-trash"
        className="p-button-danger p-button-outlined"
        loading={loading}
        onClick={handleConfirmDelete}
      />
    </section>
  );
};

SettingsDangerZone.propTypes = {
  onDeleteAccount: PropTypes.func.isRequired,
};

export default SettingsDangerZone;
