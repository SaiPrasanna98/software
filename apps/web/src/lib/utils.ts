import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: string | Date) {
  return new Date(date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatCost(usd: number) {
  return `$${usd.toFixed(4)}`;
}

export const STATUS_COLORS: Record<string, string> = {
  draft: 'bg-zinc-500/20 text-zinc-300',
  running: 'bg-blue-500/20 text-blue-300',
  paused: 'bg-yellow-500/20 text-yellow-300',
  failed: 'bg-red-500/20 text-red-300',
  completed: 'bg-green-500/20 text-green-300',
  pending: 'bg-zinc-500/20 text-zinc-400',
};
