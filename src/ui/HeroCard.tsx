import React from 'react';
import { Button } from './Button';

interface HeroCardProps {
  farmName: string;
  animalCount: number;
  onRegisterAnimal: () => void;
}

export const HeroCard: React.FC<HeroCardProps> = ({
  farmName,
  animalCount,
  onRegisterAnimal,
}) => {
  return (
    <div
      className="fade-in-up mb-6"
      style={{
        background: 'linear-gradient(135deg, var(--g), var(--g2))',
        borderRadius: 'var(--radius-card)',
        padding: '24px',
        color: '#ffffff',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Simple pasture SVG */}
      <svg
        className="absolute left-0 bottom-0 opacity-20"
        width="200"
        height="100"
        viewBox="0 0 200 100"
        fill="none"
      >
        {/* Sun */}
        <circle cx="160" cy="30" r="15" fill="#ffffff" opacity="0.5" />
        {/* Hills */}
        <path d="M0 100 Q50 60 100 100" fill="#ffffff" opacity="0.3" />
        <path d="M60 100 Q110 50 160 100" fill="#ffffff" opacity="0.2" />
        {/* Sheep */}
        <ellipse cx="40" cy="85" rx="12" ry="8" fill="#ffffff" opacity="0.4" />
        <circle cx="28" cy="82" r="5" fill="#ffffff" opacity="0.4" />
        <ellipse cx="80" cy="88" rx="10" ry="7" fill="#ffffff" opacity="0.4" />
        <circle cx="70" cy="85" r="4" fill="#ffffff" opacity="0.4" />
      </svg>

      <div style={{ position: 'relative', zIndex: 1 }}>
        <h2
          className="text-xl font-bold mb-1"
          style={{
            fontFamily: 'var(--font)',
          }}
        >
          {farmName}
        </h2>
        <p
          className="mb-4"
          style={{
            fontFamily: 'var(--font)',
            opacity: 0.9,
          }}
        >
          {animalCount} حيوان في القطيع
        </p>
        <div
          style={{
            background: '#ffffff',
            borderRadius: 'var(--radius-button)',
            display: 'inline-block',
          }}
        >
          <Button
            onClick={onRegisterAnimal}
            style={{
              background: 'transparent',
              color: 'var(--g)',
              border: 'none',
              boxShadow: 'none',
            }}
          >
            تسجيل حيوان جديد
          </Button>
        </div>
      </div>
    </div>
  );
};
