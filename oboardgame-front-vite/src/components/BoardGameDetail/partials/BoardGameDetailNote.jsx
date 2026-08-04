import React, { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { InputNumber } from 'primereact/inputnumber';
import { InputTextarea } from 'primereact/inputtextarea';
import { Button } from 'primereact/button';
import './BoardGameDetailNote.css';

const BoardGameDetailNote = ({
  logged = false,
  canEdit = false,
  note = null,
  saving = false,
  onSave,
}) => {
  const [rating, setRating] = useState(note?.rating ?? 5);
  const [comment, setComment] = useState(note?.comment || '');

  useEffect(() => {
    setRating(note?.rating ?? 5);
    setComment(note?.comment || '');
  }, [note]);

  if (!logged) {
    return (
      <section
        className="boardgame-detail-note"
        aria-labelledby="boardgame-note-title"
      >
        <h2 id="boardgame-note-title" className="boardgame-detail-note__title">
          Notes
        </h2>
        <p className="boardgame-detail-note__lead">
          Connectez-vous pour noter et commenter ce jeu.
        </p>
      </section>
    );
  }

  if (!canEdit) {
    return (
      <section
        className="boardgame-detail-note"
        aria-labelledby="boardgame-note-title"
      >
        <h2 id="boardgame-note-title" className="boardgame-detail-note__title">
          Notes
        </h2>
        <p className="boardgame-detail-note__lead">
          Ajoutez ce jeu à votre bibliothèque pour pouvoir le noter.
        </p>
      </section>
    );
  }

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      rating: Number(rating) || 5,
      comment: comment.trim(),
    });
  };

  return (
    <section
      className="boardgame-detail-note"
      aria-labelledby="boardgame-note-title"
    >
      <div className="boardgame-detail-note__header">
        <h2 id="boardgame-note-title" className="boardgame-detail-note__title">
          Notes
        </h2>
        {note?.rating != null && (
          <p className="boardgame-detail-note__score" aria-label={`Note ${note.rating} sur 10`}>
            <i className="pi pi-star-fill" aria-hidden="true" />
            <span>{note.rating}</span>
            <span className="boardgame-detail-note__score-max">/10</span>
          </p>
        )}
      </div>

      {note?.comment ? (
        <p className="boardgame-detail-note__current">{note.comment}</p>
      ) : (
        <p className="boardgame-detail-note__lead">
          {note?.rating != null
            ? 'Ajoutez un commentaire pour compléter votre note.'
            : 'Pas encore de note — partagez votre avis sur ce titre.'}
        </p>
      )}

      <form className="boardgame-detail-note__form" onSubmit={handleSubmit}>
        <div className="boardgame-detail-note__field">
          <label className="boardgame-detail-note__label" htmlFor="detail-rating">
            Note /10
          </label>
          <InputNumber
            inputId="detail-rating"
            value={rating}
            onValueChange={(e) => setRating(e.value)}
            min={1}
            max={10}
            showButtons
            buttonLayout="horizontal"
            incrementButtonIcon="pi pi-plus"
            decrementButtonIcon="pi pi-minus"
            incrementButtonClassName="p-button-sm"
            decrementButtonClassName="p-button-sm"
            disabled={saving}
            className="boardgame-detail-note__rating"
          />
        </div>
        <div className="boardgame-detail-note__field">
          <label className="boardgame-detail-note__label" htmlFor="detail-comment">
            Commentaire
          </label>
          <InputTextarea
            id="detail-comment"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            rows={6}
            className="boardgame-detail-note__comment w-full"
            disabled={saving}
            placeholder="Vos impressions, tips de partie…"
          />
        </div>
        <div className="boardgame-detail-note__actions">
          <Button
            type="submit"
            label={note?.rating != null ? 'Mettre à jour' : 'Enregistrer la note'}
            icon="pi pi-star"
            loading={saving}
          />
        </div>
      </form>
    </section>
  );
};

BoardGameDetailNote.propTypes = {
  logged: PropTypes.bool,
  canEdit: PropTypes.bool,
  note: PropTypes.shape({
    rating: PropTypes.number,
    comment: PropTypes.string,
  }),
  saving: PropTypes.bool,
  onSave: PropTypes.func,
};

export default BoardGameDetailNote;
