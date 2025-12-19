import React from 'react';
import { Teacher } from './types';

export const PRE_REGISTERED_TEACHERS: Teacher[] = [
  { id: '1', name: 'RAHUL', code: 'MWT-1', doj: '02-06-2025', classes: ['9th', '10th', '11th', '12th'], subjects: ['Mathematics'], timing: '9 AM - 9 PM' },
  { id: '2', name: 'SHIVANI', code: 'MWT-2', doj: '02-06-2025', classes: ['10th', '11th', '12th'], subjects: ['Science', 'Arts'], timing: '4 PM - 9 PM' },
  { id: '3', name: 'AMAN', code: 'MWT-3', doj: '16-06-2025', classes: ['11th', '12th'], subjects: ['Science Stream'], timing: '6:30 PM - 9 PM' },
  { id: '4', name: 'TUSHAR', code: 'MWT-6', doj: '28-07-2025', classes: ['11th', '12th'], subjects: ['Accounts'], timing: '7 PM - 8 PM' },
  { id: '5', name: 'VINITA', code: 'MWT-8', doj: '11-09-2025', classes: ['6th', '7th', '8th'], subjects: ['All Subjects'], timing: '4 PM - 5 PM' },
  { id: '6', name: 'RITU', code: 'MWT-9', doj: '12-11-2025', classes: ['10th'], subjects: ['Social Studies (SST)'], timing: '10 AM - 11 AM' },
];

export const Logo = ({ className = "w-12 h-12" }: { className?: string }) => (
  <div className={`relative flex items-center justify-center rounded-full bg-white shadow-xl overflow-hidden ${className}`}>
    <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
      {/* Outer Glow Circle */}
      <circle cx="50" cy="50" r="48" fill="#031525" />
      
      {/* Neon Glow Definitions */}
      <defs>
        <filter id="neonBlueGlow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="1.5" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
        <clipPath id="circleClip">
          <circle cx="50" cy="50" r="48" />
        </clipPath>
      </defs>

      <g clipPath="url(#circleClip)">
        {/* The 'MW' Shape with Lightning Bolt */}
        {/* Left 'M' side */}
        <path 
          d="M18 62 L18 30 L32 55 L46 30 L46 62" 
          stroke="#00D2FF" 
          strokeWidth="6" 
          strokeLinejoin="round" 
          strokeLinecap="round"
          filter="url(#neonBlueGlow)"
        />
        {/* Right 'W' side transitioning to Lightning Bolt */}
        <path 
          d="M52 62 L52 30 L66 55 L80 30" 
          stroke="#00D2FF" 
          strokeWidth="6" 
          strokeLinejoin="round" 
          strokeLinecap="round"
          filter="url(#neonBlueGlow)"
        />
        {/* Lightning Bolt Extension */}
        <path 
          d="M80 30 L95 10 L78 45 L92 50 L75 80" 
          stroke="#00D2FF" 
          strokeWidth="5" 
          strokeLinejoin="round" 
          strokeLinecap="round"
          filter="url(#neonBlueGlow)"
        />

        {/* Lower Circle Mask for Text Area */}
        <circle cx="50" cy="115" r="55" fill="#031525" />

        {/* Typography */}
        <text 
          x="50" 
          y="72" 
          textAnchor="middle" 
          fill="white" 
          fontSize="7" 
          fontWeight="900" 
          fontFamily="Arial, sans-serif"
          letterSpacing="0.8"
        >MATHEMATICS</text>
        <text 
          x="50" 
          y="85" 
          textAnchor="middle" 
          fill="white" 
          fontSize="11" 
          fontWeight="900" 
          fontFamily="Arial, sans-serif"
          letterSpacing="1.2"
        >WARRIOR</text>
      </g>
    </svg>
  </div>
);

export const ALL_CLASSES = ['6th', '7th', '8th', '9th', '10th', '11th', '12th'];
export const ALL_SUBJECTS = ['Mathematics', 'Science', 'Arts', 'Accounts', 'Social Studies (SST)', 'Physics', 'Chemistry', 'Biology', 'English'];
