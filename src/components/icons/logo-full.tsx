
import type { SVGProps } from "react";

export function LogoFull(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
        viewBox="0 0 160 160"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="Budget Tracker"
        {...props}
    >
        <defs>
            <linearGradient id="check-gradient" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#34D399" />
                <stop offset="100%" stopColor="#10B981" />
            </linearGradient>
            <filter id="logo-shadow" x="-10%" y="-10%" width="120%" height="120%">
                <feDropShadow dx="1" dy="2" stdDeviation="2" floodColor="#000000" floodOpacity="0.1"/>
            </filter>
        </defs>

        <g transform="translate(10, 5)">
            {/* Wallet Icon with Shadow */}
            <g filter="url(#logo-shadow)">
                {/* Main wallet body */}
                <path d="M10,10 C4.477,10 0,14.477 0,20 V80 C0,85.523 4.477,90 10,90 H110 C115.523,90 120,85.523 120,80 V20 C120,14.477 115.523,10 110,10 H10 Z" fill="#2563EB" />
                {/* Wallet flap */}
                <path d="M120,20 L60,20 Q40,20 20,5 L110,5 C115.523,5 120,9.477 120,15 V20 Z" fill="#1D4ED8" />
                {/* Wallet clasp */}
                <path d="M122,45 h10 a5,5 0 0 1 5,5 v10 a5,5 0 0 1 -5,5 h-10 a2,2 0 0 1 -2,-2 v-16 a2,2 0 0 1 2,-2 Z" fill="#2563EB" />
            </g>

            {/* Graph elements */}
            <path d="M25,65 L50,45 L75,55 L100,30" stroke="white" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M90,30 L100,30 L100,40" stroke="white" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            
            {/* Bar chart bars */}
            <rect x="48" y="70" width="12" height="10" fill="#FFFFFF" opacity="0.7" rx="2"/>
            <rect x="68" y="58" width="12" height="22" fill="#FFFFFF" opacity="0.7" rx="2"/>

            {/* Rupee Symbol */}
            <text x="22" y="78" fontFamily="Arial, sans-serif" fontSize="24" fontWeight="bold" fill="#FBBF24">₹</text>

             {/* Checkmark circle */}
            <g transform="translate(95, 65)">
                <circle cx="15" cy="15" r="15" fill="url(#check-gradient)" />
                <path d="M10,16 l5,5 l10,-10" stroke="white" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </g>
        </g>

        {/* Text */}
        <text x="80" y="135" textAnchor="middle" fontFamily="'Space Grotesk', sans-serif" fontSize="24" fontWeight="bold" fill="#0F172A" className="dark:fill-white">
            Budget Tracker
        </text>
    </svg>
  );
}
