import React from 'react';
import AryamPhoto from '../Images/Aryam.jpg';
import ShahadPhoto from '../Images/Shahad.jpg';
import ShahadEssaiPhoto from '../Images/ShahadEssai.jpeg';

// To add a photo: import it above, then add  photo: yourImport  to the member
const team = [
  {
    name: 'Aryam Al-Alawi',
    email: 's2021293020@utas.edu.om',
    role: 'Student & Events Developer',
    text: 'Manages student profiles and event discovery.',
    photo: AryamPhoto,
  },
  {
    name: 'Shahad Al-Balushi',
    email: 's2021293035@utas.edu.om',
    role: 'Organizer & Admin Developer',
    text: 'Manages events and organizer tools.',
    photo: ShahadPhoto,
  },
  {
    name: 'Shahad Al-Essai',
    email: '66S2015@utas.edu.om',
    role: 'Skills & Opportunities Developer',
    text: 'Connects student skills with learning opportunities.',
    photo: ShahadEssaiPhoto,
  },
  {
    name: 'Al-Tahira Al-Ajmi',
    email: 's2021293070@utas.edu.om',
    role: 'Registration & Tracking Developer',
    text: 'Manages registrations and attendance tracking.',
  },
];

const initials = (n) => n.split(' ').map((p) => p[0]).join('').slice(0, 2);

const mvg = [
  ['Our mission', 'Making student opportunities accessible in one place.'],
  ['Our vision', 'A connected student community where everyone can grow and succeed.'],
  ['Our goal', 'More opportunities. More skills. A brighter future.'],
];

export const About = () => (
  <>
    <div className="page-head"><div className="wrap"><h1>About FORSA</h1>
      <p className="muted" style={{ maxWidth: '60ch' }}>FORSA is more than an events site. It connects events, trainings, external opportunities, your skills, registration, attendance and feedback in one platform.</p></div></div>
    <section className="sec"><div className="wrap"><div className="mvg">
      {mvg.map(([t, d]) => <div className="box" key={t}><h3>{t}</h3><p style={{ margin: 0 }}>{d}</p></div>)}
    </div></div></section>
    <section className="sec mist"><div className="wrap">
      <div className="sec-head"><h2>Meet our team</h2></div>
      <div className="team">
        {team.map((m) => (
          <div className="member" key={m.name}>
            {m.photo ? <img src={m.photo} alt={m.name} /> : <div className="ph" aria-hidden="true">{initials(m.name)}</div>}
            <div className="in"><h4>{m.name}</h4><small>{m.role}</small><p style={{ fontSize: '.9rem', margin: '0 0 .4rem' }}>{m.text}</p><a href={`mailto:${m.email}`}>{m.email}</a></div>
          </div>
        ))}
      </div>
    </div></section>
  </>
);
