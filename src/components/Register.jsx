import { useEffect, useRef, useState } from 'react';
import { MAX_TEAMS, TEAMS, teamById } from '../data/teams';
import { cleanName, cleanPhone, newSubmissionId, submitRegistration, validate } from '../lib/registration';
import { prefersReducedMotion, useReveal } from '../hooks';
import TeamIcon from './TeamIcon';
import Confetti from './Confetti';

/**
 * The team preference form. `teams` is controlled from App, so "Choose this team" on a
 * card can pre-select a team here.
 */
export default function Register({ teams, onToggleTeam, onClearTeams, focusSignal }) {
  const side = useReveal();
  const card = useReveal();
  const [values, setValues] = useState({ fullName: '', phone: '' });
  const [errors, setErrors] = useState({});
  const [alert, setAlert] = useState('');
  const [status, setStatus] = useState('idle'); // idle | submitting | success
  const [done, setDone] = useState(null); // { firstName, teamNames }
  const busy = useRef(false); // guards against double submits before React re-renders
  const submissionId = useRef(newSubmissionId());
  const nameRef = useRef(null);
  const phoneRef = useRef(null);
  const pickerRef = useRef(null);
  const successRef = useRef(null);

  const form = { ...values, teams };
  const full = teams.length >= MAX_TEAMS;

  // A changed form is a new submission. A retry of an unchanged one keeps its id,
  // so the server can tell it apart from a second submission.
  const touch = () => {
    submissionId.current = newSubmissionId();
    setAlert('');
  };

  // When a team is picked from a card, start a fresh form and put the cursor in the name field.
  useEffect(() => {
    if (!focusSignal) return;
    if (status === 'success') reset({ focus: false, keepTeams: true });
    const t = setTimeout(() => nameRef.current?.focus({ preventScroll: true }), prefersReducedMotion() ? 0 : 700);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusSignal]);

  useEffect(() => {
    if (teams.length) setErrors((e) => ({ ...e, teams: undefined }));
    touch();
  }, [teams]);

  useEffect(() => {
    if (status === 'success') successRef.current?.focus();
  }, [status]);

  const onChange = (e) => {
    const { name, value } = e.target;
    setValues((v) => ({ ...v, [name]: value }));
    touch();
    if (errors[name]) setErrors((er) => ({ ...er, [name]: validate({ ...form, [name]: value })[name] }));
  };

  const onBlur = (e) => {
    const { name, value } = e.target;
    if (value) setErrors((er) => ({ ...er, [name]: validate({ ...form, [name]: value })[name] }));
  };

  async function onSubmit(e) {
    e.preventDefault();
    if (busy.current) return;
    setAlert('');

    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length) {
      if (found.fullName) nameRef.current?.focus();
      else if (found.phone) phoneRef.current?.focus();
      else pickerRef.current?.querySelector('input')?.focus();
      return;
    }

    busy.current = true;
    setStatus('submitting');
    const payload = {
      fullName: cleanName(form.fullName),
      phone: cleanPhone(form.phone),
      teams: form.teams,
      website: e.currentTarget.elements.website.value, // honeypot
      submissionId: submissionId.current,
    };
    const result = await submitRegistration(payload);
    busy.current = false;

    if (result.ok) {
      setDone({ firstName: payload.fullName.split(' ')[0], teamNames: payload.teams.map((id) => teamById[id].name) });
      onClearTeams();
      setStatus('success');
      return;
    }
    setStatus('idle');
    setErrors((er) => ({ ...er, ...pick(result.errors, ['fullName', 'phone', 'teams']) }));
    setAlert(result.message);
  }

  function reset({ focus = true, keepTeams = false } = {}) {
    setValues({ fullName: '', phone: '' });
    if (!keepTeams) onClearTeams();
    setErrors({});
    setAlert('');
    setDone(null);
    setStatus('idle');
    submissionId.current = newSubmissionId();
    if (focus) setTimeout(() => nameRef.current?.focus(), 0);
  }

  const submitting = status === 'submitting';

  return (
    <section className="register" id="preference" aria-labelledby="register-title">
      <div className="container register__grid">
        <aside className="register__side reveal" ref={side}>
          <div className="snowcap snowcap--small" aria-hidden="true" />
          <img src="/assets/logo-light.png" alt="" width="66" height="80" className="register__logo" />
          <h2 id="register-title" className="section-title section-title--light">
            Your place is waiting.
          </h2>
          <p>Tell us which teams you would like to serve in. You can choose up to two. A team leader will contact you, usually within the week.</p>
          <ul className="register__next">
            <li><span aria-hidden="true">✓</span> Takes under a minute</li>
            <li><span aria-hidden="true">✓</span> A team leader calls or texts you</li>
            <li><span aria-hidden="true">✓</span> Meet your team and start serving</li>
          </ul>
          <p className="register__privacy">Your details are only shared with fellowship team leaders.</p>
        </aside>

        <div className="register__card reveal" ref={card}>
          {status !== 'success' ? (
            <form className="form" onSubmit={onSubmit} noValidate>
              <div className="field">
                <label htmlFor="fullName">Full name</label>
                <input
                  ref={nameRef}
                  id="fullName"
                  name="fullName"
                  type="text"
                  autoComplete="name"
                  placeholder="e.g. Hanna Tesfaye"
                  required
                  maxLength={80}
                  value={values.fullName}
                  onChange={onChange}
                  onBlur={onBlur}
                  readOnly={submitting}
                  aria-invalid={Boolean(errors.fullName)}
                  aria-describedby="fullName-error"
                />
                <FieldError id="fullName-error" message={errors.fullName} />
              </div>

              <div className="field">
                <label htmlFor="phone">Phone number</label>
                <div className="phone">
                  <EthiopianFlag />
                  <input
                    ref={phoneRef}
                    id="phone"
                    name="phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    placeholder="09XX XXX XXX"
                    required
                    maxLength={17}
                    value={values.phone}
                    onChange={onChange}
                    onBlur={onBlur}
                    readOnly={submitting}
                    aria-invalid={Boolean(errors.phone)}
                    aria-describedby="phone-hint phone-error"
                  />
                </div>
                <p className="field__hint" id="phone-hint">Ethiopian mobile: 09…, 07… or +251…</p>
                <FieldError id="phone-error" message={errors.phone} />
              </div>

              <fieldset className="field">
                <legend>Your team preference</legend>
                <p className="field__hint field__hint--top" id="teams-hint" aria-live="polite">
                  {full ? 'Two teams chosen. Deselect one to change it.' : 'Choose up to two teams.'}
                </p>
                <div
                  ref={pickerRef}
                  className={`picker${errors.teams ? ' is-invalid' : ''}`}
                  role="group"
                  aria-label="Teams"
                  aria-describedby="teams-hint teams-error"
                >
                  {TEAMS.map((t) => (
                    <label className="option" key={t.id}>
                      <input
                        type="checkbox"
                        name="teams"
                        value={t.id}
                        checked={teams.includes(t.id)}
                        disabled={submitting || (full && !teams.includes(t.id))}
                        onChange={() => onToggleTeam(t.id)}
                      />
                      <span className="option__box">
                        <span className="option__icon"><TeamIcon team={t} size={20} /></span>
                        <span className="option__name">{t.name}</span>
                        <span className="option__check">
                          <svg viewBox="0 0 12 12" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M2.5 6.2 5 8.6l4.5-5" />
                          </svg>
                        </span>
                      </span>
                    </label>
                  ))}
                </div>
                <FieldError id="teams-error" message={errors.teams} />
              </fieldset>

              {/* honeypot: hidden from people, bots fill it */}
              <div className="hp" aria-hidden="true">
                <label htmlFor="website">Website</label>
                <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" defaultValue="" />
              </div>

              {alert && (
                <div className="form__alert" role="alert">
                  {alert}
                </div>
              )}

              <button
                className={`btn btn--red btn--block btn--submit${submitting ? ' is-loading' : ''}`}
                type="submit"
                disabled={submitting}
                aria-busy={submitting}
              >
                <span className="btn__label">{submitting ? 'Submitting…' : 'Submit Preference'}</span>
                <span className="btn__spinner" aria-hidden="true" />
              </button>
            </form>
          ) : (
            <div className="success" ref={successRef} tabIndex={-1}>
              {!prefersReducedMotion() && <Confetti />}
              <div className="success__badge" aria-hidden="true">
                <svg viewBox="0 0 52 52">
                  <circle cx="26" cy="26" r="24" />
                  <path d="M15 27l7 7 15-16" />
                </svg>
              </div>
              <p className="kicker">Preference received</p>
              <h3 className="success__title">Thank you, {done.firstName}!</h3>
              <p className="success__text">
                You chose the <strong>{done.teamNames.join(' and the ')}</strong>. A team leader will reach out soon. Merry Christmas!
              </p>
              <button className="btn btn--ghost" type="button" onClick={() => reset()}>
                Submit for someone else
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function FieldError({ id, message }) {
  return (
    <p className="field__error" id={id} aria-live="polite">
      {message || ''}
    </p>
  );
}

function EthiopianFlag() {
  return (
    <svg className="phone__flag" viewBox="0 0 24 16" aria-hidden="true">
      <rect width="24" height="16" rx="2" fill="#DA121A" />
      <rect width="24" height="10.67" rx="2" fill="#FCDD09" />
      <rect width="24" height="5.33" rx="2" fill="#078930" />
      <rect y="3" width="24" height="2.33" fill="#078930" />
      <circle cx="12" cy="8" r="3.6" fill="#0F47AF" />
      <path d="M12 5.6l.6 1.7h1.8l-1.5 1.1.6 1.7-1.5-1-1.5 1 .6-1.7-1.5-1.1h1.8z" fill="#FCDD09" />
    </svg>
  );
}

const pick = (obj, keys) => Object.fromEntries(keys.filter((k) => obj?.[k]).map((k) => [k, obj[k]]));
