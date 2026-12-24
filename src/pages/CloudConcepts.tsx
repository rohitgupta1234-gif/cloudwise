import React, { useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  Layers,
  RotateCw,
  Trophy,
  XCircle,
} from 'lucide-react';
import { Badge } from '../components/common/Badge';
import { SectionHeader } from '../components/common/SectionHeader';
import { useCloudWise } from '../context/CloudWiseContext';
import {
  ANALOGIES,
  CLOUD_ECONOMICS_TOPICS,
  DEPLOYMENT_MODEL_DETAILS,
  FLASHCARDS,
  NIST_CHARACTERISTICS,
  QUIZ_QUESTIONS,
  SERVICE_MODEL_DETAILS,
  SHARED_RESPONSIBILITY_LAYERS,
} from '../data/cloudConcepts';
import type { ServiceModel } from '../types';

type TabId = 'overview' | 'economics' | 'flashcards' | 'quiz';

export const CloudConcepts: React.FC = () => {
  const { quizBestScore, recordQuizScore } = useCloudWise();
  const [activeTab, setActiveTab] = useState<TabId>('overview');

  // Flashcards state
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  // Quiz state
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  const currentCard = FLASHCARDS[cardIndex];
  const answeredCount = Object.keys(selectedAnswers).length;
  const quizScore = QUIZ_QUESTIONS.reduce(
    (sum, q) => (selectedAnswers[q.id] === q.correctIndex ? sum + 1 : sum),
    0
  );

  const handleSubmitQuiz = () => {
    setQuizSubmitted(true);
    recordQuizScore(quizScore);
  };

  const handleRetakeQuiz = () => {
    setSelectedAnswers({});
    setQuizSubmitted(false);
  };

  const tabs: { id: TabId; label: string }[] = [
    { id: 'overview', label: 'Characteristics & Models' },
    { id: 'economics', label: 'Cloud Economics' },
    { id: 'flashcards', label: 'Flashcards' },
    { id: 'quiz', label: '5-Question Quiz' },
  ];

  return (
    <div className="space-y-6">
      <SectionHeader
        badge="Student Learning Center"
        title="Cloud Concepts"
        subtitle="Exam-friendly explanations, responsibility diagrams, analogies, flashcards, and quizzes—keeping service models and deployment models clearly separate."
      />

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
              activeTab === tab.id
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-white text-slate-600 hover:bg-slate-100 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab: Overview */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* NIST 5 Characteristics */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <h2 className="mb-1 text-lg font-bold text-slate-900 dark:text-white">
              5 Essential Cloud Computing Characteristics (NIST)
            </h2>
            <p className="mb-4 text-xs text-slate-500">
              Frequently asked in cloud computing exams and viva interviews.
            </p>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {NIST_CHARACTERISTICS.map((c, idx) => (
                <div
                  key={c.id}
                  className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-700/70 dark:bg-slate-800/40"
                >
                  <Badge variant="blue" className="mb-2">
                    0{idx + 1}
                  </Badge>
                  <h3 className="font-bold text-slate-900 dark:text-white">{c.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {c.description}
                  </p>
                  <p className="mt-2 text-[11px] font-medium text-blue-700 dark:text-blue-300">
                    Example: {c.example}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Service Models */}
          <section className="space-y-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Cloud Service Models (IaaS, PaaS, SaaS)
              </h2>
              <p className="text-xs text-slate-500">
                These describe the abstraction layer and responsibility split between you and the
                cloud provider.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
              {(['IaaS', 'PaaS', 'SaaS'] as ServiceModel[]).map((model) => {
                const details = SERVICE_MODEL_DETAILS[model];
                const analogy = ANALOGIES[model];
                return (
                  <div
                    key={model}
                    className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
                  >
                    <Badge
                      variant={model === 'IaaS' ? 'blue' : model === 'PaaS' ? 'violet' : 'emerald'}
                      className="mb-2 w-fit"
                    >
                      {model}
                    </Badge>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      {details.fullName}
                    </h3>
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                      {details.tagline}
                    </p>
                    <div className="mt-3 rounded-xl bg-slate-50 p-3 text-xs dark:bg-slate-800/60">
                      <p className="font-semibold text-slate-800 dark:text-slate-200">
                        Analogy: {analogy.analogy}
                      </p>
                      <p className="mt-0.5 text-slate-600 dark:text-slate-400">
                        {analogy.explanation}
                      </p>
                    </div>
                    <div className="mt-3 space-y-2 text-xs">
                      <p>
                        <strong className="text-blue-600 dark:text-blue-400">You manage:</strong>{' '}
                        {details.userResponsibilities.join(', ')}.
                      </p>
                      <p>
                        <strong className="text-violet-600 dark:text-violet-400">
                          Provider manages:
                        </strong>{' '}
                        {details.providerResponsibilities.join(', ')}.
                      </p>
                      <p className="text-slate-500">
                        <strong>Use cases:</strong> {details.exampleUseCases.slice(0, 3).join(' · ')}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Shared Responsibility Visual Matrix */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-4 flex items-center gap-2">
              <Layers className="h-5 w-5 text-blue-600" />
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Shared Responsibility Diagram
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[520px] border-collapse text-center text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-700">
                    <th className="p-2.5 text-left font-semibold">Stack Layer</th>
                    <th className="p-2.5 font-semibold">IaaS</th>
                    <th className="p-2.5 font-semibold">PaaS</th>
                    <th className="p-2.5 font-semibold">SaaS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {SHARED_RESPONSIBILITY_LAYERS.map((row) => (
                    <tr key={row.layer}>
                      <td className="p-2.5 text-left font-medium text-slate-800 dark:text-slate-200">
                        {row.layer}
                      </td>
                      {(['iaas', 'paas', 'saas'] as const).map((k) => {
                        const isCustomer = row[k] === 'Customer';
                        return (
                          <td key={k} className="p-1.5">
                            <span
                              className={`block rounded-lg py-1.5 font-semibold ${
                                isCustomer
                                  ? 'bg-blue-100 text-blue-800 dark:bg-blue-950/70 dark:text-blue-300'
                                  : 'bg-violet-100 text-violet-800 dark:bg-violet-950/70 dark:text-violet-300'
                              }`}
                            >
                              {row[k]}
                            </span>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Deployment Models */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <h2 className="mb-1 text-lg font-bold text-slate-900 dark:text-white">
              Deployment Models (Separate from Service Models)
            </h2>
            <p className="mb-4 text-xs text-slate-500">
              Deployment models define who owns and can access the underlying infrastructure.
            </p>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {Object.values(DEPLOYMENT_MODEL_DETAILS).map((d) => (
                <div
                  key={d.model}
                  className="rounded-xl border border-slate-200 p-4 dark:border-slate-700"
                >
                  <Badge variant="violet" className="mb-2">
                    {d.fullName}
                  </Badge>
                  <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {d.summary}
                  </p>
                  <p className="mt-2 text-[11px] text-slate-500">
                    <strong>Best for:</strong> {d.suitableUseCases}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* Tab: Cloud Economics */}
      {activeTab === 'economics' && (
        <section className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {CLOUD_ECONOMICS_TOPICS.map((topic) => (
            <div
              key={topic.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
            >
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {topic.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {topic.summary}
                </p>
              </div>
              <div className="mt-4 rounded-xl bg-blue-50/70 p-3 text-xs font-medium text-blue-800 dark:bg-blue-950/40 dark:text-blue-300">
                Key Takeaway: {topic.keyTakeaway}
              </div>
            </div>
          ))}
        </section>
      )}

      {/* Tab: Flashcards */}
      {activeTab === 'flashcards' && (
        <section className="mx-auto max-w-xl space-y-4">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <Badge variant="violet">{currentCard.category}</Badge>
            <span>
              Card {cardIndex + 1} of {FLASHCARDS.length}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setFlipped((v) => !v)}
            className="flex min-h-[240px] w-full flex-col items-center justify-center rounded-2xl border-2 border-blue-200 bg-white p-8 text-center shadow-sm transition hover:border-blue-400 dark:border-blue-800 dark:bg-slate-900"
          >
            <span className="mb-3 text-[11px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
              {flipped ? 'Answer' : 'Question (Click to Flip)'}
            </span>
            <p className="text-lg font-semibold leading-relaxed text-slate-900 dark:text-white">
              {flipped ? currentCard.back : currentCard.front}
            </p>
            <span className="mt-5 inline-flex items-center gap-1.5 text-xs text-slate-400">
              <RotateCw className="h-3.5 w-3.5" /> Tap card to toggle answer
            </span>
          </button>

          <div className="flex items-center justify-between">
            <button
              onClick={() => {
                setFlipped(false);
                setCardIndex((prev) => (prev === 0 ? FLASHCARDS.length - 1 : prev - 1));
              }}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800"
            >
              <ChevronLeft className="h-4 w-4" /> Previous
            </button>
            <button
              onClick={() => {
                setFlipped(false);
                setCardIndex((prev) => (prev + 1) % FLASHCARDS.length);
              }}
              className="inline-flex items-center gap-1 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
            >
              Next <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </section>
      )}

      {/* Tab: 5-Question Quiz */}
      {activeTab === 'quiz' && (
        <section className="mx-auto max-w-3xl space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center gap-2 text-sm font-bold">
              <HelpCircle className="h-5 w-5 text-blue-600" />
              Cloud Computing Quick Quiz ({QUIZ_QUESTIONS.length} Questions)
            </div>
            <Badge variant="amber">
              <Trophy className="h-3.5 w-3.5" />
              Best Score: {quizBestScore !== null ? `${quizBestScore} / ${QUIZ_QUESTIONS.length}` : 'Not taken'}
            </Badge>
          </div>

          {QUIZ_QUESTIONS.map((q, idx) => {
            const chosen = selectedAnswers[q.id];
            const isCorrect = chosen === q.correctIndex;
            return (
              <div
                key={q.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="mb-2 flex items-center justify-between">
                  <Badge variant="slate">{q.category}</Badge>
                  <span className="text-xs font-semibold text-slate-400">Q{idx + 1}</span>
                </div>
                <p className="mb-3 text-sm font-semibold text-slate-900 dark:text-white">
                  {q.question}
                </p>
                <div className="space-y-2">
                  {q.options.map((opt, optIdx) => {
                    const isSelected = chosen === optIdx;
                    let cls =
                      'border-slate-200 bg-slate-50/70 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800/40';
                    if (quizSubmitted) {
                      if (optIdx === q.correctIndex) {
                        cls =
                          'border-emerald-500 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200';
                      } else if (isSelected && optIdx !== q.correctIndex) {
                        cls =
                          'border-rose-500 bg-rose-50 text-rose-900 dark:bg-rose-950/40 dark:text-rose-200';
                      }
                    } else if (isSelected) {
                      cls =
                        'border-blue-500 bg-blue-50 text-blue-900 dark:bg-blue-950/40 dark:text-blue-200';
                    }

                    return (
                      <button
                        key={opt}
                        type="button"
                        disabled={quizSubmitted}
                        onClick={() =>
                          setSelectedAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                        }
                        className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-xs font-medium transition ${cls}`}
                      >
                        <span>{opt}</span>
                        {quizSubmitted && optIdx === q.correctIndex && (
                          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                        )}
                        {quizSubmitted && isSelected && optIdx !== q.correctIndex && (
                          <XCircle className="h-4 w-4 text-rose-600" />
                        )}
                      </button>
                    );
                  })}
                </div>
                {quizSubmitted && (
                  <div
                    className={`mt-3 rounded-xl p-3 text-xs ${
                      isCorrect
                        ? 'bg-emerald-50 text-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-200'
                        : 'bg-rose-50 text-rose-900 dark:bg-rose-950/30 dark:text-rose-200'
                    }`}
                  >
                    <strong>{isCorrect ? 'Correct!' : 'Incorrect.'}</strong> {q.explanation}
                  </div>
                )}
              </div>
            );
          })}

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            {quizSubmitted ? (
              <>
                <p className="text-sm font-bold">
                  Your Score: {quizScore} / {QUIZ_QUESTIONS.length} (
                  {Math.round((quizScore / QUIZ_QUESTIONS.length) * 100)}%)
                </p>
                <button
                  onClick={handleRetakeQuiz}
                  className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                >
                  Retake Quiz
                </button>
              </>
            ) : (
              <>
                <p className="text-xs text-slate-500">
                  Answered {answeredCount} of {QUIZ_QUESTIONS.length} questions
                </p>
                <button
                  disabled={answeredCount < QUIZ_QUESTIONS.length}
                  onClick={handleSubmitQuiz}
                  className="rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Submit Quiz
                </button>
              </>
            )}
          </div>
        </section>
      )}
    </div>
  );
};
