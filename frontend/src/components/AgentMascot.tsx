"use client";
export default function AgentMascot() {
  return <svg viewBox="0 0 120 180" className="h-28 w-[75px] drop-shadow-lg agent-mascot" aria-hidden="true">
    <style>{`@keyframes agentMascotFloat { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-5px) } } @media (prefers-reduced-motion: no-preference) { .agent-mascot { animation: agentMascotFloat 3s ease-in-out infinite; } }`}</style>
    <defs><linearGradient id="hair" x2="0" y2="1"><stop stopColor="#ffd487"/><stop offset=".5" stopColor="#ef83be"/><stop offset="1" stopColor="#6479f5"/></linearGradient></defs>
    <path d="M29 47Q22 10 58 8Q94 7 95 46L103 78Q81 90 60 74Q38 91 18 76Z" fill="url(#hair)" stroke="#5657a8" strokeWidth="2"/>
    <path d="M42 105L38 133 45 157 55 156 53 129 61 111M66 108L68 133 63 158 75 160 82 130 79 104" fill="#e9b2bb" stroke="#ac718e" strokeWidth="2"/>
    <path d="M38 137l16 -3 3 30q-1 10-15 7l-4-7zM65 136l16 2-5 28q-5 9-16 3z" fill="#373c9e" stroke="#25296c" strokeWidth="2"/>
    <path d="M40 147l14-2m-12 11 13-2m12-7 13 2m-16 7 13 2" stroke="#f5bb75" strokeWidth="4"/>
    <path d="M40 59Q60 51 78 60L87 94 80 107Q59 116 35 106L39 89Z" fill="#4048a8" stroke="#292e78" strokeWidth="2"/>
    <path d="M43 60l17 18 16-18-8 34H51z" fill="#eef1ff"/>
    <path d="M59 74l5 5-3 17-5-3 1-14z" fill="#e45c89"/>
    <path d="M40 65l-8 25 15 17 6-5-11-15 8-19M78 65l9 26-16 16-5-6 11-15-8-18" fill="#5159bd" stroke="#34398e" strokeWidth="2"/>
    <path d="M46 101q8-4 14 3l-3 5-10-3zM70 101q-7-4-12 3l3 5 9-3z" fill="#f4c6bd"/>
    <ellipse cx="59" cy="39" rx="24" ry="27" fill="#ffddcc"/>
    <path d="M34 39Q28 13 56 11Q88 7 87 38L76 30 68 20 59 37 56 24 43 38 43 26Z" fill="url(#hair)"/>
    <ellipse cx="48" cy="42" rx="4" ry="6" fill="#425ac3"/><ellipse cx="70" cy="42" rx="4" ry="6" fill="#425ac3"/>
    <circle cx="49" cy="40" r="1.5" fill="white"/><circle cx="71" cy="40" r="1.5" fill="white"/>
    <path d="M55 53q5 5 10 0" fill="none" stroke="#bc7285" strokeWidth="2" strokeLinecap="round"/>
  </svg>;
}