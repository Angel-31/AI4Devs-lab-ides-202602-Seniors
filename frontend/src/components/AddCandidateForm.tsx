import React, { useState, ChangeEvent, FormEvent } from 'react';
import { createCandidate } from '../services/candidateService';

interface AddCandidateFormProps {
  onSuccess?: () => void;
  onCancel?: () => void;
}

const allowedExtensions = ['pdf', 'doc', 'docx'];
const maxFileSizeBytes = 10 * 1024 * 1024; // 10 MB

const AddCandidateForm: React.FC<AddCandidateFormProps> = ({ onSuccess, onCancel }) => {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [education, setEducation] = useState('');
  const [experience, setExperience] = useState('');
  const [cv, setCv] = useState<File | null>(null);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [globalError, setGlobalError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validate = () => {
    const newErrors: Record<string, string> = {};

    if (!firstName.trim()) {
      newErrors.firstName = 'El nombre es obligatorio.';
    }
    if (!lastName.trim()) {
      newErrors.lastName = 'Los apellidos son obligatorios.';
    }
    if (!email.trim()) {
      newErrors.email = 'El correo electrónico es obligatorio.';
    } else {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        newErrors.email = 'El correo electrónico no es válido.';
      }
    }

    if (cv) {
      const ext = cv.name.split('.').pop()?.toLowerCase() || '';
      if (!allowedExtensions.includes(ext)) {
        newErrors.cv = 'El CV debe ser un archivo PDF, DOC o DOCX.';
      }
      if (cv.size > maxFileSizeBytes) {
        newErrors.cv = 'El archivo es demasiado grande (máx. 10 MB).';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] || null;
    setCv(file);
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setGlobalError(null);
    setSuccessMessage(null);

    if (!validate()) {
      return;
    }

    try {
      setIsSubmitting(true);

      await createCandidate({
        firstName,
        lastName,
        email,
        phone,
        address,
        education,
        experience,
        cv,
      });

      setSuccessMessage('Candidato creado correctamente.');
      setFirstName('');
      setLastName('');
      setEmail('');
      setPhone('');
      setAddress('');
      setEducation('');
      setExperience('');
      setCv(null);
      setErrors({});

      if (onSuccess) {
        onSuccess();
      }
    } catch (error: any) {
      setGlobalError(error.message || 'No se pudo crear el candidato.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="add-candidate-modal" role="dialog" aria-modal="true">
      <div className="add-candidate-modal-content">
        <h2>Añadir candidato</h2>
        {globalError && <div className="alert alert-error">{globalError}</div>}
        {successMessage && <div className="alert alert-success">{successMessage}</div>}

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-row">
            <label htmlFor="firstName">Nombre*</label>
            <input
              id="firstName"
              name="firstName"
              type="text"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
            />
            {errors.firstName && <span className="field-error">{errors.firstName}</span>}
          </div>

          <div className="form-row">
            <label htmlFor="lastName">Apellidos*</label>
            <input
              id="lastName"
              name="lastName"
              type="text"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
            />
            {errors.lastName && <span className="field-error">{errors.lastName}</span>}
          </div>

          <div className="form-row">
            <label htmlFor="email">Correo electrónico*</label>
            <input
              id="email"
              name="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            {errors.email && <span className="field-error">{errors.email}</span>}
          </div>

          <div className="form-row">
            <label htmlFor="phone">Teléfono</label>
            <input
              id="phone"
              name="phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>

          <div className="form-row">
            <label htmlFor="address">Dirección</label>
            <input
              id="address"
              name="address"
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />
          </div>

          <div className="form-row">
            <label htmlFor="education">Educación</label>
            <input
              id="education"
              name="education"
              type="text"
              value={education}
              onChange={(e) => setEducation(e.target.value)}
            />
          </div>

          <div className="form-row">
            <label htmlFor="experience">Experiencia laboral</label>
            <textarea
              id="experience"
              name="experience"
              value={experience}
              onChange={(e) => setExperience(e.target.value)}
              rows={3}
            />
          </div>

          <div className="form-row">
            <label htmlFor="cv">CV (PDF/DOC/DOCX)</label>
            <input id="cv" name="cv" type="file" accept=".pdf,.doc,.docx" onChange={handleFileChange} />
            {errors.cv && <span className="field-error">{errors.cv}</span>}
          </div>

          <div className="form-actions">
            <button type="button" onClick={onCancel} className="btn-secondary">
              Cancelar
            </button>
            <button type="submit" disabled={isSubmitting} className="btn-primary">
              {isSubmitting ? 'Guardando...' : 'Guardar candidato'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddCandidateForm;

