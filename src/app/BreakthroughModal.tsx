import { useState } from 'react';
import { Check, Copy, Download, Flame, Sparkles, X } from 'lucide-react';
import type { GearTierSpec } from './types';

interface BreakthroughModalProps {
  gear: GearTierSpec;
  totalXp: number;
  streakDays: number;
  onClose: () => void;
}

export function BreakthroughModal({
  gear,
  totalXp,
  streakDays,
  onClose,
}: BreakthroughModalProps) {
  const [copied, setCopied] = useState(false);

  const shareText = `Just unlocked ${gear.name} on Luffy Larper · ${totalXp.toLocaleString()} real-life XP · ${streakDays}d streak. Train IRL.`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleDownloadCard = () => {
    const drawCard = (badgeImg?: HTMLImageElement) => {
      const canvas = document.createElement('canvas');
      canvas.width = 1080;
      canvas.height = 1350;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Deep midnight ocean navy background
      ctx.fillStyle = '#0A0E17';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Subtle radial crimson/gold glow
      const grad = ctx.createRadialGradient(540, 420, 40, 540, 420, 520);
      grad.addColorStop(0, 'rgba(230, 57, 70, 0.28)');
      grad.addColorStop(0.55, 'rgba(245, 197, 66, 0.12)');
      grad.addColorStop(1, 'rgba(10, 14, 23, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Frame
      ctx.strokeStyle = '#F5C542';
      ctx.lineWidth = 6;
      ctx.strokeRect(48, 48, 984, 1254);

      // Top brand
      ctx.fillStyle = '#F5C542';
      ctx.font = 'bold 34px Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('LUFFY LARPER', 540, 130);

      ctx.fillStyle = '#9FB0C8';
      ctx.font = 'bold 24px Arial, sans-serif';
      ctx.fillText('GEAR RANK UNLOCKED', 540, 180);

      // Embedded rank emblem
      if (badgeImg) {
        const size = 280;
        const x = 540 - size / 2;
        const y = 215;
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(x, y, size, size, 28);
        ctx.clip();
        ctx.drawImage(badgeImg, x, y, size, size);
        ctx.restore();
        ctx.strokeStyle = gear.accent;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.roundRect(x, y, size, size, 28);
        ctx.stroke();
      }

      // Gear title
      const titleY = badgeImg ? 605 : 480;
      ctx.fillStyle = '#FAF6EE';
      ctx.font = 'bold 116px Arial, sans-serif';
      ctx.fillText(gear.name.toUpperCase(), 540, titleY);

      ctx.fillStyle = '#B4C2D6';
      ctx.font = '34px Arial, sans-serif';
      ctx.fillText(gear.tagline, 540, titleY + 68);

      // Stats row
      const statsY = 740;
      ctx.fillStyle = '#111827';
      ctx.fillRect(140, statsY, 360, 200);
      ctx.fillRect(580, statsY, 360, 200);
      ctx.strokeStyle = '#263248';
      ctx.lineWidth = 3;
      ctx.strokeRect(140, statsY, 360, 200);
      ctx.strokeRect(580, statsY, 360, 200);

      ctx.fillStyle = '#F5C542';
      ctx.font = 'bold 64px Arial, sans-serif';
      ctx.fillText(`${totalXp.toLocaleString()} XP`, 320, statsY + 105);
      ctx.fillStyle = '#9FB0C8';
      ctx.font = '24px Arial, sans-serif';
      ctx.fillText('REAL-LIFE XP', 320, statsY + 155);

      ctx.fillStyle = '#E63946';
      ctx.font = 'bold 64px Arial, sans-serif';
      ctx.fillText(`${streakDays} DAYS`, 760, statsY + 105);
      ctx.fillStyle = '#9FB0C8';
      ctx.font = '24px Arial, sans-serif';
      ctx.fillText('STREAK FLAME', 760, statsY + 155);

      // Footer tagline
      ctx.fillStyle = '#FAF6EE';
      ctx.font = 'bold 34px Arial, sans-serif';
      ctx.fillText('Train IRL. Level up mind, body & money.', 540, 1180);

      const link = document.createElement('a');
      link.download = `luffy-larper-${gear.id}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    };

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => drawCard(img);
    img.onerror = () => drawCard();
    img.src = gear.rankBadge;
  };

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-[#05080f]/88 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label={`Unlocked ${gear.name}`}
    >
      <div className="relative w-full max-w-md overflow-hidden rounded-2xl border-2 border-[#f5c542] bg-[#111827] text-[#faf6ee] shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close breakthrough"
          className="absolute right-3 top-3 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#32415c] bg-[#0a0e17]/90 text-[#faf6ee] hover:border-[#f5c542]"
        >
          <X size={18} />
        </button>

        <div className="relative h-56 w-full overflow-hidden">
          <img
            src={gear.image}
            alt={`${gear.name} original anime form`}
            className="h-full w-full object-cover object-top"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#111827] via-[#111827]/20 to-transparent" />
        </div>

        {/* Overlapping Rank Emblem */}
        <div className="relative -mt-12 flex justify-center">
          <div
            className="h-24 w-24 overflow-hidden rounded-2xl border-2 bg-[#0a0e17] p-1 shadow-2xl"
            style={{
              borderColor: gear.accent,
              boxShadow: `0 12px 32px ${gear.accent}44`,
            }}
          >
            <img
              src={gear.rankBadge}
              alt={`${gear.name} rank emblem`}
              className="h-full w-full rounded-xl object-cover"
              referrerPolicy="no-referrer"
            />
          </div>
        </div>

        <div className="px-6 pb-6 pt-3 text-center">
          <p className="m-0 inline-flex items-center gap-1.5 text-xs font-extrabold tracking-widest text-[#f5c542]">
            <Sparkles size={14} /> {gear.code} · GEAR RANK
          </p>
          <h2 className="m-0 mt-1 text-4xl font-black tracking-tight">{gear.name}</h2>
          <p className="m-0 mt-1.5 text-sm text-[#c5d1e2]">{gear.tagline}</p>

          <div className="mt-4 flex items-center justify-center gap-4 text-xs font-bold text-[#9fb0c8] tabular-nums">
            <span className="text-[#f5c542]">{totalXp.toLocaleString()} XP</span>
            <span>·</span>
            <span className="inline-flex items-center gap-1 text-[#e63946]">
              <Flame size={13} /> {streakDays}d streak
            </span>
          </div>

          <div className="mt-4 rounded-xl border border-[#263248] bg-[#0a0e17] p-3 text-left">
            <p className="m-0 mb-2 text-[11px] font-bold tracking-widest text-[#9fb0c8]">
              UNLOCKED
            </p>
            <ul className="m-0 list-none space-y-1.5 p-0 text-sm text-[#e8eef7]">
              {gear.unlocks.map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <Check size={14} className="shrink-0 text-[#f5c542]" /> {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[#263248] bg-[#0a0e17] px-3 text-sm font-bold text-[#faf6ee] hover:border-[#f5c542]"
            >
              {copied ? <Check size={16} className="text-[#f5c542]" /> : <Copy size={16} />}
              {copied ? 'Copied' : 'Copy text'}
            </button>
            <button
              type="button"
              onClick={handleDownloadCard}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#f5c542] px-3 text-sm font-bold text-[#111318] hover:brightness-105"
            >
              <Download size={16} /> Story card
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
