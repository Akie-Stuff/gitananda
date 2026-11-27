import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Heart,
  Sparkles,
  Droplets,
  Sprout,
  Hand,
  ShoppingBasket,
  Camera,
  Edit3,
  Check,
  Calendar,
  X,
  Upload,
  Star,
  Moon,
  Sun,
  Flower2,
  RotateCcw,
  Trash2,
} from 'lucide-react';

// ============================================================================
// TYPES & INTERFACES
// ============================================================================

type ToolType = 'interact' | 'plant' | 'water' | 'pick' | 'move';

type FlowerVariety = 'rose' | 'tulip' | 'daisy' | 'lavender' | 'sakura' | 'bluebell';

interface GardenFlower {
  id: string;
  variety: FlowerVariety;
  x: number; // percentage 5..95
  y: number; // percentage 15..88
  stage: 0 | 1 | 2; // 0: seed/sprout, 1: bud, 2: full bloom
  scale: number;
  animType: 'spin' | 'bounce' | 'sway' | 'glow';
  secretNote?: string;
  bloomCount: number;
}

interface SparkleParticle {
  id: string;
  x: number;
  y: number;
  color: string;
  size: number;
}

interface WaterDropParticle {
  id: string;
  x: number;
  y: number;
}

interface MemoryItem {
  id: number;
  title: string;
  caption: string;
  date: string;
  rotation: number;
  tapeColor: string;
  sceneType:
    | 'coffee'
    | 'stargazing'
    | 'rain'
    | 'sunset'
    | 'picnic'
    | 'icecream'
    | 'bookstore'
    | 'train'
    | 'flowers'
    | 'hug';
  customImage?: string; // base64 data URL from local upload
}

interface FallingHeart {
  id: string;
  x: number;
  speed: number;
  size: number;
  color: string;
  message: string;
}

interface BouquetFlower {
  id: string;
  variety: FlowerVariety | 'sunflower';
  angle: number;
  offsetX: number;
  offsetY: number;
}

// ============================================================================
// CONSTANTS & INITIAL DATA
// ============================================================================

const FLOWER_META: Record<
  FlowerVariety | 'sunflower',
  { name: string; color: string; accent: string; petalColor: string }
> = {
  rose: {
    name: 'Pastel Rose',
    color: '#F472B6',
    accent: '#FBCFE8',
    petalColor: '#F9A8D4',
  },
  tulip: {
    name: 'Peach Tulip',
    color: '#FB7185',
    accent: '#FECDD3',
    petalColor: '#FDA4AF',
  },
  daisy: {
    name: 'Cream Daisy',
    color: '#FBBF24',
    accent: '#FEF3C7',
    petalColor: '#FFFBEB',
  },
  lavender: {
    name: 'Dream Lavender',
    color: '#A78BFA',
    accent: '#EDE9FE',
    petalColor: '#C4B5FD',
  },
  sakura: {
    name: 'Blossom Sakura',
    color: '#F9A8D4',
    accent: '#FCE7F3',
    petalColor: '#FBCFE8',
  },
  bluebell: {
    name: 'Baby Bluebell',
    color: '#60A5FA',
    accent: '#DBEAFE',
    petalColor: '#93C5FD',
  },
  sunflower: {
    name: 'Sunny Bloom',
    color: '#F59E0B',
    accent: '#78350F',
    petalColor: '#FCD34D',
  },
};

const INITIAL_FLOWERS: GardenFlower[] = [
  {
    id: 'fl-1',
    variety: 'rose',
    x: 18,
    y: 52,
    stage: 2,
    scale: 1.05,
    animType: 'bounce',
    secretNote: 'You are the prettiest bloom in my entire life ♡',
    bloomCount: 1,
  },
  {
    id: 'fl-2',
    variety: 'lavender',
    x: 32,
    y: 66,
    stage: 2,
    scale: 1,
    animType: 'sway',
    bloomCount: 1,
  },
  {
    id: 'fl-3',
    variety: 'sakura',
    x: 47,
    y: 46,
    stage: 2,
    scale: 1.15,
    animType: 'spin',
    secretNote: 'Every day with you feels like the first warm day of spring 🌸',
    bloomCount: 1,
  },
  {
    id: 'fl-4',
    variety: 'tulip',
    x: 64,
    y: 62,
    stage: 2,
    scale: 1,
    animType: 'glow',
    bloomCount: 1,
  },
  {
    id: 'fl-5',
    variety: 'daisy',
    x: 78,
    y: 48,
    stage: 2,
    scale: 1.08,
    animType: 'spin',
    secretNote: 'Thank you for making me smile even on cloudy days ☀️',
    bloomCount: 1,
  },
  {
    id: 'fl-6',
    variety: 'bluebell',
    x: 24,
    y: 76,
    stage: 1,
    scale: 0.95,
    animType: 'sway',
    bloomCount: 0,
  },
  {
    id: 'fl-7',
    variety: 'rose',
    x: 72,
    y: 77,
    stage: 0,
    scale: 0.95,
    animType: 'bounce',
    bloomCount: 0,
  },
];

const INITIAL_MEMORIES: MemoryItem[] = [
  {
    id: 1,
    title: 'Our First Coffee Date',
    caption: 'when time stopped over two warm cups & nervous giggles ☕♡',
    date: 'chapter 01',
    rotation: -3,
    tapeColor: '#FBCFE8',
    sceneType: 'coffee',
  },
  {
    id: 2,
    title: 'Midnight Stargazing',
    caption: 'counting constellations, though my favorite star was right beside me ✨',
    date: 'chapter 02',
    rotation: 2.5,
    tapeColor: '#DDD6FE',
    sceneType: 'stargazing',
  },
  {
    id: 3,
    title: 'Dancing in the Rain',
    caption: 'one tiny umbrella and zero regrets getting soaked together ☔',
    date: 'chapter 03',
    rotation: -2,
    tapeColor: '#BAE6FD',
    sceneType: 'rain',
  },
  {
    id: 4,
    title: 'Golden Hour Laughs',
    caption: 'your laugh is still my favorite melody in the whole world 🌅',
    date: 'chapter 04',
    rotation: 3.2,
    tapeColor: '#FDE68A',
    sceneType: 'sunset',
  },
  {
    id: 5,
    title: 'Secret Meadow Picnic',
    caption: 'strawberries, warm breeze, and daydreaming about forever 🍓',
    date: 'chapter 05',
    rotation: -2.8,
    tapeColor: '#A7F3D0',
    sceneType: 'picnic',
  },
  {
    id: 6,
    title: 'Sweet Ice Cream Walks',
    caption: 'sharing the last bite because you always get the cherry on top 🍨',
    date: 'chapter 06',
    rotation: 1.8,
    tapeColor: '#FBCFE8',
    sceneType: 'icecream',
  },
  {
    id: 7,
    title: 'Quiet Bookstore Corners',
    caption: 'finding our next favorite story side by side 📚',
    date: 'chapter 07',
    rotation: -3.5,
    tapeColor: '#DDD6FE',
    sceneType: 'bookstore',
  },
  {
    id: 8,
    title: 'Window Seat Daydreams',
    caption: 'anywhere feels like home as long as i am holding your hand 🚃',
    date: 'chapter 08',
    rotation: 2.4,
    tapeColor: '#BAE6FD',
    sceneType: 'train',
  },
  {
    id: 9,
    title: 'Sunday Flower Market',
    caption: 'every petal reminded me of how gentle your heart is 🌷',
    date: 'chapter 09',
    rotation: -1.9,
    tapeColor: '#A7F3D0',
    sceneType: 'flowers',
  },
  {
    id: 10,
    title: 'Forever Safe Place',
    caption: 'in your arms is my favorite place to be, today and always 🤍',
    date: 'chapter 10',
    rotation: 2.9,
    tapeColor: '#FDE68A',
    sceneType: 'hug',
  },
];

const CATCH_HEART_MESSAGES = [
  'you make my heart skip a beat! 💓',
  'i love your cute smile so much ♡',
  'you are my favorite notification ✨',
  'sending you a million forehead kisses!',
  'life is sweeter with you in it 🍓',
  'you are my sunshine on rainy days ☀️',
  'my heart belongs to you forever 💌',
  'thank you for loving me the way you do 🌸',
];

const BUNNY_MESSAGES = [
  'munch munch! you’re sweeter than this carrot! 🥕♡',
  '*happy bunny hops* i love you beary—uh, bunny much! 🐰✨',
  'you make my little bunny heart go thump-thump! 💕',
  'yay! snacks with my favorite human! 🌸',
  'hippity hop! you’re the cutest person in this garden! 🌷',
];

const HIDDEN_GARDEN_SECRETS: Record<string, { title: string; message: string; emoji: string }> = {
  mushroom: {
    title: 'Tiny Toadstool Whisper',
    emoji: '🍄',
    message:
      'Psst! Even the little mushrooms in this forest know how hopelessly in love with you I am.',
  },
  stone: {
    title: 'Mossy Wishing Stone',
    emoji: '🪨',
    message:
      'Every wish I ever made on a dandelion came true the day you walked into my life.',
  },
  tree: {
    title: 'Carved Heart on the Ancient Oak',
    emoji: '🌳',
    message:
      'Rooted deep and growing stronger every season—just like us, my love.',
  },
  glowingFlower: {
    title: 'Moonbeam Fairy Blossom',
    emoji: '✨',
    message:
      'If I could bottle up the warmth I feel when you hold my hand, it would glow just like this.',
  },
};

const DEFAULT_LETTER = `if i could make a little world for you, it would look something like this. filled with flowers, tiny butterflies, warm sunshine, and all the little things that remind me of you.

thank you for being my safe harbor, my best friend, and my favorite adventure. here’s to all the seasons we’ve bloomed through and the endless gardens waiting ahead of us.`;

// ============================================================================
// CUSTOM SVG ARTWORK COMPONENTS
// ============================================================================

const FlowerIllustration: React.FC<{
  variety: FlowerVariety | 'sunflower';
  stage?: 0 | 1 | 2;
  size?: number;
}> = ({ variety, stage = 2, size = 56 }) => {
  const meta = FLOWER_META[variety];

  if (stage === 0) {
    // Cute sprout
    return (
      <svg width={size} height={size} viewBox="0 0 64 64" className="overflow-visible">
        <ellipse cx="32" cy="56" rx="14" ry="4" fill="#A7F3D0" opacity="0.6" />
        <path
          d="M32 55 C32 45, 32 40, 32 34"
          stroke="#4ADE80"
          strokeWidth="3.5"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M32 42 C24 38, 20 32, 24 28 C28 25, 32 34, 32 42 Z"
          fill="#86EFAC"
          stroke="#22C55E"
          strokeWidth="1.5"
        />
        <path
          d="M32 38 C40 34, 44 28, 40 24 C36 21, 32 30, 32 38 Z"
          fill="#4ADE80"
          stroke="#22C55E"
          strokeWidth="1.5"
        />
      </svg>
    );
  }

  if (stage === 1) {
    // Growing bud
    return (
      <svg width={size} height={size} viewBox="0 0 64 64" className="overflow-visible">
        <ellipse cx="32" cy="57" rx="15" ry="4" fill="#6EE7B7" opacity="0.5" />
        <path
          d="M32 56 Q30 40 32 24"
          stroke="#22C55E"
          strokeWidth="3.5"
          strokeLinecap="round"
          fill="none"
        />
        <path d="M32 44 Q20 40 22 33 Q28 33 32 44 Z" fill="#4ADE80" />
        <path d="M32 40 Q44 36 42 29 Q36 29 32 40 Z" fill="#86EFAC" />
        <path
          d="M25 24 C25 14, 39 14, 39 24 C39 30, 25 30, 25 24 Z"
          fill={meta.petalColor}
          stroke={meta.color}
          strokeWidth="1.8"
        />
        <path d="M26 25 Q32 31 38 25 Q32 28 26 25 Z" fill="#22C55E" />
      </svg>
    );
  }

  // Full bloom varieties
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className="overflow-visible drop-shadow-sm">
      <ellipse cx="32" cy="58" rx="14" ry="3.5" fill="#10B981" opacity="0.22" />
      {/* Stem & leaves */}
      <path
        d="M32 57 Q31 42 32 27"
        stroke="#22C55E"
        strokeWidth="3.5"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M32 46 C22 44, 18 37, 23 34 C27 32, 31 40, 32 46 Z"
        fill="#4ADE80"
        stroke="#16A34A"
        strokeWidth="1.2"
      />
      <path
        d="M32 42 C42 40, 46 33, 41 30 C37 28, 33 36, 32 42 Z"
        fill="#86EFAC"
        stroke="#16A34A"
        strokeWidth="1.2"
      />

      {variety === 'tulip' && (
        <g transform="translate(0, -2)">
          <path
            d="M20 24 C20 12, 26 10, 32 18 C38 10, 44 12, 44 24 C44 32, 20 32, 20 24 Z"
            fill={meta.petalColor}
            stroke={meta.color}
            strokeWidth="1.6"
          />
          <path
            d="M26 25 C26 13, 32 9, 32 9 C32 9, 38 13, 38 25 C38 31, 26 31, 26 25 Z"
            fill={meta.color}
            opacity="0.75"
          />
        </g>
      )}

      {variety === 'lavender' && (
        <g transform="translate(0, -3)">
          {[12, 17, 22, 27].map((cy, idx) => (
            <g key={cy}>
              <ellipse
                cx={28 - (idx % 2)}
                cy={cy}
                rx="4.5"
                ry="3"
                fill={meta.color}
                transform={`rotate(-20 28 ${cy})`}
              />
              <ellipse
                cx={36 + (idx % 2)}
                cy={cy + 1}
                rx="4.5"
                ry="3"
                fill={meta.petalColor}
                transform={`rotate(20 36 ${cy})`}
              />
            </g>
          ))}
          <ellipse cx="32" cy="9" rx="3.5" ry="4" fill={meta.color} />
        </g>
      )}

      {variety === 'bluebell' && (
        <g transform="translate(0, -1)">
          <path
            d="M22 26 C22 14, 42 14, 42 26 L45 30 Q38 27 32 30 Q26 27 19 30 Z"
            fill={meta.petalColor}
            stroke={meta.color}
            strokeWidth="1.6"
          />
          <circle cx="32" cy="29" r="2.5" fill="#FDE047" />
        </g>
      )}

      {(variety === 'rose' || variety === 'sakura' || variety === 'daisy' || variety === 'sunflower') && (
        <g transform="translate(32, 23)">
          {[0, 60, 120, 180, 240, 300].map((deg) => (
            <ellipse
              key={deg}
              cx="0"
              cy="-10"
              rx={variety === 'daisy' ? '4.2' : '6.5'}
              ry={variety === 'daisy' ? '9.5' : '8.5'}
              fill={meta.petalColor}
              stroke={meta.color}
              strokeWidth="1.3"
              transform={`rotate(${deg})`}
            />
          ))}
          {variety === 'rose' && (
            <>
              <circle cx="0" cy="0" r="8" fill={meta.color} />
              <path
                d="M-4 -2 C-2 -6, 5 -5, 4 0 C3 5, -5 4, -3 -1"
                stroke="#FFF1F2"
                strokeWidth="1.6"
                fill="none"
                strokeLinecap="round"
              />
            </>
          )}
          {variety === 'sakura' && (
            <>
              <circle cx="0" cy="0" r="5" fill="#F472B6" />
              <circle cx="-2" cy="-2" r="1.2" fill="#FEF08A" />
              <circle cx="2" cy="-1" r="1.2" fill="#FEF08A" />
              <circle cx="0" cy="2.5" r="1.2" fill="#FEF08A" />
            </>
          )}
          {variety === 'daisy' && <circle cx="0" cy="0" r="6" fill="#FBBF24" stroke="#F59E0B" strokeWidth="1.2" />}
          {variety === 'sunflower' && (
            <circle cx="0" cy="0" r="7.5" fill="#78350F" stroke="#451A03" strokeWidth="1.2" />
          )}
        </g>
      )}
    </svg>
  );
};

// Custom bespoke romantic SVG scenes for the 10 Polaroid slots before user uploads photos
const MemorySceneArtwork: React.FC<{ sceneType: MemoryItem['sceneType'] }> = ({ sceneType }) => {
  switch (sceneType) {
    case 'coffee':
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full bg-[#FFF5F7]">
          <rect width="240" height="180" fill="#FCE7F3" />
          <circle cx="195" cy="38" r="22" fill="#FDE68A" opacity="0.7" />
          <rect x="0" y="130" width="240" height="50" fill="#FBCFE8" />
          {/* Two cute latte mugs */}
          <rect x="65" y="95" width="42" height="36" rx="8" fill="#FFFDF7" stroke="#F472B6" strokeWidth="2.5" />
          <path d="M107 103 C118 103, 118 122, 107 122" stroke="#F472B6" strokeWidth="2.5" fill="none" />
          <rect x="133" y="95" width="42" height="36" rx="8" fill="#E0F2FE" stroke="#60A5FA" strokeWidth="2.5" />
          <path d="M175 103 C186 103, 186 122, 175 122" stroke="#60A5FA" strokeWidth="2.5" fill="none" />
          {/* Steam & hearts */}
          <path d="M84 85 Q80 74 86 66" stroke="#F472B6" strokeWidth="2" fill="none" strokeLinecap="round" />
          <path d="M154 85 Q150 74 156 66" stroke="#60A5FA" strokeWidth="2" fill="none" strokeLinecap="round" />
          <text x="112" y="64" fontSize="22">💕</text>
        </svg>
      );
    case 'stargazing':
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full">
          <defs>
            <linearGradient id="nightGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#312E81" />
              <stop offset="100%" stopColor="#6D28D9" />
            </linearGradient>
          </defs>
          <rect width="240" height="180" fill="url(#nightGrad)" />
          <circle cx="52" cy="40" r="16" fill="#FEF08A" />
          <circle cx="59" cy="36" r="14" fill="#312E81" />
          {[
            [110, 32],
            [165, 28],
            [200, 58],
            [135, 65],
            [85, 72],
            [185, 92],
          ].map(([cx, cy], i) => (
            <circle key={i} cx={cx} cy={cy} r="2.2" fill="#FEF9C3" />
          ))}
          <path d="M0 140 Q120 112 240 140 L240 180 L0 180 Z" fill="#1E1B4B" />
          <circle cx="108" cy="126" r="8" fill="#FBCFE8" />
          <circle cx="128" cy="128" r="7.5" fill="#BAE6FD" />
          <text x="113" y="108" fontSize="16">✨</text>
        </svg>
      );
    case 'rain':
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full">
          <rect width="240" height="180" fill="#E0F2FE" />
          <path d="M55 95 C55 50, 185 50, 185 95 Z" fill="#F472B6" />
          <path d="M120 95 L120 148 C120 156, 110 156, 110 149" stroke="#DB2777" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          {[35, 60, 195, 215, 45, 180].map((x, i) => (
            <line key={i} x1={x} y1={25 + i * 12} x2={x - 6} y2={42 + i * 12} stroke="#60A5FA" strokeWidth="2.2" strokeLinecap="round" />
          ))}
          <rect x="0" y="152" width="240" height="28" fill="#BAE6FD" />
          <text x="110" y="42" fontSize="20">☔</text>
        </svg>
      );
    case 'sunset':
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full">
          <defs>
            <linearGradient id="sunGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FBCFE8" />
              <stop offset="55%" stopColor="#FDE68A" />
              <stop offset="100%" stopColor="#FDA4AF" />
            </linearGradient>
          </defs>
          <rect width="240" height="180" fill="url(#sunGrad)" />
          <circle cx="120" cy="112" r="34" fill="#FFFBEB" opacity="0.9" />
          <path d="M0 125 Q70 112 130 125 T240 122 L240 180 L0 180 Z" fill="#F472B6" opacity="0.45" />
          <path d="M0 142 Q90 130 160 142 T240 140 L240 180 L0 180 Z" fill="#A7F3D0" />
          <text x="108" y="72" fontSize="22">🧡</text>
        </svg>
      );
    case 'picnic':
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full">
          <rect width="240" height="180" fill="#D1FAE5" />
          <circle cx="42" cy="36" r="18" fill="#FDE047" opacity="0.75" />
          <polygon points="40,145 200,145 220,175 20,175" fill="#FFFDF7" stroke="#FDA4AF" strokeWidth="2" />
          <rect x="92" y="116" width="56" height="32" rx="6" fill="#FBBF24" stroke="#B45309" strokeWidth="2" />
          <path d="M102 116 C102 96, 138 96, 138 116" stroke="#B45309" strokeWidth="3" fill="none" />
          <text x="64" y="138" fontSize="20">🍓</text>
          <text x="155" y="138" fontSize="20">🥐</text>
          <text x="112" y="88" fontSize="18">🦋</text>
        </svg>
      );
    case 'icecream':
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full">
          <rect width="240" height="180" fill="#EDE9FE" />
          <polygon points="82,95 110,95 96,152" fill="#FCD34D" />
          <circle cx="96" cy="84" r="17" fill="#F9A8D4" />
          <circle cx="96" cy="64" r="13" fill="#FFFBEB" />
          <circle cx="96" cy="49" r="4" fill="#EF4444" />
          <polygon points="130,95 158,95 144,152" fill="#FCD34D" />
          <circle cx="144" cy="84" r="17" fill="#93C5FD" />
          <circle cx="144" cy="64" r="13" fill="#A7F3D0" />
          <text x="111" y="42" fontSize="18">💖</text>
        </svg>
      );
    case 'bookstore':
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full">
          <rect width="240" height="180" fill="#FEF3C7" />
          <rect x="48" y="45" width="68" height="90" rx="6" fill="#FBCFE8" stroke="#EC4899" strokeWidth="2" />
          <rect x="124" y="45" width="68" height="90" rx="6" fill="#DBEAFE" stroke="#3B82F6" strokeWidth="2" />
          <line x1="62" y1="68" x2="102" y2="68" stroke="#DB2777" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="62" y1="84" x2="96" y2="84" stroke="#DB2777" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="138" y1="68" x2="178" y2="68" stroke="#2563EB" strokeWidth="2.5" strokeLinecap="round" />
          <text x="110" y="158" fontSize="18">📖♡</text>
        </svg>
      );
    case 'train':
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full">
          <rect width="240" height="180" fill="#E0F2FE" />
          <rect x="34" y="24" width="172" height="118" rx="18" fill="#FFFDF7" stroke="#93C5FD" strokeWidth="4" />
          <path d="M36 112 Q95 85 150 110 T204 102 L204 140 L36 140 Z" fill="#A7F3D0" />
          <circle cx="164" cy="56" r="16" fill="#FDE68A" />
          <text x="72" y="84" fontSize="22">☁️</text>
          <text x="108" y="164" fontSize="18">💌</text>
        </svg>
      );
    case 'flowers':
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full">
          <rect width="240" height="180" fill="#FCE7F3" />
          <polygon points="88,88 152,88 134,158 106,158" fill="#FDE68A" stroke="#F59E0B" strokeWidth="2" />
          <circle cx="98" cy="72" r="16" fill="#F472B6" />
          <circle cx="122" cy="62" r="18" fill="#C084FC" />
          <circle cx="144" cy="74" r="16" fill="#60A5FA" />
          <circle cx="118" cy="84" r="15" fill="#FBBF24" />
          <text x="112" y="38" fontSize="20">🌷</text>
        </svg>
      );
    case 'hug':
    default:
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full">
          <rect width="240" height="180" fill="#FFE4E9" />
          <circle cx="120" cy="92" r="54" fill="#FFFDF7" opacity="0.85" />
          <path
            d="M120 128 C120 128, 76 98, 76 72 C76 56, 94 48, 108 60 C114 65, 120 72, 120 72 C120 72, 126 65, 132 60 C146 48, 164 56, 164 72 C164 98, 120 128, 120 128 Z"
            fill="#F472B6"
          />
          <text x="108" y="156" fontSize="18">🤍✨</text>
        </svg>
      );
  }
};

// Cute animated bunny SVG
const CuteBunnySVG: React.FC<{ isHappy: boolean }> = ({ isHappy }) => (
  <svg width="130" height="145" viewBox="0 0 130 145" className="overflow-visible drop-shadow-md">
    {/* Shadow */}
    <ellipse cx="65" cy="136" rx="34" ry="7" fill="#10B981" opacity="0.25" />
    {/* Left & Right Ears */}
    <g
      style={{
        transformOrigin: '50px 55px',
        transform: isHappy ? 'rotate(-12deg)' : 'rotate(-4deg)',
        transition: 'transform 0.3s ease',
      }}
    >
      <ellipse cx="48" cy="30" rx="11" ry="28" fill="#FFFDF7" stroke="#E5E7EB" strokeWidth="2" />
      <ellipse cx="48" cy="32" rx="5.5" ry="20" fill="#FBCFE8" />
    </g>
    <g
      style={{
        transformOrigin: '80px 55px',
        transform: isHappy ? 'rotate(14deg)' : 'rotate(5deg)',
        transition: 'transform 0.3s ease',
      }}
    >
      <ellipse cx="82" cy="30" rx="11" ry="28" fill="#FFFDF7" stroke="#E5E7EB" strokeWidth="2" />
      <ellipse cx="82" cy="32" rx="5.5" ry="20" fill="#FBCFE8" />
    </g>
    {/* Body */}
    <ellipse cx="65" cy="105" rx="28" ry="27" fill="#FFFDF7" stroke="#E5E7EB" strokeWidth="2" />
    <ellipse cx="65" cy="108" rx="16" ry="18" fill="#FCE7F3" opacity="0.7" />
    {/* Little paws */}
    <ellipse cx="48" cy="129" rx="10" ry="6" fill="#FFFDF7" stroke="#E5E7EB" strokeWidth="2" />
    <ellipse cx="82" cy="129" rx="10" ry="6" fill="#FFFDF7" stroke="#E5E7EB" strokeWidth="2" />
    {/* Head */}
    <ellipse cx="65" cy="68" rx="29" ry="24" fill="#FFFDF7" stroke="#E5E7EB" strokeWidth="2" />
    {/* Rosy Cheeks */}
    <ellipse cx="47" cy="74" rx="6.5" ry="4" fill="#F9A8D4" opacity="0.75" />
    <ellipse cx="83" cy="74" rx="6.5" ry="4" fill="#F9A8D4" opacity="0.75" />
    {/* Eyes */}
    {isHappy ? (
      <>
        <path d="M49 66 Q54 60 59 66" stroke="#4B5563" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        <path d="M71 66 Q76 60 81 66" stroke="#4B5563" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      </>
    ) : (
      <>
        <circle cx="54" cy="65" r="3.8" fill="#374151" />
        <circle cx="55.2" cy="63.8" r="1.3" fill="#FFFFFF" />
        <circle cx="76" cy="65" r="3.8" fill="#374151" />
        <circle cx="77.2" cy="63.8" r="1.3" fill="#FFFFFF" />
      </>
    )}
    {/* Pink nose & cute mouth */}
    <polygon points="62,72 68,72 65,76" fill="#F472B6" />
    <path d="M60 79 Q65 83 65 76 Q65 83 70 79" stroke="#6B7280" strokeWidth="1.8" fill="none" strokeLinecap="round" />
    {/* Flower crown accent */}
    <circle cx="65" cy="45" r="5" fill="#F472B6" />
    <circle cx="57" cy="47" r="4" fill="#FBBF24" />
    <circle cx="73" cy="47" r="4" fill="#A78BFA" />
  </svg>
);

// ============================================================================
// MAIN APPLICATION COMPONENT
// ============================================================================

export default function App() {
  // 1. Opening Envelope State
  const [hasEnteredGarden, setHasEnteredGarden] = useState(false);
  const [isEnvelopeOpen, setIsEnvelopeOpen] = useState(false);

  // 2. Interactive Flower Garden State
  const [flowers, setFlowers] = useState<GardenFlower[]>(INITIAL_FLOWERS);
  const [activeTool, setActiveTool] = useState<ToolType>('interact');
  const [selectedSeedVariety, setSelectedSeedVariety] = useState<FlowerVariety>('rose');
  const [basket, setBasket] = useState<FlowerVariety[]>(['sakura', 'rose']);
  const [isBasketOpen, setIsBasketOpen] = useState(false);
  const [sparkles, setSparkles] = useState<SparkleParticle[]>([]);
  const [waterDrops, setWaterDrops] = useState<WaterDropParticle[]>([]);
  const [gardenToast, setGardenToast] = useState<string | null>(null);
  const [draggingFlowerId, setDraggingFlowerId] = useState<string | null>(null);

  // Sunflower cursor tracking
  const gardenRef = useRef<HTMLDivElement | null>(null);
  const [sunflowerAngle, setSunflowerAngle] = useState({ x: 0, y: 0 });

  // Butterflies autonomous fluttering
  const [butterflies, setButterflies] = useState([
    { id: 'bf-1', x: 22, y: 30, color: '#F9A8D4', flip: false },
    { id: 'bf-2', x: 68, y: 26, color: '#C4B5FD', flip: true },
    { id: 'bf-3', x: 52, y: 58, color: '#93C5FD', flip: false },
  ]);

  // Hidden garden object modal
  const [activeSecretKey, setActiveSecretKey] = useState<string | null>(null);

  // 3A. Catch the Hearts Mini-game
  const [isCatchGameActive, setIsCatchGameActive] = useState(false);
  const [fallingHearts, setFallingHearts] = useState<FallingHeart[]>([]);
  const [caughtCount, setCaughtCount] = useState(0);
  const [latestHeartMsg, setLatestHeartMsg] = useState<string>(
    'tap "start catching ♡" to catch falling love notes!'
  );

  // 3B. Make a Bouquet State
  const [bouquetFlowers, setBouquetFlowers] = useState<BouquetFlower[]>([
    { id: 'bq-1', variety: 'rose', angle: -18, offsetX: -28, offsetY: -8 },
    { id: 'bq-2', variety: 'lavender', angle: 0, offsetX: 0, offsetY: -18 },
    { id: 'bq-3', variety: 'tulip', angle: 18, offsetX: 28, offsetY: -8 },
  ]);
  const [bouquetCompleted, setBouquetCompleted] = useState(false);

  // 3C. Feed the Little Bunny State
  const [bunnyHappy, setBunnyHappy] = useState(false);
  const [carrotsFed, setCarrotsFed] = useState(0);
  const [bunnyMessage, setBunnyMessage] = useState<string>(
    'hi there! i’m mochi the garden bunny 🐰 tap a carrot to feed me!'
  );

  // 4. Our Memories Scrapbook State
  const [memories, setMemories] = useState<MemoryItem[]>(() => {
    try {
      const saved = localStorage.getItem('forever_garden_memories_v1');
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore storage errors
    }
    return INITIAL_MEMORIES;
  });
  const [selectedMemoryId, setSelectedMemoryId] = useState<number | null>(null);
  const [editingCaptionId, setEditingCaptionId] = useState<number | null>(null);

  // 5. Vintage Love Letter State
  const [letterText, setLetterText] = useState<string>(() => {
    try {
      return localStorage.getItem('forever_garden_letter_v1') || DEFAULT_LETTER;
    } catch {
      return DEFAULT_LETTER;
    }
  });
  const [isEditingLetter, setIsEditingLetter] = useState(false);

  // 6. Anniversary Counter State
  const [anniversaryDateStr, setAnniversaryDateStr] = useState<string>(() => {
    try {
      const saved = localStorage.getItem('forever_garden_date_v1');
      if (saved) return saved;
    } catch {
      // ignore
    }
    // Default to 1 year ago from current date
    const d = new Date();
    d.setFullYear(d.getFullYear() - 1);
    return d.toISOString().slice(0, 16);
  });
  const [isDateModalOpen, setIsDateModalOpen] = useState(false);
  const [timeElapsed, setTimeElapsed] = useState({
    days: 365,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });

  // 7. Final Surprise Starry Night State
  const [isStarryNightOpen, setIsStarryNightOpen] = useState(false);
  const [couplePhoto, setCouplePhoto] = useState<string | null>(() => {
    try {
      return localStorage.getItem('forever_garden_couple_photo_v1');
    } catch {
      return null;
    }
  });

  // ============================================================================
  // EFFECTS & HELPERS
  // ============================================================================

  // Save memories to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('forever_garden_memories_v1', JSON.stringify(memories));
    } catch {
      // Handle quota gracefully
    }
  }, [memories]);

  // Save letter to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('forever_garden_letter_v1', letterText);
    } catch {
      // ignore
    }
  }, [letterText]);

  // Save anniversary date
  useEffect(() => {
    try {
      localStorage.setItem('forever_garden_date_v1', anniversaryDateStr);
    } catch {
      // ignore
    }
  }, [anniversaryDateStr]);

  // Live ticking Anniversary Counter
  useEffect(() => {
    const updateCounter = () => {
      const start = new Date(anniversaryDateStr).getTime();
      const now = Date.now();
      const diff = Math.max(0, now - start);
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((diff / (1000 * 60)) % 60);
      const seconds = Math.floor((diff / 1000) % 60);
      setTimeElapsed({ days, hours, minutes, seconds });
    };
    updateCounter();
    const interval = setInterval(updateCounter, 1000);
    return () => clearInterval(interval);
  }, [anniversaryDateStr]);

  // Autonomous butterfly wandering
  useEffect(() => {
    if (!hasEnteredGarden) return;
    const interval = setInterval(() => {
      setButterflies((prev) =>
        prev.map((bf) => {
          const nextX = Math.min(90, Math.max(10, bf.x + (Math.random() * 24 - 12)));
          const nextY = Math.min(78, Math.max(15, bf.y + (Math.random() * 18 - 9)));
          return {
            ...bf,
            x: nextX,
            y: nextY,
            flip: nextX < bf.x,
          };
        })
      );
    }, 3200);
    return () => clearInterval(interval);
  }, [hasEnteredGarden]);

  // Catch the Hearts spawner
  useEffect(() => {
    if (!isCatchGameActive) return;
    const spawnInterval = setInterval(() => {
      const colors = ['#F472B6', '#FB7185', '#C084FC', '#60A5FA', '#FBBF24'];
      const newHeart: FallingHeart = {
        id: `heart-${Date.now()}-${Math.random()}`,
        x: 10 + Math.random() * 80,
        speed: 3.4 + Math.random() * 1.8,
        size: 26 + Math.floor(Math.random() * 10),
        color: colors[Math.floor(Math.random() * colors.length)],
        message: CATCH_HEART_MESSAGES[Math.floor(Math.random() * CATCH_HEART_MESSAGES.length)],
      };
      setFallingHearts((prev) => [...prev.slice(-12), newHeart]);
    }, 950);
    return () => clearInterval(spawnInterval);
  }, [isCatchGameActive]);

  const showToast = useCallback((msg: string) => {
    setGardenToast(msg);
    setTimeout(() => {
      setGardenToast((current) => (current === msg ? null : current));
    }, 3200);
  }, []);

  const triggerSparkles = useCallback((xPct: number, yPct: number) => {
    const colors = ['#F472B6', '#FDE047', '#C084FC', '#6EE7B7', '#93C5FD'];
    const burst: SparkleParticle[] = Array.from({ length: 8 }).map((_, i) => ({
      id: `sp-${Date.now()}-${i}-${Math.random()}`,
      x: xPct + (Math.random() * 10 - 5),
      y: yPct + (Math.random() * 10 - 5),
      color: colors[i % colors.length],
      size: 12 + Math.random() * 10,
    }));
    setSparkles((prev) => [...prev, ...burst]);
    setTimeout(() => {
      setSparkles((prev) => prev.filter((p) => !burst.some((b) => b.id === p.id)));
    }, 900);
  }, []);

  const triggerWaterDrops = useCallback((xPct: number, yPct: number) => {
    const drops: WaterDropParticle[] = Array.from({ length: 5 }).map((_, i) => ({
      id: `wd-${Date.now()}-${i}`,
      x: xPct + (Math.random() * 6 - 3),
      y: yPct - 6 + Math.random() * 4,
    }));
    setWaterDrops((prev) => [...prev, ...drops]);
    setTimeout(() => {
      setWaterDrops((prev) => prev.filter((d) => !drops.some((nd) => nd.id === d.id)));
    }, 750);
  }, []);

  // ============================================================================
  // GARDEN INTERACTION HANDLERS
  // ============================================================================

  const handleGardenPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!gardenRef.current) return;
    const rect = gardenRef.current.getBoundingClientRect();
    const relX = ((e.clientX - rect.left) / rect.width) * 100;
    const relY = ((e.clientY - rect.top) / rect.height) * 100;

    // Sunflower sits around x: 86%, y: 34%
    const dx = Math.max(-8, Math.min(8, (relX - 86) * 0.14));
    const dy = Math.max(-8, Math.min(8, (relY - 34) * 0.14));
    setSunflowerAngle({ x: dx, y: dy });

    // Drag flower if moving
    if (draggingFlowerId && activeTool === 'move') {
      const clampedX = Math.max(7, Math.min(93, relX));
      const clampedY = Math.max(24, Math.min(88, relY));
      setFlowers((prev) =>
        prev.map((fl) => (fl.id === draggingFlowerId ? { ...fl, x: clampedX, y: clampedY } : fl))
      );
    }
  };

  const handleGardenCanvasClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (activeTool !== 'plant' || !gardenRef.current) return;
    const rect = gardenRef.current.getBoundingClientRect();
    const x = Math.max(8, Math.min(92, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(28, Math.min(86, ((e.clientY - rect.top) / rect.height) * 100));

    const anims: GardenFlower['animType'][] = ['spin', 'bounce', 'sway', 'glow'];
    const newFlower: GardenFlower = {
      id: `fl-${Date.now()}`,
      variety: selectedSeedVariety,
      x,
      y,
      stage: 0,
      scale: 0.95 + Math.random() * 0.2,
      animType: anims[Math.floor(Math.random() * anims.length)],
      bloomCount: 0,
    };

    setFlowers((prev) => [...prev, newFlower]);
    triggerSparkles(x, y);
    showToast(`planted a tiny ${FLOWER_META[selectedSeedVariety].name} seed! use the watering can 💧`);
  };

  const handleFlowerClick = (e: React.MouseEvent, flower: GardenFlower) => {
    e.stopPropagation();

    if (activeTool === 'water') {
      triggerWaterDrops(flower.x, flower.y);
      if (flower.stage < 2) {
        const nextStage = (flower.stage + 1) as 0 | 1 | 2;
        setFlowers((prev) =>
          prev.map((f) => (f.id === flower.id ? { ...f, stage: nextStage } : f))
        );
        if (nextStage === 2) {
          triggerSparkles(flower.x, flower.y);
          showToast(`✨ your ${FLOWER_META[flower.variety].name} blossomed into full bloom!`);
        } else {
          showToast('💧 watered! it grew into a cute bud—water once more to bloom!');
        }
      } else {
        triggerSparkles(flower.x, flower.y);
        showToast('this flower is already happily blooming in the sunshine 🌸');
      }
      return;
    }

    if (activeTool === 'pick') {
      if (flower.stage < 2) {
        showToast('water this little sprout first so it blooms before picking! 💧');
        return;
      }
      triggerSparkles(flower.x, flower.y);
      setBasket((prev) => [...prev, flower.variety]);
      setFlowers((prev) => prev.filter((f) => f.id !== flower.id));
      showToast(`picked a ${FLOWER_META[flower.variety].name} into your basket! 🧺`);
      return;
    }

    if (activeTool === 'interact') {
      // Make flower bloom/dance and reveal secret note if present
      setFlowers((prev) =>
        prev.map((f) =>
          f.id === flower.id
            ? {
                ...f,
                stage: 2,
                bloomCount: f.bloomCount + 1,
              }
            : f
        )
      );
      triggerSparkles(flower.x, flower.y);
      if (flower.secretNote) {
        showToast(`💌 "${flower.secretNote}"`);
      } else {
        showToast(`✨ ${FLOWER_META[flower.variety].name} dances happily for you!`);
      }
    }
  };

  // Bouquet handlers
  const handleAddBouquetFlower = (variety: FlowerVariety | 'sunflower') => {
    if (bouquetFlowers.length >= 9) {
      showToast('your bouquet is overflowing with love! (max 9 blooms) 💐');
      return;
    }
    setBouquetCompleted(false);
    const index = bouquetFlowers.length;
    const angles = [-26, 26, -14, 14, 0, -32, 32, -8, 8];
    const offsetsX = [-38, 38, -22, 22, 0, -44, 44, -12, 12];
    const offsetsY = [-6, -6, -20, -20, -28, 4, 4, -12, -12];

    setBouquetFlowers((prev) => [
      ...prev,
      {
        id: `bq-${Date.now()}-${Math.random()}`,
        variety,
        angle: angles[index % angles.length],
        offsetX: offsetsX[index % offsetsX.length],
        offsetY: offsetsY[index % offsetsY.length],
      },
    ]);
  };

  // Bunny feeding handler
  const handleFeedBunny = () => {
    setCarrotsFed((c) => c + 1);
    setBunnyHappy(true);
    const randomMsg = BUNNY_MESSAGES[Math.floor(Math.random() * BUNNY_MESSAGES.length)];
    setBunnyMessage(randomMsg);
    setTimeout(() => setBunnyHappy(false), 1400);
  };

  // Catch heart handler
  const handleCatchHeart = (heart: FallingHeart) => {
    setFallingHearts((prev) => prev.filter((h) => h.id !== heart.id));
    setCaughtCount((c) => c + 1);
    setLatestHeartMsg(heart.message);
  };

  // Photo upload handler for Polaroids
  const handleMemoryPhotoUpload = (id: number, file?: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      setMemories((prev) =>
        prev.map((m) => (m.id === id ? { ...m, customImage: result } : m))
      );
      showToast('memory photo tucked into your Polaroid! 📸♡');
    };
    reader.readAsDataURL(file);
  };

  // Couple photo upload for Final Surprise
  const handleCouplePhotoUpload = (file?: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      setCouplePhoto(result);
      try {
        localStorage.setItem('forever_garden_couple_photo_v1', result);
      } catch {
        // ignore quota
      }
      showToast('our special photo is ready for the starry surprise ✨');
    };
    reader.readAsDataURL(file);
  };

  const selectedMemory = memories.find((m) => m.id === selectedMemoryId) || null;

  // ============================================================================
  // RENDER
  // ============================================================================

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-[#FFFDF7] text-[#4A3B47] selection:bg-[#FBCFE8] selection:text-[#831843] relative">
      {/* Google Fonts & Custom Fairytale Keyframe Animations */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Caveat:wght@500;600;700&family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500&family=Playfair+Display:ital,wght@0,500;0,600;0,700;1,500&family=Quicksand:wght@400;500;600;700&display=swap');

        .font-handwritten {
          font-family: 'Caveat', cursive;
        }
        .font-serif-elegant {
          font-family: 'Playfair Display', 'Cormorant Garamond', serif;
        }
        .font-body {
          font-family: 'Quicksand', sans-serif;
        }

        @keyframes floatPetal {
          0% {
            transform: translateY(-10vh) translateX(0px) rotate(0deg);
            opacity: 0;
          }
          15% {
            opacity: 0.85;
          }
          85% {
            opacity: 0.85;
          }
          100% {
            transform: translateY(105vh) translateX(45px) rotate(360deg);
            opacity: 0;
          }
        }

        @keyframes driftCloud {
          0% {
            transform: translateX(-15vw);
          }
          100% {
            transform: translateX(110vw);
          }
        }

        @keyframes gentleSway {
          0%, 100% { transform: rotate(-4deg); }
          50% { transform: rotate(4deg); }
        }

        @keyframes twinkleStar {
          0%, 100% { opacity: 0.25; transform: scale(0.85); }
          50% { opacity: 1; transform: scale(1.2); }
        }

        .animate-petal {
          animation: floatPetal linear infinite;
        }
        .animate-cloud {
          animation: driftCloud linear infinite;
        }
        .animate-sway {
          animation: gentleSway 3.6s ease-in-out infinite;
        }
        .animate-twinkle {
          animation: twinkleStar 2.6s ease-in-out infinite;
        }

        /* Vintage paper subtle texture */
        .vintage-paper {
          background-color: #FCF6E8;
          background-image:
            radial-gradient(#E8D8B9 0.75px, transparent 0.75px),
            radial-gradient(#E8D8B9 0.75px, #FCF6E8 0.75px);
          background-size: 28px 28px;
          background-position: 0 0, 14px 14px;
        }
      `}</style>

      {/* ====================================================================
          1. OPENING ENVELOPE EXPERIENCE
         ==================================================================== */}
      <AnimatePresence>
        {!hasEnteredGarden && (
          <motion.div
            key="opening-screen"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.06, filter: 'blur(8px)' }}
            transition={{ duration: 1.1, ease: 'easeInOut' }}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center px-4 overflow-hidden"
            style={{
              background:
                'radial-gradient(circle at 20% 20%, #FFE4E9 0%, #EDE9FE 48%, #E0F2FE 100%)',
            }}
          >
            {/* Ambient floating petals on opening screen */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
              {Array.from({ length: 14 }).map((_, idx) => (
                <div
                  key={idx}
                  className="animate-petal absolute text-pink-300/80 select-none"
                  style={{
                    left: `${(idx * 7.3) % 100}%`,
                    animationDuration: `${9 + (idx % 6)}s`,
                    animationDelay: `${idx * 0.6}s`,
                    fontSize: `${14 + (idx % 10)}px`,
                  }}
                >
                  🌸
                </div>
              ))}
            </div>

            <motion.p
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="font-handwritten text-2xl sm:text-3xl text-[#9D4E73] mb-6 tracking-wide text-center"
            >
              our little forever garden ♡
            </motion.p>

            {/* Interactive Fairytale Envelope */}
            <div className="relative w-full max-w-sm sm:max-w-md flex flex-col items-center">
              <motion.div
                whileHover={!isEnvelopeOpen ? { scale: 1.02, rotate: -1 } : {}}
                className="relative w-full aspect-[16/11] bg-[#FFFDF7] rounded-2xl shadow-[0_20px_50px_rgba(219,39,119,0.16)] border-2 border-[#FBCFE8] flex items-center justify-center overflow-visible"
              >
                {/* Envelope Back Inner */}
                <div className="absolute inset-2 rounded-xl bg-[#FCE7F3]/60" />

                {/* Sliding Letter Card */}
                <motion.div
                  initial={{ y: 0, opacity: 0.95 }}
                  animate={
                    isEnvelopeOpen
                      ? { y: -105, scale: 1.03, opacity: 1 }
                      : { y: 4, scale: 0.96, opacity: 0.9 }
                  }
                  transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
                  className="relative z-20 w-[88%] bg-[#FFFDF7] border border-[#FBCFE8] rounded-xl p-5 sm:p-6 shadow-lg text-center"
                >
                  <Sparkles className="w-5 h-5 text-pink-400 mx-auto mb-2" />
                  <p className="font-serif-elegant italic text-lg sm:text-xl text-[#5B3758] leading-relaxed">
                    “someone made a little garden just for you...”
                  </p>
                  {isEnvelopeOpen && (
                    <motion.button
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.45 }}
                      onClick={() => setHasEnteredGarden(true)}
                      className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-[#F472B6] to-[#C084FC] text-white font-body font-semibold text-sm shadow-md hover:shadow-lg hover:scale-105 active:scale-95 transition-all cursor-pointer"
                    >
                      enter our garden ✨
                    </motion.button>
                  )}
                </motion.div>

                {/* Envelope Front Pocket Flaps */}
                <div
                  className="absolute inset-0 z-30 pointer-events-none rounded-2xl overflow-hidden"
                  style={{
                    background:
                      'linear-gradient(135deg, rgba(255,241,245,0.96) 0%, rgba(253,230,242,0.98) 100%)',
                    clipPath: 'polygon(0 0, 50% 54%, 100% 0, 100% 100%, 0 100%)',
                  }}
                />

                {/* Top Envelope Flap */}
                <motion.div
                  initial={{ rotateX: 0 }}
                  animate={{ rotateX: isEnvelopeOpen ? 180 : 0 }}
                  transition={{ duration: 0.75, ease: 'easeInOut' }}
                  style={{
                    transformOrigin: 'top center',
                    clipPath: 'polygon(0 0, 100% 0, 50% 58%)',
                  }}
                  className={`absolute inset-0 bg-gradient-to-b from-[#FBCFE8] to-[#F9A8D4] rounded-t-2xl pointer-events-none ${
                    isEnvelopeOpen ? 'z-10' : 'z-30'
                  }`}
                />

                {/* Wax Seal & Handwritten Label */}
                {!isEnvelopeOpen && (
                  <div className="relative z-40 flex flex-col items-center mt-10">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#F43F5E] to-[#BE185D] shadow-md flex items-center justify-center text-white border-2 border-[#FDA4AF] mb-2">
                      <Heart className="w-5 h-5 fill-current" />
                    </div>
                    <p className="font-handwritten text-2xl sm:text-3xl text-[#831843] drop-shadow-sm">
                      for my favorite person
                    </p>
                  </div>
                )}
              </motion.div>

              {/* Open Me Trigger Button */}
              {!isEnvelopeOpen && (
                <motion.button
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                  whileHover={{ scale: 1.06 }}
                  whileTap={{ scale: 0.94 }}
                  onClick={() => setIsEnvelopeOpen(true)}
                  className="mt-8 px-7 py-3.5 rounded-full bg-[#FFFDF7] border-2 border-[#F472B6] text-[#BE185D] font-body font-bold text-base shadow-[0_10px_25px_rgba(244,114,182,0.28)] hover:bg-[#FDF2F8] transition-colors cursor-pointer"
                >
                  open me ♡
                </motion.button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ====================================================================
          AMBIENT FAIRYTALE SKY & FLOATING PETALS (MAIN WORLD)
         ==================================================================== */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        {/* Soft pastel sky gradient */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, #E0F2FE 0%, #FCE7F3 38%, #FFFDF7 72%, #ECFDF5 100%)',
          }}
        />
        {/* Fluffy drifting clouds */}
        <div
          className="animate-cloud absolute top-10 left-0 text-white/80 text-6xl select-none"
          style={{ animationDuration: '52s' }}
        >
          ☁️
        </div>
        <div
          className="animate-cloud absolute top-28 left-0 text-white/70 text-5xl select-none"
          style={{ animationDuration: '68s', animationDelay: '-20s' }}
        >
          ☁️
        </div>
        {/* Falling flower petals */}
        {Array.from({ length: 12 }).map((_, i) => (
          <div
            key={i}
            className="animate-petal absolute select-none"
            style={{
              left: `${(i * 8.7) % 100}%`,
              animationDuration: `${11 + (i % 7)}s`,
              animationDelay: `${i * 0.9}s`,
              fontSize: `${13 + (i % 8)}px`,
            }}
          >
            {i % 2 === 0 ? '🌸' : '🌷'}
          </div>
        ))}
      </div>

      {/* Floating Toast Notification for Secret Notes & Garden Actions */}
      <AnimatePresence>
        {gardenToast && (
          <motion.div
            initial={{ opacity: 0, y: -24, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -16, scale: 0.95 }}
            className="fixed top-4 left-1/2 -translate-x-1/2 z-40 max-w-md w-[92%] bg-[#FFFDF7]/95 backdrop-blur-md border-2 border-[#F9A8D4] rounded-2xl px-4 py-3 shadow-xl text-center font-body text-sm sm:text-base text-[#6B214A] font-medium"
          >
            {gardenToast}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ====================================================================
          MAIN CONTENT FLOW
         ==================================================================== */}
      <main className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 pb-24">
        {/* Header / Title Banner */}
        <header className="pt-10 pb-6 text-center">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/75 border border-[#FBCFE8] text-xs sm:text-sm font-body font-semibold text-[#9D4E73] shadow-sm mb-3"
          >
            <Sparkles className="w-4 h-4 text-pink-400" />
            welcome to your secret fairytale sanctuary
          </motion.div>
          <h1 className="font-handwritten text-5xl sm:text-6xl md:text-7xl font-bold text-[#702953] tracking-tight drop-shadow-sm">
            our little forever garden ♡
          </h1>
          <p className="font-serif-elegant italic text-base sm:text-lg text-[#7E5A75] mt-2 max-w-xl mx-auto">
            plant seeds, water sleepy buds, catch falling hearts, and explore every corner made just for you.
          </p>
        </header>

        {/* ==================================================================
            2. INTERACTIVE FLOWER GARDEN (MAIN PLAYGROUND)
           ================================================================== */}
        <section id="flower-garden" className="mt-4">
          {/* Interactive Toolbar */}
          <div className="bg-white/85 backdrop-blur-md border-2 border-[#FBCFE8] rounded-3xl p-3 sm:p-4 shadow-lg mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              {(
                [
                  { id: 'interact', label: 'Bloom & Touch', icon: Sparkles },
                  { id: 'plant', label: 'Plant Seed', icon: Sprout },
                  { id: 'water', label: 'Watering Can', icon: Droplets },
                  { id: 'pick', label: 'Pick Flower', icon: Flower2 },
                  { id: 'move', label: 'Arrange', icon: Hand },
                ] as const
              ).map((tool) => {
                const Icon = tool.icon;
                const active = activeTool === tool.id;
                return (
                  <button
                    key={tool.id}
                    onClick={() => setActiveTool(tool.id)}
                    className={`flex items-center gap-1.5 px-3.5 py-2 rounded-2xl font-body text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                      active
                        ? 'bg-gradient-to-r from-[#F472B6] to-[#C084FC] text-white shadow-md scale-105'
                        : 'bg-[#FDF2F8] text-[#831843] hover:bg-[#FCE7F3]'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{tool.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Seed Selector (Visible when Plant tool is active) & Flower Basket Button */}
            <div className="flex items-center gap-2 ml-auto">
              {activeTool === 'plant' && (
                <div className="flex items-center gap-1 bg-[#ECFDF5] border border-[#A7F3D0] rounded-2xl px-2.5 py-1">
                  <span className="text-xs font-body font-semibold text-[#065F46] mr-1 hidden sm:inline">
                    Seed:
                  </span>
                  {(Object.keys(FLOWER_META) as FlowerVariety[])
                    .filter((k) => k in FLOWER_META && k !== ('sunflower' as FlowerVariety))
                    .map((v) => (
                      <button
                        key={v}
                        onClick={() => setSelectedSeedVariety(v)}
                        title={FLOWER_META[v].name}
                        className={`w-6 h-6 rounded-full border-2 transition-transform cursor-pointer ${
                          selectedSeedVariety === v
                            ? 'scale-125 border-[#059669] shadow-sm'
                            : 'border-white opacity-75 hover:opacity-100'
                        }`}
                        style={{ backgroundColor: FLOWER_META[v].color }}
                      />
                    ))}
                </div>
              )}

              <button
                onClick={() => setIsBasketOpen(true)}
                className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-[#FEF3C7] border border-[#FDE68A] text-[#92400E] font-body text-xs sm:text-sm font-bold shadow-sm hover:bg-[#FDE68A]/70 transition-all cursor-pointer"
              >
                <ShoppingBasket className="w-4 h-4" />
                <span>Basket ({basket.length})</span>
              </button>
            </div>
          </div>

          {/* Interactive Meadow Canvas */}
          <div
            ref={gardenRef}
            onPointerMove={handleGardenPointerMove}
            onPointerUp={() => setDraggingFlowerId(null)}
            onClick={handleGardenCanvasClick}
            className={`relative w-full h-[460px] sm:h-[540px] rounded-[2.25rem] border-4 border-white shadow-[0_20px_50px_rgba(167,243,208,0.45)] overflow-hidden select-none ${
              activeTool === 'plant'
                ? 'cursor-crosshair'
                : activeTool === 'move'
                ? 'cursor-grab'
                : 'cursor-pointer'
            }`}
            style={{
              background:
                'linear-gradient(180deg, #E0F2FE 0%, #FCE7F3 34%, #D1FAE5 35%, #A7F3D0 75%, #6EE7B7 100%)',
            }}
          >
            {/* Rolling pastel hills */}
            <svg
              viewBox="0 0 1200 320"
              preserveAspectRatio="none"
              className="absolute bottom-0 left-0 w-full h-[74%] pointer-events-none"
            >
              <path
                d="M0,70 Q300,10 620,65 T1200,50 L1200,320 L0,320 Z"
                fill="#BBF7D0"
                opacity="0.85"
              />
              <path
                d="M0,120 Q420,170 820,105 T1200,130 L1200,320 L0,320 Z"
                fill="#A7F3D0"
                opacity="0.9"
              />
              {/* Winding cream garden path */}
              <path
                d="M520,320 C500,240 650,210 590,140 C550,95 620,65 610,45"
                stroke="#FFFDF7"
                strokeWidth="44"
                strokeLinecap="round"
                fill="none"
                opacity="0.65"
              />
            </svg>

            {/* Warm Corner Sunbeam */}
            <div className="absolute -top-10 -left-10 w-44 h-44 rounded-full bg-[#FEF08A]/70 blur-2xl pointer-events-none" />

            {/* Cursor-Tracking Interactive Sunflower (top right meadow) */}
            <div
              className="absolute right-[8%] top-[24%] z-20 flex flex-col items-center pointer-events-none"
              title="This sunflower always follows you ☀️"
            >
              <div className="relative">
                <svg width="78" height="92" viewBox="0 0 78 92" className="overflow-visible">
                  <path
                    d="M39 90 Q37 64 39 40"
                    stroke="#16A34A"
                    strokeWidth="5"
                    strokeLinecap="round"
                    fill="none"
                  />
                  <path d="M39 68 C25 64, 21 54, 28 51 C33 49, 38 60, 39 68 Z" fill="#4ADE80" />
                  <path d="M39 62 C53 58, 57 48, 50 45 C45 43, 40 54, 39 62 Z" fill="#86EFAC" />
                  <g
                    transform={`translate(${39 + sunflowerAngle.x}, ${34 + sunflowerAngle.y})`}
                    style={{ transition: 'transform 0.12s ease-out' }}
                  >
                    {Array.from({ length: 12 }).map((_, idx) => (
                      <ellipse
                        key={idx}
                        cx="0"
                        cy="-18"
                        rx="5.5"
                        ry="11"
                        fill="#FACC15"
                        stroke="#EAB308"
                        strokeWidth="1"
                        transform={`rotate(${idx * 30})`}
                      />
                    ))}
                    <circle cx="0" cy="0" r="13" fill="#78350F" />
                    {/* Cute eyes that follow cursor */}
                    <circle
                      cx={-4 + sunflowerAngle.x * 0.35}
                      cy={-1 + sunflowerAngle.y * 0.35}
                      r="2"
                      fill="#FFFBEB"
                    />
                    <circle
                      cx={4 + sunflowerAngle.x * 0.35}
                      cy={-1 + sunflowerAngle.y * 0.35}
                      r="2"
                      fill="#FFFBEB"
                    />
                    <path
                      d="M-3 4 Q0 7 3 4"
                      stroke="#FDE047"
                      strokeWidth="1.6"
                      fill="none"
                      strokeLinecap="round"
                    />
                  </g>
                </svg>
              </div>
              <span className="text-[11px] font-body font-semibold text-[#78350F] bg-white/80 px-2 py-0.5 rounded-full shadow-xs">
                always looking at you ☀️
              </span>
            </div>

            {/* ==============================================================
                HIDDEN LOVE NOTE GARDEN OBJECTS (Mushroom, Stone, Tree, Glow Flower)
               ============================================================== */}
            {/* 1. Ancient Oak Tree (Top Left) */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveSecretKey('tree');
              }}
              className="absolute left-[4%] top-[14%] z-10 group cursor-pointer focus:outline-none"
              title="Tap the ancient tree"
            >
              <motion.div whileHover={{ scale: 1.06 }} whileTap={{ scale: 0.95 }}>
                <svg width="105" height="125" viewBox="0 0 105 125">
                  <rect x="43" y="68" width="18" height="48" rx="6" fill="#92400E" />
                  <circle cx="52" cy="48" r="34" fill="#34D399" />
                  <circle cx="32" cy="56" r="22" fill="#6EE7B7" />
                  <circle cx="72" cy="56" r="22" fill="#10B981" />
                  {/* Carved heart on trunk */}
                  <text x="46" y="94" fontSize="11">
                    ♡
                  </text>
                </svg>
                <span className="opacity-0 group-hover:opacity-100 transition-opacity absolute -bottom-1 left-1/2 -translate-x-1/2 whitespace-nowrap text-[11px] bg-white/90 text-[#065F46] px-2 py-0.5 rounded-full shadow">
                  secret tree 🌳
                </span>
              </motion.div>
            </button>

            {/* 2. Spotted Fairy Mushroom (Bottom Left) */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveSecretKey('mushroom');
              }}
              className="absolute left-[8%] bottom-[9%] z-20 group cursor-pointer focus:outline-none"
              title="Tap the spotted mushroom"
            >
              <motion.div whileHover={{ scale: 1.12, rotate: -4 }} whileTap={{ scale: 0.9 }}>
                <svg width="56" height="58" viewBox="0 0 56 58">
                  <rect x="21" y="30" width="14" height="22" rx="6" fill="#FFFDF7" />
                  <path d="M8 32 C8 12, 48 12, 48 32 Z" fill="#FB7185" />
                  <circle cx="20" cy="22" r="3.5" fill="#FFFDF7" />
                  <circle cx="34" cy="20" r="4" fill="#FFFDF7" />
                  <circle cx="27" cy="14" r="2.5" fill="#FFFDF7" />
                </svg>
              </motion.div>
            </button>

            {/* 3. Mossy Wishing Stone (Bottom Right) */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveSecretKey('stone');
              }}
              className="absolute right-[9%] bottom-[10%] z-20 group cursor-pointer focus:outline-none"
              title="Tap the mossy wishing stone"
            >
              <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.92 }}>
                <svg width="68" height="46" viewBox="0 0 68 46">
                  <ellipse cx="34" cy="30" rx="28" ry="14" fill="#9CA3AF" />
                  <path d="M12 26 Q34 14 54 25 Q36 22 12 26 Z" fill="#6EE7B7" />
                  <text x="28" y="34" fontSize="11" fill="#F3F4F6">
                    ♡
                  </text>
                </svg>
              </motion.div>
            </button>

            {/* 4. Moonbeam Glowing Fairy Blossom (Center Back) */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveSecretKey('glowingFlower');
              }}
              className="absolute left-[54%] top-[33%] z-10 cursor-pointer focus:outline-none"
              title="Tap the glowing blossom"
            >
              <motion.div
                animate={{ scale: [1, 1.12, 1], opacity: [0.85, 1, 0.85] }}
                transition={{ repeat: Infinity, duration: 2.5 }}
                className="relative flex items-center justify-center"
              >
                <div className="absolute w-12 h-12 rounded-full bg-[#FDE047]/60 blur-md" />
                <span className="relative text-2xl">🌼</span>
              </motion.div>
            </button>

            {/* ==============================================================
                INTERACTIVE FLOWERS IN THE MEADOW
               ============================================================== */}
            {flowers.map((flower) => {
              const animVariants = {
                spin: { rotate: [0, 360] },
                bounce: { y: [0, -14, 0], scale: [1, 1.18, 1] },
                sway: { rotate: [-14, 14, -10, 10, 0] },
                glow: { scale: [1, 1.24, 1], filter: ['brightness(1)', 'brightness(1.25)', 'brightness(1)'] },
              };

              return (
                <motion.div
                  key={flower.id}
                  style={{
                    left: `${flower.x}%`,
                    top: `${flower.y}%`,
                  }}
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{
                    scale: flower.scale,
                    opacity: 1,
                    ...(flower.bloomCount > 0 ? animVariants[flower.animType] : {}),
                  }}
                  transition={{ duration: 0.65, ease: 'easeOut' }}
                  onPointerDown={(e) => {
                    if (activeTool === 'move') {
                      e.stopPropagation();
                      setDraggingFlowerId(flower.id);
                    }
                  }}
                  onClick={(e) => handleFlowerClick(e, flower)}
                  className="absolute -translate-x-1/2 -translate-y-1/2 z-20 group"
                >
                  <div className="relative flex flex-col items-center">
                    <FlowerIllustration variety={flower.variety} stage={flower.stage} size={58} />
                    {flower.secretNote && flower.stage === 2 && (
                      <span className="absolute -top-2 -right-1 text-xs animate-bounce">💌</span>
                    )}
                    {flower.stage < 2 && (
                      <span className="text-[10px] font-body font-bold bg-white/85 text-[#047857] px-1.5 py-0.2 rounded-full shadow-xs">
                        {flower.stage === 0 ? 'sprout' : 'bud'}
                      </span>
                    )}
                  </div>
                </motion.div>
              );
            })}

            {/* Autonomous Fluttering Butterflies */}
            {butterflies.map((bf) => (
              <motion.button
                key={bf.id}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  triggerSparkles(bf.x, bf.y);
                  showToast('🦋 a little butterfly landed near you and whispered "i love you"!');
                }}
                animate={{
                  left: `${bf.x}%`,
                  top: `${bf.y}%`,
                  y: [0, -8, 0],
                }}
                transition={{
                  left: { duration: 3.1, ease: 'easeInOut' },
                  top: { duration: 3.1, ease: 'easeInOut' },
                  y: { repeat: Infinity, duration: 1.4, ease: 'easeInOut' },
                }}
                className="absolute z-30 -translate-x-1/2 -translate-y-1/2 cursor-pointer p-1"
              >
                <svg
                  width="32"
                  height="26"
                  viewBox="0 0 32 26"
                  style={{ transform: bf.flip ? 'scaleX(-1)' : 'none' }}
                >
                  <ellipse cx="11" cy="9" rx="8" ry="6" fill={bf.color} opacity="0.9" />
                  <ellipse cx="21" cy="9" rx="8" ry="6" fill={bf.color} opacity="0.9" />
                  <ellipse cx="12" cy="17" rx="6" ry="5" fill={bf.color} opacity="0.75" />
                  <ellipse cx="20" cy="17" rx="6" ry="5" fill={bf.color} opacity="0.75" />
                  <rect x="15" y="6" width="2" height="14" rx="1" fill="#6B214A" />
                </svg>
              </motion.button>
            ))}

            {/* Sparkle Particle Bursts */}
            {sparkles.map((sp) => (
              <motion.div
                key={sp.id}
                initial={{ opacity: 1, scale: 0.4, y: 0 }}
                animate={{ opacity: 0, scale: 1.4, y: -24 }}
                transition={{ duration: 0.85 }}
                style={{ left: `${sp.x}%`, top: `${sp.y}%`, color: sp.color, fontSize: sp.size }}
                className="pointer-events-none absolute z-40 -translate-x-1/2 -translate-y-1/2"
              >
                ✨
              </motion.div>
            ))}

            {/* Water Drop Particles */}
            {waterDrops.map((wd) => (
              <motion.div
                key={wd.id}
                initial={{ opacity: 0.95, y: -12 }}
                animate={{ opacity: 0, y: 16 }}
                transition={{ duration: 0.7 }}
                style={{ left: `${wd.x}%`, top: `${wd.y}%` }}
                className="pointer-events-none absolute z-40 text-sky-500 text-sm"
              >
                💧
              </motion.div>
            ))}

            {/* Helpful Hint Pill at bottom of meadow */}
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 bg-white/85 backdrop-blur-sm px-3.5 py-1 rounded-full text-[11px] sm:text-xs font-body font-medium text-[#5B3758] shadow-sm whitespace-nowrap">
              {activeTool === 'interact' && 'tap flowers, butterflies, or hidden forest objects ✨'}
              {activeTool === 'plant' && 'tap anywhere on the grass to plant a new seed 🌱'}
              {activeTool === 'water' && 'tap sprouts or buds to water them until they bloom 💧'}
              {activeTool === 'pick' && 'tap full-bloom flowers to gather them in your basket 🧺'}
              {activeTool === 'move' && 'drag any flower to rearrange your garden layout 🌷'}
            </div>
          </div>
        </section>

        {/* ==================================================================
            3. LITTLE ACTIVITIES PAVILION (A. Catch Hearts, B. Bouquet, C. Bunny)
           ================================================================== */}
        <section id="little-activities" className="mt-16">
          <div className="text-center mb-8">
            <span className="text-xs font-body font-bold uppercase tracking-widest text-[#9D4E73] bg-[#FCE7F3] px-3.5 py-1 rounded-full">
              sweet little pastimes
            </span>
            <h2 className="font-handwritten text-4xl sm:text-5xl font-bold text-[#702953] mt-2">
              playful corners of our garden
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* A. CATCH THE HEARTS MINI-GAME */}
            <div className="bg-white/90 backdrop-blur-md rounded-3xl border-2 border-[#FBCFE8] p-5 shadow-lg flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-serif-elegant font-bold text-xl text-[#831843]">
                    Catch the Hearts ♡
                  </h3>
                  <span className="px-3 py-1 rounded-full bg-[#FCE7F3] text-[#BE185D] font-body text-xs font-bold">
                    Caught: {caughtCount}
                  </span>
                </div>
                <p className="font-body text-xs text-[#7E5A75] mb-3">
                  tap the falling pastel hearts before they float away!
                </p>

                {/* Playable Sky Box */}
                <div className="relative w-full h-60 rounded-2xl bg-gradient-to-b from-[#E0F2FE] via-[#FCE7F3] to-[#FFFDF7] border border-[#FBCFE8] overflow-hidden">
                  {fallingHearts.map((heart) => (
                    <motion.button
                      key={heart.id}
                      type="button"
                      initial={{ y: -36, opacity: 0.95 }}
                      animate={{ y: 265 }}
                      transition={{ duration: heart.speed, ease: 'linear' }}
                      onAnimationComplete={() =>
                        setFallingHearts((prev) => prev.filter((h) => h.id !== heart.id))
                      }
                      onClick={() => handleCatchHeart(heart)}
                      style={{ left: `${heart.x}%`, color: heart.color }}
                      className="absolute -translate-x-1/2 p-2 cursor-pointer hover:scale-125 active:scale-90 transition-transform"
                    >
                      <Heart
                        style={{ width: heart.size, height: heart.size }}
                        className="fill-current drop-shadow-sm"
                      />
                    </motion.button>
                  ))}

                  {!isCatchGameActive && (
                    <div className="absolute inset-0 flex items-center justify-center bg-white/40 backdrop-blur-[1px]">
                      <button
                        onClick={() => setIsCatchGameActive(true)}
                        className="px-5 py-2.5 rounded-full bg-gradient-to-r from-[#F472B6] to-[#FB7185] text-white font-body text-sm font-bold shadow-md hover:scale-105 transition-transform cursor-pointer"
                      >
                        start catching ♡
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-3 bg-[#FFF5F7] border border-[#FBCFE8] rounded-2xl p-3 text-center">
                <p className="font-handwritten text-xl text-[#9D174D] leading-snug">
                  “{latestHeartMsg}”
                </p>
                {isCatchGameActive && (
                  <button
                    onClick={() => setIsCatchGameActive(false)}
                    className="mt-1.5 text-[11px] font-body text-[#9D4E73] underline cursor-pointer"
                  >
                    pause hearts
                  </button>
                )}
              </div>
            </div>

            {/* B. MAKE A BOUQUET */}
            <div className="bg-white/90 backdrop-blur-md rounded-3xl border-2 border-[#DDD6FE] p-5 shadow-lg flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-serif-elegant font-bold text-xl text-[#5B21B6]">
                    Make a Bouquet 💐
                  </h3>
                  <button
                    onClick={() => {
                      setBouquetFlowers([]);
                      setBouquetCompleted(false);
                    }}
                    className="text-xs font-body text-[#7C3AED] hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> clear
                  </button>
                </div>
                <p className="font-body text-xs text-[#6B5B7B] mb-3">
                  pick blooms to arrange your own custom bouquet:
                </p>

                {/* Flower Picker Chips */}
                <div className="flex flex-wrap gap-1.5 mb-3">
                  {(Object.keys(FLOWER_META) as (FlowerVariety | 'sunflower')[]).map((v) => (
                    <button
                      key={v}
                      onClick={() => handleAddBouquetFlower(v)}
                      className="px-2.5 py-1 rounded-full bg-[#F5F3FF] hover:bg-[#EDE9FE] border border-[#DDD6FE] text-[11px] font-body font-semibold text-[#5B21B6] transition-transform active:scale-95 cursor-pointer"
                    >
                      + {FLOWER_META[v].name.split(' ')[1]}
                    </button>
                  ))}
                </div>

                {/* Bouquet Visual Stage */}
                <div className="relative h-48 rounded-2xl bg-gradient-to-b from-[#F5F3FF] to-[#FFFDF7] border border-[#EDE9FE] flex items-center justify-center overflow-hidden">
                  {bouquetFlowers.length === 0 ? (
                    <p className="font-body text-xs text-[#8B5CF6]/70">
                      tap any flower above to start arranging ✨
                    </p>
                  ) : (
                    <div className="relative w-44 h-44 flex items-center justify-center">
                      {bouquetFlowers.map((bf, idx) => (
                        <motion.div
                          key={bf.id}
                          initial={{ scale: 0, y: 20 }}
                          animate={{
                            scale: 1,
                            x: bf.offsetX,
                            y: bf.offsetY,
                            rotate: bf.angle,
                          }}
                          style={{ zIndex: idx + 1 }}
                          className="absolute"
                        >
                          <FlowerIllustration variety={bf.variety} stage={2} size={56} />
                        </motion.div>
                      ))}
                      {/* Pastel Wrapping Cone */}
                      <svg
                        width="110"
                        height="85"
                        viewBox="0 0 110 85"
                        className="absolute bottom-0 z-20 pointer-events-none"
                      >
                        <polygon
                          points="18,12 92,12 55,82"
                          fill="#FBCFE8"
                          stroke="#F472B6"
                          strokeWidth="2"
                        />
                        <path
                          d="M36 42 Q55 52 74 42"
                          stroke="#FFFDF7"
                          strokeWidth="4"
                          fill="none"
                          strokeLinecap="round"
                        />
                        <circle cx="55" cy="46" r="5" fill="#F43F5E" />
                      </svg>
                    </div>
                  )}

                  {/* Celebratory Finish Message */}
                  <AnimatePresence>
                    {bouquetCompleted && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 z-30 bg-[#FFFDF7]/95 backdrop-blur-sm p-4 flex flex-col items-center justify-center text-center"
                      >
                        <Sparkles className="w-6 h-6 text-pink-500 mb-1" />
                        <p className="font-handwritten text-2xl text-[#831843] leading-tight">
                          “you made this bouquet, but you're still my favorite flower”
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              <button
                onClick={() => {
                  if (bouquetFlowers.length === 0) {
                    showToast('add at least one flower first 🌸');
                    return;
                  }
                  setBouquetCompleted(true);
                }}
                className="mt-3 w-full py-2.5 rounded-2xl bg-gradient-to-r from-[#A78BFA] to-[#F472B6] text-white font-body text-sm font-bold shadow-md hover:opacity-95 transition-opacity cursor-pointer"
              >
                tie ribbon & finish bouquet 🎀
              </button>
            </div>

            {/* C. FEED THE LITTLE BUNNY */}
            <div className="bg-white/90 backdrop-blur-md rounded-3xl border-2 border-[#A7F3D0] p-5 shadow-lg flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-serif-elegant font-bold text-xl text-[#065F46]">
                    Feed Mochi the Bunny 🐰
                  </h3>
                  <span className="px-3 py-1 rounded-full bg-[#D1FAE5] text-[#047857] font-body text-xs font-bold">
                    Carrots: {carrotsFed}
                  </span>
                </div>
                <p className="font-body text-xs text-[#4B6B5D] mb-2">
                  give mochi a crunchy carrot to make him hop!
                </p>

                {/* Bunny Patch */}
                <div className="relative h-52 rounded-2xl bg-gradient-to-b from-[#ECFDF5] to-[#D1FAE5] border border-[#A7F3D0] flex flex-col items-center justify-center overflow-hidden">
                  <motion.div
                    animate={
                      bunnyHappy
                        ? { y: [0, -24, 0, -14, 0], scale: [1, 1.06, 1] }
                        : { y: [0, -3, 0] }
                    }
                    transition={
                      bunnyHappy
                        ? { duration: 0.85, ease: 'easeOut' }
                        : { repeat: Infinity, duration: 2.6, ease: 'easeInOut' }
                    }
                  >
                    <CuteBunnySVG isHappy={bunnyHappy} />
                  </motion.div>

                  {bunnyHappy && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: -25 }}
                      className="absolute top-6 right-10 text-xl pointer-events-none"
                    >
                      💕✨
                    </motion.div>
                  )}
                </div>
              </div>

              <div className="mt-3 space-y-2.5">
                <div className="bg-[#ECFDF5] border border-[#A7F3D0] rounded-2xl p-2.5 text-center">
                  <p className="font-handwritten text-xl text-[#065F46] leading-snug">
                    “{bunnyMessage}”
                  </p>
                </div>
                <button
                  onClick={handleFeedBunny}
                  className="w-full py-2.5 rounded-2xl bg-gradient-to-r from-[#FB923C] to-[#F472B6] text-white font-body text-sm font-bold shadow-md hover:scale-[1.02] active:scale-95 transition-transform cursor-pointer"
                >
                  feed crunchy carrot 🥕
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* ==================================================================
            4. OUR MEMORIES (DIGITAL SCRAPBOOK WITH 10 POLAROID CARDS)
           ================================================================== */}
        <section id="our-memories" className="mt-20">
          <div className="text-center mb-10">
            <span className="text-xs font-body font-bold uppercase tracking-widest text-[#7E22CE] bg-[#F3E8FF] px-3.5 py-1 rounded-full">
              scrapbook of us
            </span>
            <h2 className="font-handwritten text-5xl sm:text-6xl font-bold text-[#702953] mt-2">
              our favorite little memories 📸
            </h2>
            <p className="font-body text-xs sm:text-sm text-[#7E5A75] mt-2 max-w-lg mx-auto">
              click any Polaroid to view it up close, edit its sweet note, or upload your own couple photos directly from your device!
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6 sm:gap-7">
            {memories.map((mem) => (
              <motion.div
                key={mem.id}
                whileHover={{ scale: 1.04, rotate: 0, zIndex: 20 }}
                style={{ rotate: `${mem.rotation}deg` }}
                onClick={() => setSelectedMemoryId(mem.id)}
                className="relative bg-[#FFFDF7] p-3 pb-5 rounded-md shadow-[0_12px_30px_rgba(112,41,83,0.12)] border border-[#F3E8FF] cursor-pointer transition-shadow hover:shadow-xl flex flex-col justify-between"
              >
                {/* Cute Washi Tape Strip */}
                <div
                  style={{ backgroundColor: mem.tapeColor }}
                  className="w-16 h-4 opacity-85 mx-auto -mt-5 mb-2 rounded-xs shadow-2xs transform -rotate-2"
                />

                {/* Photo Frame (Preserves original aspect ratio when uploaded, never cropped harshly) */}
                <div className="relative w-full aspect-[4/3] bg-[#FDF2F8] rounded-xs overflow-hidden flex items-center justify-center border border-[#FCE7F3]">
                  {mem.customImage ? (
                    <img
                      src={mem.customImage}
                      alt={mem.title}
                      className="w-full h-full object-contain bg-[#FFF8FA]"
                    />
                  ) : (
                    <MemorySceneArtwork sceneType={mem.sceneType} />
                  )}

                  {/* Quick Upload Icon Badge */}
                  <label
                    onClick={(e) => e.stopPropagation()}
                    title="Upload your photo"
                    className="absolute bottom-2 right-2 p-1.5 rounded-full bg-white/90 text-[#9D4E73] shadow-sm hover:bg-pink-50 cursor-pointer"
                  >
                    <Camera className="w-3.5 h-3.5" />
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleMemoryPhotoUpload(mem.id, e.target.files?.[0])}
                    />
                  </label>
                </div>

                {/* Handwritten Caption */}
                <div className="mt-3 text-center px-1">
                  <span className="text-[10px] font-body uppercase tracking-wider text-[#B87D9B] font-bold">
                    {mem.date}
                  </span>
                  <h4 className="font-serif-elegant font-bold text-sm text-[#5B3758]">
                    {mem.title}
                  </h4>
                  <p className="font-handwritten text-lg text-[#7E5A75] leading-tight mt-1">
                    {mem.caption}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* ==================================================================
            5. VINTAGE LOVE LETTER
           ================================================================== */}
        <section id="love-letter" className="mt-20 max-w-3xl mx-auto">
          <div className="relative vintage-paper rounded-[2rem] border-2 border-[#E6D5B8] p-7 sm:p-12 shadow-[0_20px_50px_rgba(146,64,14,0.1)]">
            {/* Pressed Flower Corner Decorations */}
            <div className="absolute top-4 left-5 text-2xl opacity-75 select-none pointer-events-none">
              🌿🌸
            </div>
            <div className="absolute bottom-4 right-5 text-2xl opacity-75 select-none pointer-events-none">
              🌷✨
            </div>

            <div className="flex items-center justify-between border-b border-[#E6D5B8] pb-4 mb-6">
              <div>
                <span className="text-xs font-body uppercase tracking-widest text-[#9A7B56] font-bold">
                  written from the heart
                </span>
                <h2 className="font-serif-elegant text-2xl sm:text-3xl font-bold text-[#5C4033]">
                  A Little Letter For You
                </h2>
              </div>

              <button
                onClick={() => setIsEditingLetter((prev) => !prev)}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#FFFDF7] border border-[#D6C2A3] text-xs font-body font-semibold text-[#6F4E37] hover:bg-[#FAF0DC] transition-colors cursor-pointer"
              >
                {isEditingLetter ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" /> Save Letter
                  </>
                ) : (
                  <>
                    <Edit3 className="w-3.5 h-3.5" /> Personalize ✎
                  </>
                )}
              </button>
            </div>

            {isEditingLetter ? (
              <textarea
                value={letterText}
                onChange={(e) => setLetterText(e.target.value)}
                rows={7}
                className="w-full rounded-2xl bg-[#FFFDF7]/90 border border-[#D6C2A3] p-4 font-serif-elegant text-lg text-[#4A3525] leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#F472B6]"
                placeholder="Write your personal anniversary letter here..."
              />
            ) : (
              <div className="space-y-4">
                {letterText.split('\n').map((para, idx) =>
                  para.trim() ? (
                    <p
                      key={idx}
                      className="font-serif-elegant italic text-lg sm:text-xl text-[#4A3525] leading-relaxed"
                    >
                      {para}
                    </p>
                  ) : (
                    <div key={idx} className="h-2" />
                  )
                )}
              </div>
            )}

            <div className="mt-8 flex items-center justify-between">
              <p className="font-handwritten text-2xl sm:text-3xl text-[#8C4A6B]">
                forever & always yours ♡
              </p>
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#E11D48] to-[#9F1239] text-white flex items-center justify-center shadow-md border-2 border-[#FDA4AF]">
                <Heart className="w-5 h-5 fill-current" />
              </div>
            </div>
          </div>
        </section>

        {/* ==================================================================
            6. ANNIVERSARY COUNTER
           ================================================================== */}
        <section id="anniversary-counter" className="mt-20 max-w-4xl mx-auto text-center">
          <div className="bg-white/85 backdrop-blur-md rounded-[2.25rem] border-2 border-[#BAE6FD] p-7 sm:p-10 shadow-lg relative">
            <button
              onClick={() => setIsDateModalOpen(true)}
              className="absolute top-4 right-4 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#E0F2FE] hover:bg-[#BAE6FD] text-[#0369A1] font-body text-xs font-semibold transition-colors cursor-pointer"
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Set Our Date</span>
            </button>

            <span className="text-xs font-body font-bold uppercase tracking-widest text-[#0284C7] bg-[#E0F2FE] px-3.5 py-1 rounded-full">
              counting every heartbeat
            </span>
            <h2 className="font-handwritten text-4xl sm:text-5xl font-bold text-[#702953] mt-3">
              time we’ve bloomed together
            </h2>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-5 mt-7 max-w-2xl mx-auto">
              {[
                { label: 'Days', value: timeElapsed.days, bg: 'bg-[#FCE7F3] text-[#9D174D]' },
                { label: 'Hours', value: timeElapsed.hours, bg: 'bg-[#EDE9FE] text-[#5B21B6]' },
                { label: 'Minutes', value: timeElapsed.minutes, bg: 'bg-[#E0F2FE] text-[#0369A1]' },
                { label: 'Seconds', value: timeElapsed.seconds, bg: 'bg-[#D1FAE5] text-[#065F46]' },
              ].map((unit) => (
                <div
                  key={unit.label}
                  className={`${unit.bg} rounded-3xl p-4 sm:p-5 shadow-xs border border-white`}
                >
                  <div className="font-serif-elegant text-3xl sm:text-4xl font-bold tabular-nums">
                    {String(unit.value).padStart(2, '0')}
                  </div>
                  <div className="font-body text-xs font-bold uppercase tracking-wider mt-1 opacity-80">
                    {unit.label}
                  </div>
                </div>
              ))}
            </div>

            <p className="font-serif-elegant italic text-lg sm:text-xl text-[#6B4C65] mt-7">
              “every second with you is another little reason to be grateful.”
            </p>
          </div>
        </section>

        {/* ==================================================================
            7. FINAL SURPRISE GATE ("one last thing...")
           ================================================================== */}
        <section id="final-surprise-gate" className="mt-20 text-center">
          <div className="max-w-md mx-auto flex flex-col items-center">
            <div className="w-1 h-10 bg-gradient-to-b from-transparent to-[#F9A8D4] mb-2" />
            <motion.button
              whileHover={{ scale: 1.04, y: -3 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => setIsStarryNightOpen(true)}
              className="group relative w-full bg-gradient-to-b from-[#FFFDF7] to-[#FCE7F3] border-4 border-[#F9A8D4] rounded-t-full pt-10 pb-8 px-6 shadow-[0_20px_50px_rgba(244,114,182,0.25)] cursor-pointer overflow-hidden"
            >
              {/* Floral archway vines */}
              <div className="flex justify-center gap-2 text-2xl mb-2">
                <span>🌸</span>
                <span>🌿</span>
                <span>✨</span>
                <span>🌿</span>
                <span>🌸</span>
              </div>
              <p className="font-handwritten text-4xl sm:text-5xl font-bold text-[#831843]">
                one last thing...
              </p>
              <p className="font-body text-xs sm:text-sm text-[#9D4E73] mt-2">
                tap to open the secret midnight garden gate ✨
              </p>
              <div className="mt-4 inline-flex items-center gap-2 px-5 py-2 rounded-full bg-[#831843] text-white font-body text-xs font-bold shadow group-hover:bg-[#9D174D] transition-colors">
                <Moon className="w-3.5 h-3.5" /> step inside
              </div>
            </motion.button>
          </div>
        </section>
      </main>

      {/* ====================================================================
          MODAL: FLOWER BASKET DRAWER
         ==================================================================== */}
      <AnimatePresence>
        {isBasketOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsBasketOpen(false)}
            className="fixed inset-0 z-50 bg-black/30 backdrop-blur-xs flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-[#FFFDF7] border-2 border-[#FDE68A] rounded-3xl max-w-md w-full p-6 shadow-2xl"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-handwritten text-3xl font-bold text-[#92400E]">
                  Your Flower Basket 🧺
                </h3>
                <button
                  onClick={() => setIsBasketOpen(false)}
                  className="p-1.5 rounded-full hover:bg-amber-100 text-[#92400E] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {basket.length === 0 ? (
                <p className="font-body text-sm text-[#78350F] py-6 text-center">
                  your basket is empty! select the “Pick Flower” tool in the garden to gather blooms.
                </p>
              ) : (
                <>
                  <div className="grid grid-cols-4 gap-3 max-h-60 overflow-y-auto p-2 bg-[#FEF3C7]/40 rounded-2xl">
                    {basket.map((v, i) => (
                      <div
                        key={i}
                        className="flex flex-col items-center bg-white rounded-xl p-2 shadow-2xs"
                      >
                        <FlowerIllustration variety={v} stage={2} size={42} />
                        <span className="text-[10px] font-body font-semibold text-[#78350F] mt-1">
                          {FLOWER_META[v].name.split(' ')[1]}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 flex items-center justify-between gap-2">
                    <button
                      onClick={() => setBasket([])}
                      className="px-3.5 py-2 rounded-xl text-xs font-body font-semibold text-[#B45309] hover:bg-amber-100 flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> empty
                    </button>
                    <button
                      onClick={() => {
                        basket.forEach((v) => handleAddBouquetFlower(v));
                        setIsBasketOpen(false);
                        showToast('moved your picked blooms into the bouquet maker! 💐');
                      }}
                      className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#F472B6] to-[#A78BFA] text-white text-xs font-body font-bold shadow cursor-pointer"
                    >
                      turn into bouquet 💐
                    </button>
                  </div>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ====================================================================
          MODAL: HIDDEN GARDEN SECRET NOTE
         ==================================================================== */}
      <AnimatePresence>
        {activeSecretKey && HIDDEN_GARDEN_SECRETS[activeSecretKey] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveSecretKey(null)}
            className="fixed inset-0 z-50 bg-black/30 backdrop-blur-xs flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.85, y: 16 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.85, y: 16 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-[#FFFDF7] border-2 border-[#F9A8D4] rounded-3xl max-w-sm w-full p-6 text-center shadow-2xl"
            >
              <div className="text-4xl mb-2">{HIDDEN_GARDEN_SECRETS[activeSecretKey].emoji}</div>
              <h3 className="font-serif-elegant font-bold text-xl text-[#831843]">
                {HIDDEN_GARDEN_SECRETS[activeSecretKey].title}
              </h3>
              <p className="font-handwritten text-2xl text-[#5B3758] mt-3 leading-snug">
                “{HIDDEN_GARDEN_SECRETS[activeSecretKey].message}”
              </p>
              <button
                onClick={() => setActiveSecretKey(null)}
                className="mt-5 px-6 py-2 rounded-full bg-[#FCE7F3] text-[#9D174D] font-body text-xs font-bold hover:bg-[#FBCFE8] cursor-pointer"
              >
                keep close to heart ♡
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ====================================================================
          MODAL: POLAROID LIGHTBOX & PHOTO/CAPTION EDITOR
         ==================================================================== */}
      <AnimatePresence>
        {selectedMemory && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => {
              setSelectedMemoryId(null);
              setEditingCaptionId(null);
            }}
            className="fixed inset-0 z-50 bg-[#2E1025]/55 backdrop-blur-sm flex items-center justify-center p-4"
          >
            {/* Floating celebration hearts */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
              {Array.from({ length: 10 }).map((_, i) => (
                <motion.div
                  key={i}
                  initial={{ y: '100vh', opacity: 0.9 }}
                  animate={{ y: '-10vh', opacity: 0 }}
                  transition={{ duration: 4 + (i % 3), repeat: Infinity, delay: i * 0.4 }}
                  style={{ left: `${10 + i * 9}%` }}
                  className="absolute text-pink-300 text-xl"
                >
                  ♡
                </motion.div>
              ))}
            </div>

            <motion.div
              initial={{ scale: 0.88, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.88, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="relative bg-[#FFFDF7] p-4 sm:p-6 rounded-2xl max-w-lg w-full shadow-2xl border-2 border-[#FBCFE8]"
            >
              <button
                onClick={() => {
                  setSelectedMemoryId(null);
                  setEditingCaptionId(null);
                }}
                className="absolute top-3 right-3 p-2 rounded-full bg-pink-50 text-[#9D174D] hover:bg-pink-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="w-full max-h-[55vh] rounded-xl overflow-hidden bg-[#FDF2F8] border border-[#FCE7F3] flex items-center justify-center">
                {selectedMemory.customImage ? (
                  <img
                    src={selectedMemory.customImage}
                    alt={selectedMemory.title}
                    className="max-h-[55vh] w-auto object-contain"
                  />
                ) : (
                  <div className="w-full aspect-[4/3]">
                    <MemorySceneArtwork sceneType={selectedMemory.sceneType} />
                  </div>
                )}
              </div>

              <div className="mt-4 text-center">
                <span className="text-xs font-body font-bold uppercase tracking-widest text-[#B87D9B]">
                  {selectedMemory.date} • {selectedMemory.title}
                </span>

                {editingCaptionId === selectedMemory.id ? (
                  <div className="mt-2 flex flex-col gap-2">
                    <input
                      type="text"
                      value={selectedMemory.caption}
                      onChange={(e) =>
                        setMemories((prev) =>
                          prev.map((m) =>
                            m.id === selectedMemory.id ? { ...m, caption: e.target.value } : m
                          )
                        )
                      }
                      className="w-full px-3 py-2 rounded-xl border border-[#F9A8D4] font-handwritten text-2xl text-center text-[#5B3758] focus:outline-none"
                    />
                    <button
                      onClick={() => setEditingCaptionId(null)}
                      className="self-center px-4 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-body font-bold cursor-pointer"
                    >
                      done ✓
                    </button>
                  </div>
                ) : (
                  <p className="font-handwritten text-2xl sm:text-3xl text-[#5B3758] mt-1">
                    “{selectedMemory.caption}”
                  </p>
                )}

                <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                  <label className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-to-r from-[#F472B6] to-[#C084FC] text-white font-body text-xs font-bold shadow cursor-pointer hover:opacity-95">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload Our Photo</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) =>
                        handleMemoryPhotoUpload(selectedMemory.id, e.target.files?.[0])
                      }
                    />
                  </label>

                  <button
                    onClick={() => setEditingCaptionId(selectedMemory.id)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#FCE7F3] text-[#9D174D] font-body text-xs font-bold hover:bg-[#FBCFE8] cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit Caption</span>
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ====================================================================
          MODAL: ANNIVERSARY DATE SETTINGS
         ==================================================================== */}
      <AnimatePresence>
        {isDateModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsDateModalOpen(false)}
            className="fixed inset-0 z-50 bg-black/30 backdrop-blur-xs flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.92 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.92 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-[#FFFDF7] border-2 border-[#BAE6FD] rounded-3xl max-w-sm w-full p-6 shadow-2xl"
            >
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-serif-elegant font-bold text-xl text-[#0369A1]">
                  Our Special Date 📅
                </h3>
                <button
                  onClick={() => setIsDateModalOpen(false)}
                  className="p-1 rounded-full hover:bg-sky-100 text-[#0369A1] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <p className="font-body text-xs text-[#475569] mb-4">
                choose the date & time your story began:
              </p>
              <input
                type="datetime-local"
                value={anniversaryDateStr}
                onChange={(e) => setAnniversaryDateStr(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#7DD3FC] font-body text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#38BDF8]"
              />
              <button
                onClick={() => setIsDateModalOpen(false)}
                className="mt-4 w-full py-2.5 rounded-xl bg-gradient-to-r from-[#38BDF8] to-[#818CF8] text-white font-body text-sm font-bold shadow cursor-pointer"
              >
                save anniversary date ♡
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ====================================================================
          7. FINAL SURPRISE: CINEMATIC STARRY NIGHT OVERLAY
         ==================================================================== */}
      <AnimatePresence>
        {isStarryNightOpen && (
          <motion.div
            key="starry-night-surprise"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.1 }}
            className="fixed inset-0 z-50 overflow-y-auto flex flex-col items-center justify-center px-4 py-10 text-white"
            style={{
              background:
                'radial-gradient(circle at 50% 25%, #312E81 0%, #1E1B4B 52%, #0F172A 100%)',
            }}
          >
            {/* Twinkling Stars & Floating Hearts in Night Sky */}
            <div className="pointer-events-none fixed inset-0 overflow-hidden">
              {Array.from({ length: 36 }).map((_, i) => (
                <div
                  key={i}
                  className="animate-twinkle absolute rounded-full bg-[#FEF9C3]"
                  style={{
                    left: `${(i * 17.3) % 100}%`,
                    top: `${(i * 23.7) % 100}%`,
                    width: `${2 + (i % 3)}px`,
                    height: `${2 + (i % 3)}px`,
                    animationDelay: `${(i % 5) * 0.5}s`,
                  }}
                />
              ))}
              {Array.from({ length: 12 }).map((_, i) => (
                <motion.div
                  key={`nh-${i}`}
                  initial={{ y: '105vh', opacity: 0.85 }}
                  animate={{ y: '-10vh', opacity: 0 }}
                  transition={{
                    duration: 7 + (i % 4),
                    repeat: Infinity,
                    delay: i * 0.65,
                    ease: 'linear',
                  }}
                  style={{ left: `${6 + i * 8}%` }}
                  className="absolute text-pink-300/80 text-lg"
                >
                  ♡
                </motion.div>
              ))}
            </div>

            <motion.div
              initial={{ scale: 0.9, y: 24, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              transition={{ delay: 0.35, duration: 0.9 }}
              className="relative z-10 max-w-xl w-full bg-white/10 backdrop-blur-md border border-white/25 rounded-[2.5rem] p-6 sm:p-10 text-center shadow-[0_25px_70px_rgba(0,0,0,0.5)]"
            >
              {/* Blooming Corner Flowers around the Couple Keepsake */}
              <div className="relative mx-auto w-56 sm:w-64 mb-6">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.7, type: 'spring' }}
                  className="absolute -top-5 -left-5 z-20"
                >
                  <FlowerIllustration variety="rose" stage={2} size={52} />
                </motion.div>
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.85, type: 'spring' }}
                  className="absolute -top-5 -right-5 z-20"
                >
                  <FlowerIllustration variety="sakura" stage={2} size={52} />
                </motion.div>
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 1.0, type: 'spring' }}
                  className="absolute -bottom-4 -left-4 z-20"
                >
                  <FlowerIllustration variety="lavender" stage={2} size={48} />
                </motion.div>
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 1.15, type: 'spring' }}
                  className="absolute -bottom-4 -right-4 z-20"
                >
                  <FlowerIllustration variety="tulip" stage={2} size={48} />
                </motion.div>

                {/* Central Couple Photo Frame */}
                <div className="relative rounded-3xl overflow-hidden border-4 border-[#FBCFE8] bg-[#FFFDF7] shadow-xl aspect-[4/3] flex items-center justify-center">
                  {couplePhoto || memories[0]?.customImage ? (
                    <img
                      src={couplePhoto || memories[0]?.customImage}
                      alt="Us Together"
                      className="w-full h-full object-contain bg-[#1E1B4B]"
                    />
                  ) : (
                    <MemorySceneArtwork sceneType="stargazing" />
                  )}

                  <label
                    title="Choose our couple photo"
                    className="absolute bottom-2 right-2 px-3 py-1 rounded-full bg-black/60 hover:bg-black/80 text-white text-[11px] font-body font-semibold flex items-center gap-1 cursor-pointer backdrop-blur-xs"
                  >
                    <Camera className="w-3.5 h-3.5" />
                    <span>our photo</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleCouplePhotoUpload(e.target.files?.[0])}
                    />
                  </label>
                </div>
              </div>

              <Star className="w-6 h-6 text-[#FDE047] mx-auto mb-3 fill-current animate-pulse" />

              {/* Exact Requested Anniversary Dedication */}
              <div className="space-y-2 font-serif-elegant italic text-lg sm:text-2xl text-[#FFF1F2] leading-relaxed">
                <p className="font-handwritten not-italic text-4xl sm:text-5xl text-[#FBCFE8] mb-3">
                  happy anniversary, my love.
                </p>
                <p>thank you for being part of my little universe.</p>
                <p>if i had to grow a garden a thousand times,</p>
                <p>i would still plant every flower just to find you again.</p>
              </div>

              <button
                onClick={() => setIsStarryNightOpen(false)}
                className="mt-8 inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-white/15 hover:bg-white/25 border border-white/30 text-white font-body text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
              >
                <Sun className="w-4 h-4 text-[#FDE047]" />
                return to our sunlit garden
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}