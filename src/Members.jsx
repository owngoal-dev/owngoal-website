import { useState } from 'react';

// The roster is kept by hand. Avatars are addressed by user ID, which survives
// a rename; the profile link uses the login and does not.
const members = [
  { login: '0xJacky', id: 13096985 },
  { login: 'huami1314', id: 99124359 },
  { login: 'Lakr233', id: 25259084 },
  { login: 'lbr77', id: 53066066 },
  { login: 'Lessica', id: 5410705 },
  { login: 'NyaMisty', id: 5344431 },
  { login: 'Officeyutong', id: 9004058, badge: '/trans-flag.svg' },
  { login: 'pattern-f', id: 48882723 },
];

function shuffle(items) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function Member({ login, id, badge }) {
  const [failed, setFailed] = useState(false);

  if (failed) return null;

  return (
    <li className="w-7 min-w-0 sm:w-9">
      <a
        className="relative block transition duration-200 hover:-translate-y-0.5"
        href={`https://github.com/${login}`}
        target="_blank"
        rel="noreferrer"
        title={login}
      >
        <img
          src={`https://avatars.githubusercontent.com/u/${id}?s=120&v=4`}
          alt={login}
          width="36"
          height="36"
          onError={() => setFailed(true)}
          className="aspect-square h-auto w-full rounded-full border border-black/10 bg-neutral-200 object-cover dark:border-white/15 dark:bg-neutral-800"
        />
        {badge && (
          <img
            src={badge}
            alt=""
            className="absolute -right-0.5 -bottom-0.5 aspect-square w-[42%] rounded-full object-cover ring-[1.5px] ring-neutral-50 dark:ring-neutral-950"
          />
        )}
      </a>
    </li>
  );
}

// Everyone side by side, in a new order on every visit. Avatars shrink to stay
// on one line on the narrowest phones.
export default function Members() {
  const [order] = useState(() => shuffle(members));

  return (
    <ul
      className="m-0 flex list-none items-center justify-center gap-1.5 p-0 sm:gap-3"
      aria-label="Members"
    >
      {order.map((member) => (
        <Member key={member.id} {...member} />
      ))}
    </ul>
  );
}
