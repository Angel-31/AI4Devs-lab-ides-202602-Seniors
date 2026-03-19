import React, { useState } from 'react';
import './App.css';
import AddCandidateForm from './components/AddCandidateForm';
import CandidatesList from './components/CandidatesList';

function App() {
  const [showAddCandidate, setShowAddCandidate] = useState(false);
  const [showCandidates, setShowCandidates] = useState(false);

  return (
    <div className="App">
      <header className="App-header">
        <div className="dashboard-header">
          <h1>Dashboard de Reclutador</h1>
          <div className="dashboard-actions">
            <button
              className="btn-secondary"
              onClick={() => setShowCandidates((prev) => !prev)}
            >
              {showCandidates ? 'Ocultar candidatos' : 'Ver candidatos'}
            </button>
            <button
              className="btn-primary add-candidate-button"
              onClick={() => setShowAddCandidate(true)}
            >
              Añadir candidato
            </button>
          </div>
        </div>
        <p>Desde aquí podrás gestionar candidatos y sus CVs.</p>
      </header>

      {showAddCandidate && (
        <AddCandidateForm
          onSuccess={() => {
            setShowAddCandidate(false);
            setShowCandidates(true);
          }}
          onCancel={() => setShowAddCandidate(false)}
        />
      )}

      {showCandidates && (
        <main className="dashboard-main">
          <CandidatesList />
        </main>
      )}
    </div>
  );
}

export default App;
