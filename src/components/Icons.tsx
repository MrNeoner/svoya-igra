import React from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Cat,
  Check,
  Crown,
  Delete,
  Dices,
  Eye,
  Gavel,
  Gift,
  Home,
  LayoutGrid,
  ListChecks,
  Lock,
  Maximize2,
  Minimize2,
  Minus,
  Moon,
  MoreVertical,
  Palette,
  Pause,
  Play,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Timer,
  Trash2,
  Trophy,
  Type,
  Undo2,
  X,
  Zap,
} from 'lucide-react';

interface IconProps {
  size?: number;
  className?: string;
}

const STROKE = 1.75;

export const IconGrid: React.FC<IconProps> = ({ size = 18, className }) => (
  <LayoutGrid size={size} strokeWidth={STROKE} className={className} aria-hidden="true" />
);

export const IconPlay: React.FC<IconProps> = ({ size = 18, className }) => (
  <Play size={size} strokeWidth={STROKE} fill="currentColor" className={className} aria-hidden="true" />
);

export const IconPause: React.FC<IconProps> = ({ size = 18, className }) => (
  <Pause size={size} strokeWidth={STROKE} fill="currentColor" className={className} aria-hidden="true" />
);

export const IconFullscreen: React.FC<IconProps> = ({ size = 18, className }) => (
  <Maximize2 size={size} strokeWidth={STROKE} className={className} aria-hidden="true" />
);

export const IconExitFullscreen: React.FC<IconProps> = ({ size = 18, className }) => (
  <Minimize2 size={size} strokeWidth={STROKE} className={className} aria-hidden="true" />
);

export const IconUndo: React.FC<IconProps> = ({ size = 18, className }) => (
  <Undo2 size={size} strokeWidth={STROKE} className={className} aria-hidden="true" />
);

export const IconMenu: React.FC<IconProps> = ({ size = 18, className }) => (
  <MoreVertical size={size} strokeWidth={STROKE} className={className} aria-hidden="true" />
);

export const IconRestart: React.FC<IconProps> = ({ size = 18, className }) => (
  <RotateCcw size={size} strokeWidth={STROKE} className={className} aria-hidden="true" />
);

export const IconPlus: React.FC<IconProps> = ({ size = 18, className }) => (
  <Plus size={size} strokeWidth={STROKE} className={className} aria-hidden="true" />
);

export const IconMinus: React.FC<IconProps> = ({ size = 18, className }) => (
  <Minus size={size} strokeWidth={STROKE} className={className} aria-hidden="true" />
);

export const IconClose: React.FC<IconProps> = ({ size = 18, className }) => (
  <X size={size} strokeWidth={STROKE} className={className} aria-hidden="true" />
);

export const IconCheck: React.FC<IconProps> = ({ size = 18, className }) => (
  <Check size={size} strokeWidth={2} className={className} aria-hidden="true" />
);

export const IconEye: React.FC<IconProps> = ({ size = 18, className }) => (
  <Eye size={size} strokeWidth={STROKE} className={className} aria-hidden="true" />
);

export const IconTimer: React.FC<IconProps> = ({ size = 18, className }) => (
  <Timer size={size} strokeWidth={STROKE} className={className} aria-hidden="true" />
);

export const IconCrown: React.FC<IconProps> = ({ size = 18, className }) => (
  <Crown size={size} strokeWidth={STROKE} className={className} aria-hidden="true" />
);

export const IconTrophy: React.FC<IconProps> = ({ size = 18, className }) => (
  <Trophy size={size} strokeWidth={STROKE} className={className} aria-hidden="true" />
);

export const IconTrash: React.FC<IconProps> = ({ size = 18, className }) => (
  <Trash2 size={size} strokeWidth={STROKE} className={className} aria-hidden="true" />
);

export const IconHome: React.FC<IconProps> = ({ size = 18, className }) => (
  <Home size={size} strokeWidth={STROKE} className={className} aria-hidden="true" />
);

export const IconExpand: React.FC<IconProps> = ({ size = 18, className }) => (
  <Maximize2 size={size} strokeWidth={STROKE} className={className} aria-hidden="true" />
);

export const IconAlert: React.FC<IconProps> = ({ size = 18, className }) => (
  <AlertCircle size={size} strokeWidth={STROKE} className={className} aria-hidden="true" />
);

export const IconCat: React.FC<IconProps> = ({ size = 28, className }) => (
  <Cat size={size} strokeWidth={1.65} className={className} aria-hidden="true" />
);

export const IconAuction: React.FC<IconProps> = ({ size = 28, className }) => (
  <Gavel size={size} strokeWidth={1.65} className={className} aria-hidden="true" />
);

export const IconBonus: React.FC<IconProps> = ({ size = 28, className }) => (
  <Sparkles size={size} strokeWidth={1.65} className={className} aria-hidden="true" />
);

export const IconDice: React.FC<IconProps> = ({ size = 18, className }) => (
  <Dices size={size} strokeWidth={STROKE} className={className} aria-hidden="true" />
);

export const IconLock: React.FC<IconProps> = ({ size = 18, className }) => (
  <Lock size={size} strokeWidth={STROKE} className={className} aria-hidden="true" />
);

export const IconSun: React.FC<IconProps> = ({ size = 18, className }) => (
  <Sun size={size} strokeWidth={STROKE} className={className} aria-hidden="true" />
);

export const IconMoon: React.FC<IconProps> = ({ size = 18, className }) => (
  <Moon size={size} strokeWidth={STROKE} className={className} aria-hidden="true" />
);

export const IconSettings: React.FC<IconProps> = ({ size = 18, className }) => (
  <SlidersHorizontal size={size} strokeWidth={STROKE} className={className} aria-hidden="true" />
);

export const IconPalette: React.FC<IconProps> = ({ size = 18, className }) => (
  <Palette size={size} strokeWidth={STROKE} className={className} aria-hidden="true" />
);

export const IconType: React.FC<IconProps> = ({ size = 18, className }) => (
  <Type size={size} strokeWidth={STROKE} className={className} aria-hidden="true" />
);

export const IconArrowLeft: React.FC<IconProps> = ({ size = 18, className }) => (
  <ArrowLeft size={size} strokeWidth={2} className={className} aria-hidden="true" />
);

export const IconBackspace: React.FC<IconProps> = ({ size = 20, className }) => (
  <Delete size={size} strokeWidth={STROKE} className={className} aria-hidden="true" />
);

export const IconZap: React.FC<IconProps> = ({ size = 24, className }) => (
  <Zap size={size} strokeWidth={1.8} className={className} aria-hidden="true" />
);

export const IconGift: React.FC<IconProps> = ({ size = 26, className }) => (
  <Gift size={size} strokeWidth={1.8} className={className} aria-hidden="true" />
);

export const IconChoices: React.FC<IconProps> = ({ size = 18, className }) => (
  <ListChecks size={size} strokeWidth={STROKE} className={className} aria-hidden="true" />
);
