/**
 * Utilities for detecting a customer's birthday today and opening a pre-filled
 * WhatsApp birthday wish message.
 */

export function isBirthdayToday(dateOfBirth?: string | null): boolean {
  if (!dateOfBirth) return false;
  const raw = String(dateOfBirth).trim();
  if (!raw) return false;

  // Prefer extracting YYYY-MM-DD directly to avoid UTC timezone off-by-one shifts
  const datePart = raw.split('T')[0].split(' ')[0];
  const match = datePart.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);

  let birthMonth: number;
  let birthDay: number;

  if (match) {
    birthMonth = parseInt(match[2], 10);
    birthDay = parseInt(match[3], 10);
  } else {
    const parsed = new Date(raw);
    if (isNaN(parsed.getTime())) return false;
    birthMonth = parsed.getMonth() + 1;
    birthDay = parsed.getDate();
  }

  const today = new Date();
  return birthMonth === today.getMonth() + 1 && birthDay === today.getDate();
}

export function formatWhatsAppPhone(phone?: string | null): string | null {
  if (!phone) return null;
  let digits = String(phone).replace(/\D/g, '');
  if (!digits || digits.length < 7) return null;

  if (digits.startsWith('00')) {
    digits = digits.slice(2);
  }

  // Sri Lanka local formats: 07XXXXXXXX (10 digits) or 7XXXXXXXX (9 digits)
  if (digits.startsWith('0') && digits.length === 10) {
    digits = `94${digits.slice(1)}`;
  } else if (digits.length === 9 && digits.startsWith('7')) {
    digits = `94${digits}`;
  }

  return digits;
}

function formatCustomerDisplayName(name?: string | null): string {
  const cleaned = (name || '').trim().replace(/\s+/g, ' ');
  if (!cleaned) return 'Valued Customer';

  const isAllLower = cleaned === cleaned.toLowerCase();
  const isAllUpper = cleaned === cleaned.toUpperCase();

  if (!isAllLower && !isAllUpper) {
    return cleaned;
  }

  return cleaned
    .split(' ')
    .map((word) => {
      // Keep single-letter initials uppercase (e.g., "D G B W")
      if (word.length <= 1) return word.toUpperCase();
      return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
    })
    .join(' ');
}

export function buildBirthdayWishMessage(customerName: string, companyName?: string): string {
  const safeName = formatCustomerDisplayName(customerName);
  const brand = (companyName || 'Lumen Opticals').trim();

  return [
    `*Happy Birthday, ${safeName}!*`,
    '',
    'Wishing you a joyful birthday and a wonderful year ahead filled with good health, happiness, and crystal-clear vision.',
    '',
    'Thank you for being a valued part of our family and trusting us with your eye care - it is always a pleasure serving you!',
    '',
    'Warmest wishes,',
    `*Team ${brand}*`,
    '_Caring for Your Vision_',
  ].join('\n');
}

export function getBirthdayWhatsAppUrl(
  phone: string | null | undefined,
  customerName: string,
  companyName?: string
): string {
  const formattedPhone = formatWhatsAppPhone(phone);
  const message = buildBirthdayWishMessage(customerName, companyName);
  const params = new URLSearchParams();

  if (formattedPhone) {
    params.set('phone', formattedPhone);
  }
  params.set('text', message);

  return `https://api.whatsapp.com/send?${params.toString()}`;
}

export function openBirthdayWhatsApp(
  phone: string | null | undefined,
  customerName: string,
  companyName?: string
): void {
  const url = getBirthdayWhatsAppUrl(phone, customerName, companyName);
  window.open(url, '_blank', 'noopener,noreferrer');
}
