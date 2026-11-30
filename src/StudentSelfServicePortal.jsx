// FP-16 Student Self-Service Portal, reworked by FP-32 into the member's Overview tab.
// It is read-only on purpose: each card sums up one thing and links to the tab that has the detail,
// so every detail is edited in one place (Settings) and grading is explained in one place (Grading).
import { formatDay } from './Membership.jsx';
import { useLive } from './GradingProgress.jsx';

const DAY_ORDER = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const SLOT_LABEL = { adult: 'Adults', children: 'Children', mixed: 'Mixed' };

// The dojo's next class day, counting today. Day-level only: the class times are text like
// "9:00am – 10:00am", so a class earlier today still counts as today.
function nextClass(slots) {
  const today = (new Date().getDay() + 6) % 7; // getDay() is 0 = Sunday; DAY_ORDER starts on Monday
  const daysAway = (slot) => (DAY_ORDER.indexOf(slot.day) - today + 7) % 7;
  const next = [...slots].sort((a, b) => daysAway(a) - daysAway(b))[0];
  if (!next) return null;
  const when = daysAway(next) === 0 ? 'Today' : daysAway(next) === 1 ? 'Tomorrow' : next.day;
  return `${when}, ${next.time} (${SLOT_LABEL[next.type] ?? next.type})`;
}

function GradingCard({ user, onOpen }) {
  // Same live source as the Grading tab, so the two always show the same numbers.
  const [result] = useLive(`/students/${user.id}/eligibility`);
  const sessions = result?.checks.find((c) => c.rule.startsWith('Sessions')) ?? null;
  const percent = sessions ? Math.min(100, Math.round((sessions.actual / sessions.required) * 100)) : 0;

  return (
    <section className="panel">
      <div className="grading-head">
        <h2 className="panel-title">Grading</h2>
        {result?.nextRank && (
          <span className={result.eligible ? 'elg-badge ready' : 'elg-badge'}>{result.eligible ? 'Eligible' : 'Not yet'}</span>
        )}
      </div>
      {!result && <p>Loading your grading progress&hellip;</p>}
      {result && !sessions && <p>{result.reason ?? 'There is no grading progress to show yet.'}</p>}
      {sessions && (
        <>
          <p>{sessions.actual} of {sessions.required} sessions towards {result.nextRank}</p>
          <div className="elg-bar" aria-hidden="true">
            <div className={sessions.met ? 'elg-fill met' : 'elg-fill'} style={{ width: `${percent}%` }} />
          </div>
        </>
      )}
      <button type="button" className="link-button overview-link" onClick={() => onOpen('grading')}>
        See every grading requirement
      </button>
    </section>
  );
}

// onOpen(tab) switches the account page to another tab.
export default function StudentSelfServicePortal({ user, dojos, onOpen }) {
  const dojo = dojos.find((d) => d.name === user.dojo);
  const next = dojo && !dojo.isHq ? nextClass(dojo.slots ?? []) : null;

  return (
    <div className="overview">
      <section className="panel">
        <h2 className="panel-title">Your training</h2>
        <dl className="facts">
          <div><dt>Rank</dt><dd>{user.rank}</dd></div>
          <div><dt>Principal Dojo</dt><dd>{user.dojo || 'Not chosen yet'}</dd></div>
          <div><dt>Membership</dt><dd>{user.is_member ? `Member until ${formatDay(user.member_until)}` : 'Free account (not a member)'}</dd></div>
        </dl>
        <button type="button" className="link-button overview-link" onClick={() => onOpen('profile')}>
          Change your details in Settings
        </button>
      </section>

      <GradingCard user={user} onOpen={onOpen} />

      <section className="panel">
        <h2 className="panel-title">Classes</h2>
        {!dojo && <p>Choose your Principal Dojo in Settings to see its classes.</p>}
        {dojo?.isHq && <p>Headquarters runs classes every day of the week.</p>}
        {dojo && !dojo.isHq && <p>{next ? `Next class: ${next}` : 'No classes are listed for this dojo right now.'}</p>}
        <button type="button" className="link-button overview-link" onClick={() => onOpen(dojo ? 'classes' : 'profile')}>
          {dojo ? 'See all class times' : 'Go to Settings'}
        </button>
      </section>
    </div>
  );
}
