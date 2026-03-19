import React, { useEffect, useState } from 'react';
import { Candidate, getCandidates } from '../services/candidateService';

const CandidatesList: React.FC = () => {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await getCandidates();
        setCandidates(data);
      } catch (err: any) {
        setError(err.message || 'No se pudieron cargar los candidatos.');
      } finally {
        setLoading(false);
      }
    };

    void load();
  }, []);

  if (loading) {
    return <p>Cargando candidatos...</p>;
  }

  if (error) {
    return <div className="alert alert-error">{error}</div>;
  }

  if (!candidates.length) {
    return <p>No hay candidatos todavía.</p>;
  }

  return (
    <div className="candidates-list">
      <h2>Candidatos</h2>
      <div className="candidates-table-wrapper">
        <table className="candidates-table">
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Apellidos</th>
              <th>Email</th>
              <th>Teléfono</th>
              <th>Dirección</th>
              <th>CV</th>
            </tr>
          </thead>
          <tbody>
            {candidates.map((c) => (
              <tr key={c.id}>
                <td>{c.firstName}</td>
                <td>{c.lastName}</td>
                <td>{c.email}</td>
                <td>{c.phone || '-'}</td>
                <td>{c.address || '-'}</td>
                <td>
                  {c.cvPath ? (
                    <a
                      href={`http://localhost:3010/${c.cvPath}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Ver CV
                    </a>
                  ) : (
                    '-'
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default CandidatesList;

