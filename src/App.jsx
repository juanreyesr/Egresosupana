import { useMemo, useState } from 'react';

const institutionalResearchLines = [
  'Migración y cultura',
  'Emprendimiento, innovación y desarrollo sustentable',
  'Ética y valores judeo cristianos',
  'Bienestar humano',
  'Tecnología y Sociedad',
];

const questions = {
  general: [
    {
      id: 'subAreaGeneral',
      text: '¿Qué área específica de la psicología general te interesa más?',
      placeholder: 'Ej: Psicología cognitiva, social, del desarrollo, personalidad...',
    },
    {
      id: 'phenomenonGeneral',
      text: '¿Hay algún fenómeno psicológico, teoría o concepto que te intrigue particularmente?',
      placeholder: 'Ej: Memoria, percepción, resiliencia, apego, sesgos cognitivos...',
    },
    {
      id: 'populationGeneral',
      text: '¿Qué población te gustaría estudiar?',
      placeholder: 'Ej: Adolescentes, adultos mayores, estudiantes universitarios...',
    },
    {
      id: 'problemGeneral',
      text: '¿Qué tipo de problema o pregunta te gustaría explorar?',
      placeholder: 'Ej: ¿Cómo afecta el estrés a la memoria en estudiantes?',
    },
  ],
  organizational: [
    {
      id: 'aspectOrganizational',
      text: '¿Qué aspecto del comportamiento humano en el ámbito laboral te llama la atención?',
      placeholder: 'Ej: Motivación, liderazgo, satisfacción laboral...',
    },
    {
      id: 'industryOrganizational',
      text: '¿Qué industria o tipo de organización te interesa?',
      placeholder: 'Ej: Tecnología, salud, PYMES, ONG, sector público...',
    },
    {
      id: 'problemOrganizational',
      text: '¿Qué problema o desafío organizacional te gustaría abordar?',
      placeholder: 'Ej: Rotación de personal, burnout, adaptación al cambio...',
    },
    {
      id: 'impactOrganizational',
      text: '¿Qué impacto esperas que tenga tu investigación?',
      placeholder: 'Ej: Mejorar el clima laboral y reducir el estrés...',
    },
  ],
  educational: [
    {
      id: 'subAreaEducational',
      text: '¿Qué área específica de la psicología educativa te interesa más?',
      placeholder: 'Ej: Aprendizaje, motivación académica, inclusión educativa...',
    },
    {
      id: 'levelEducational',
      text: '¿Qué nivel educativo o tipo de institución te gustaría investigar?',
      placeholder: 'Ej: Primaria, secundaria, universidad, educación a distancia...',
    },
    {
      id: 'problemEducational',
      text: '¿Qué desafío del proceso de enseñanza-aprendizaje te gustaría explorar?',
      placeholder: 'Ej: Dificultades de aprendizaje, deserción escolar...',
    },
    {
      id: 'impactEducational',
      text: '¿Qué impacto esperas que tenga tu investigación?',
      placeholder: 'Ej: Mejorar rendimiento académico e inclusión...',
    },
  ],
  common: [
    {
      id: 'motivation',
      text: '¿Cuál es tu principal motivación personal para investigar este tema?',
      placeholder: 'Ej: Quiero contribuir a resolver un problema social...',
    },
  ],
};

function HumanidadesModule() {
  const [step, setStep] = useState(0);
  const [area, setArea] = useState('');
  const [answers, setAnswers] = useState({});
  const [topicProposal, setTopicProposal] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedInstitutionalLines, setSelectedInstitutionalLines] = useState([]);
  const [institutionalLinesExplanation, setInstitutionalLinesExplanation] = useState('');
  const [refinementFeedback, setRefinementFeedback] = useState('');

  const allQuestions = useMemo(() => {
    if (!area) return [];
    return [...questions[area], ...questions.common];
  }, [area]);

  const STEP_AREA_SELECTION = 0;
  const STEP_INSTITUTIONAL_LINES = allQuestions.length + 1;
  const STEP_PROPOSAL_DISPLAY = STEP_INSTITUTIONAL_LINES + 1;
  const STEP_REFINEMENT_INPUT = STEP_PROPOSAL_DISPLAY + 1;

  const resetQuestionnaire = () => {
    setStep(STEP_AREA_SELECTION);
    setArea('');
    setAnswers({});
    setTopicProposal('');
    setError('');
    setSelectedInstitutionalLines([]);
    setInstitutionalLinesExplanation('');
    setRefinementFeedback('');
  };

  const startQuestionnaire = (selectedArea) => {
    setArea(selectedArea);
    setStep(1);
    setAnswers({});
    setTopicProposal('');
    setError('');
    setSelectedInstitutionalLines([]);
    setInstitutionalLinesExplanation('');
    setRefinementFeedback('');
  };

  const generateTopic = async (isRefinement = false) => {
    setLoading(true);
    setError('');

    let basePrompt =
      'Basado en la siguiente información proporcionada por un estudiante de psicología, genera una propuesta de tema de investigación para un artículo especializado. El tipo de investigación debe ser una revisión bibliográfica.';

    if (isRefinement) {
      basePrompt = `Basado en la información inicial, la propuesta previa y este feedback: "${refinementFeedback}", genera una nueva propuesta de tema mejorada.`;
    }

    const fullPrompt = `${basePrompt}\n\nÁrea: ${area}\n${Object.entries(answers)
      .map(([key, value]) => `${key}: ${value}`)
      .join('\n')}\n\nLíneas institucionales:\n${
      selectedInstitutionalLines.length
        ? selectedInstitutionalLines.map((line) => `- ${line}`).join('\n')
        : 'No seleccionadas'
    }\n\nExplicación:\n${institutionalLinesExplanation || 'No proporcionada'}\n\nPropuesta previa:\n${
      topicProposal || 'Sin propuesta previa'
    }\n\nDevuelve solo la propuesta final y 3 opciones alternativas cortas.`;

    try {
      const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
      if (!apiKey) {
        throw new Error('Falta VITE_GEMINI_API_KEY en variables de entorno.');
      }

      const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`;

      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: fullPrompt }] }],
        }),
      });

      const result = await response.json();
      const text = result?.candidates?.[0]?.content?.parts?.[0]?.text;

      if (!text) {
        throw new Error('Respuesta vacía del modelo.');
      }

      setTopicProposal(text);
      setStep(STEP_PROPOSAL_DISPLAY);
    } catch (err) {
      setError(`No se pudo generar la propuesta: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  if (step === STEP_AREA_SELECTION) {
    return (
      <section>
        <h2>Humanidades · Psicología</h2>
        <p>Selecciona un enfoque para empezar.</p>
        <div className="row">
          <button onClick={() => startQuestionnaire('general')}>Psicología General</button>
          <button onClick={() => startQuestionnaire('organizational')}>Psicología Organizacional</button>
          <button onClick={() => startQuestionnaire('educational')}>Psicología Educativa</button>
        </div>
      </section>
    );
  }

  if (step >= 1 && step <= allQuestions.length) {
    const q = allQuestions[step - 1];
    const value = answers[q.id] || '';

    return (
      <section>
        <h2>{q.text}</h2>
        <input
          value={value}
          placeholder={q.placeholder}
          onChange={(e) => setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))}
        />
        <div className="row">
          <button onClick={() => setStep((prev) => prev - 1)} disabled={step === 1}>
            Anterior
          </button>
          <button onClick={() => setStep((prev) => prev + 1)} disabled={!value.trim()}>
            Siguiente
          </button>
        </div>
      </section>
    );
  }

  if (step === STEP_INSTITUTIONAL_LINES) {
    return (
      <section>
        <h2>Líneas de Investigación Institucional de UPANA</h2>
        <p>Selecciona una o varias líneas y explica la relación con tu tema.</p>
        <div>
          {institutionalResearchLines.map((line) => (
            <label key={line} className="block">
              <input
                type="checkbox"
                checked={selectedInstitutionalLines.includes(line)}
                onChange={() =>
                  setSelectedInstitutionalLines((prev) =>
                    prev.includes(line) ? prev.filter((l) => l !== line) : [...prev, line],
                  )
                }
              />{' '}
              {line}
            </label>
          ))}
        </div>
        <textarea
          rows={4}
          placeholder="¿Cómo se alinea tu interés con las líneas institucionales?"
          value={institutionalLinesExplanation}
          onChange={(e) => setInstitutionalLinesExplanation(e.target.value)}
        />
        <div className="row">
          <button onClick={() => setStep((prev) => prev - 1)}>Anterior</button>
          <button
            onClick={() => generateTopic(false)}
            disabled={!selectedInstitutionalLines.length && !institutionalLinesExplanation.trim()}
          >
            {loading ? 'Generando...' : 'Generar propuesta inicial'}
          </button>
        </div>
      </section>
    );
  }

  if (step === STEP_REFINEMENT_INPUT) {
    return (
      <section>
        <h2>Refinar propuesta</h2>
        <textarea
          rows={5}
          placeholder="¿Qué deseas ajustar de la propuesta?"
          value={refinementFeedback}
          onChange={(e) => setRefinementFeedback(e.target.value)}
        />
        <div className="row">
          <button onClick={() => setStep(STEP_PROPOSAL_DISPLAY)}>Volver</button>
          <button onClick={() => generateTopic(true)} disabled={!refinementFeedback.trim() || loading}>
            {loading ? 'Refinando...' : 'Generar refinamiento'}
          </button>
        </div>
      </section>
    );
  }

  return (
    <section>
      <h2>Propuesta generada</h2>
      {error && <p className="error">{error}</p>}
      {!error && <pre>{topicProposal || 'Sin propuesta disponible.'}</pre>}
      <div className="row">
        <button
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(topicProposal);
            } catch {
              setError('No se pudo copiar automáticamente.');
            }
          }}
        >
          Copiar propuesta
        </button>
        <button onClick={() => setStep(STEP_REFINEMENT_INPUT)}>Refinar</button>
        <button onClick={resetQuestionnaire}>Reiniciar</button>
      </div>
    </section>
  );
}

function AdminPanel() {
  return (
    <section>
      <h2>Acceso administrativo</h2>
      <ul>
        <li>Gestión de facultades y módulos.</li>
        <li>Activación de funcionalidades por facultad.</li>
        <li>Preparado para conectar Supabase (auth, tablas y roles).</li>
      </ul>
    </section>
  );
}

export default function App() {
  const [currentView, setCurrentView] = useState('home');

  return (
    <main className="container">
      <h1>Plataforma de Apoyo para Egresos · UPANA</h1>
      <p>Primer entregable: accesos iniciales para Humanidades y Teología.</p>

      <div className="row">
        <button onClick={() => setCurrentView('humanidades')}>Entrar a Humanidades</button>
        <button onClick={() => setCurrentView('teologia')}>Entrar a Teología</button>
        <button onClick={() => setCurrentView('admin')}>Acceso Administrativo</button>
      </div>

      {currentView === 'home' && (
        <section>
          <h2>Inicio</h2>
          <p>
            Esta versión inicial conserva tu flujo de Humanidades y deja Teología en modo
            "Próximamente" para integrar el contenido en el siguiente paso.
          </p>
        </section>
      )}

      {currentView === 'humanidades' && <HumanidadesModule />}

      {currentView === 'teologia' && (
        <section>
          <h2>Teología</h2>
          <p>Próximamente. Aquí integraremos el contenido de Teología cuando lo compartas.</p>
        </section>
      )}

      {currentView === 'admin' && <AdminPanel />}
    </main>
  );
}
