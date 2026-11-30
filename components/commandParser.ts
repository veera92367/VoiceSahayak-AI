import { CommandAction } from '../types/shop';
import { getLocalDateKey, getYesterdayDateKey } from './storage';

const TELUGU_DIGITS: Record<string, string> = {
  '౦': '0',
  '౧': '1',
  '౨': '2',
  '౩': '3',
  '౪': '4',
  '౫': '5',
  '౬': '6',
  '౭': '7',
  '౮': '8',
  '౯': '9',
};

function normalizeInput(raw: string): string {
  const withAsciiDigits = raw.replace(/[౦-౯]/g, (ch) => TELUGU_DIGITS[ch] ?? ch);
  return withAsciiDigits.trim().replace(/\s+/g, ' ');
}

function hasAny(text: string, terms: string[]): boolean {
  return terms.some((term) => text.includes(term));
}

export function parseVoiceOrTextCommand(rawInput: string): CommandAction {
  const normalized = normalizeInput(rawInput);
  const lower = normalized.toLowerCase();

  if (!normalized) {
    return {
      type: 'UNKNOWN',
      raw: rawInput,
      feedbackEn: 'Please type or speak a command.',
      feedbackTe: 'దయచేసి ఒక కమాండ్ టైప్ చేయండి లేదా మాట్లాడండి.',
    };
  }

  // 1. Check Add / Record commands first if explicit add keywords + payload exist
  const addSaleTriggers = [
    'add sale',
    'new sale',
    'sold ',
    'record sale',
    'అమ్మకం చేర్చు',
    'అమ్మకం ',
    'అమ్మాను ',
    'సేల్ చేర్చు',
  ];

  if (addSaleTriggers.some((tr) => lower.startsWith(tr) || lower.includes(tr))) {
    const cleaned = normalized
      .replace(/^(add sale|new sale|record sale|sold|అమ్మకం చేర్చు|అమ్మకం|అమ్మాను|సేల్ చేర్చు)/i, '')
      .trim();

    const numbers = cleaned.match(/\d+(?:\.\d+)?/g);
    const textOnly = cleaned
      .replace(/\d+(?:\.\d+)?/g, '')
      .replace(/\b(rs|inr|rupees|for|of|at|kg|kgs|l|ltr|pcs|pkt|box|రూపాయలు|రూ)\b/gi, '')
      .trim();

    if (textOnly && numbers && numbers.length >= 1) {
      const amount = Number(numbers[numbers.length - 1]);
      const quantity = numbers.length >= 2 ? Number(numbers[0]) : 1;
      const unitMatch = cleaned.match(/\b(kg|kgs|l|ltr|pcs|pkt|box)\b/i);
      const unit = unitMatch ? unitMatch[1].toLowerCase().replace('kgs', 'kg').replace('ltr', 'L') : 'pcs';

      if (amount > 0) {
        return {
          type: 'QUICK_ADD_SALE',
          sale: {
            itemName: capitalizeWords(textOnly),
            quantity: quantity > 0 ? quantity : 1,
            unit,
            amount,
            paymentMethod: 'cash',
            date: getLocalDateKey(),
          },
          feedbackEn: `Added sale: ${capitalizeWords(textOnly)} (₹${amount})`,
          feedbackTe: `అమ్మకం చేర్చబడింది: ${capitalizeWords(textOnly)} (₹${amount})`,
        };
      }
    }

    return {
      type: 'OPEN_ADD_SALE',
      prefill: textOnly ? { itemName: capitalizeWords(textOnly) } : undefined,
      feedbackEn: 'Opening Add Sale form.',
      feedbackTe: 'అమ్మకం చేర్చు ఫారమ్ తెరుస్తోంది.',
    };
  }

  const addStockTriggers = [
    'add stock',
    'new stock',
    'add item',
    'స్టాక్ చేర్చు',
    'కొత్త స్టాక్',
    'సరుకు చేర్చు',
  ];

  if (addStockTriggers.some((tr) => lower.startsWith(tr) || lower.includes(tr))) {
    const cleaned = normalized
      .replace(/^(add stock|new stock|add item|స్టాక్ చేర్చు|కొత్త స్టాక్|సరుకు చేర్చు)/i, '')
      .trim();
    const numbers = cleaned.match(/\d+(?:\.\d+)?/g);
    const textOnly = cleaned
      .replace(/\d+(?:\.\d+)?/g, '')
      .replace(/\b(rs|inr|rupees|kg|kgs|l|ltr|pcs|pkt|box|రూపాయలు|రూ)\b/gi, '')
      .trim();

    if (textOnly && numbers && numbers.length >= 1) {
      const quantity = Number(numbers[0]);
      const unitPrice = numbers.length >= 2 ? Number(numbers[1]) : 0;
      const unitMatch = cleaned.match(/\b(kg|kgs|l|ltr|pcs|pkt|box)\b/i);
      const unit = unitMatch ? unitMatch[1].toLowerCase().replace('kgs', 'kg').replace('ltr', 'L') : 'pcs';

      return {
        type: 'QUICK_ADD_STOCK',
        stock: {
          name: capitalizeWords(textOnly),
          quantity: quantity >= 0 ? quantity : 1,
          unit,
          unitPrice,
          lowStockThreshold: 5,
        },
        feedbackEn: `Added stock: ${capitalizeWords(textOnly)} (${quantity} ${unit})`,
        feedbackTe: `స్టాక్ చేర్చబడింది: ${capitalizeWords(textOnly)} (${quantity} ${unit})`,
      };
    }

    return {
      type: 'OPEN_ADD_STOCK',
      prefill: textOnly ? { name: capitalizeWords(textOnly) } : undefined,
      feedbackEn: 'Opening Add Stock form.',
      feedbackTe: 'స్టాక్ చేర్చు ఫారమ్ తెరుస్తోంది.',
    };
  }

  const addPaymentTriggers = [
    'add payment',
    'new payment',
    'add udhaar',
    'add credit',
    'పేమెంట్ చేర్చు',
    'బాకీ చేర్చు',
    'బకాయి చేర్చు',
  ];

  if (addPaymentTriggers.some((tr) => lower.startsWith(tr) || lower.includes(tr))) {
    const cleaned = normalized
      .replace(/^(add payment|new payment|add udhaar|add credit|పేమెంట్ చేర్చు|బాకీ చేర్చు|బకాయి చేర్చు)/i, '')
      .trim();
    const numbers = cleaned.match(/\d+(?:\.\d+)?/g);
    const textOnly = cleaned.replace(/\d+(?:\.\d+)?/g, '').replace(/\b(rs|inr|rupees|రూ)\b/gi, '').trim();

    if (textOnly && numbers && numbers.length >= 1) {
      const amount = Number(numbers[numbers.length - 1]);
      if (amount > 0) {
        return {
          type: 'QUICK_ADD_PAYMENT',
          payment: {
            partyName: capitalizeWords(textOnly),
            amount,
            status: 'pending',
            date: getLocalDateKey(),
          },
          feedbackEn: `Added pending payment for ${capitalizeWords(textOnly)} (₹${amount})`,
          feedbackTe: `${capitalizeWords(textOnly)} పేమెంట్ (₹${amount}) చేర్చబడింది`,
        };
      }
    }

    return {
      type: 'OPEN_ADD_PAYMENT',
      prefill: textOnly ? { partyName: capitalizeWords(textOnly) } : undefined,
      feedbackEn: 'Opening Add Payment form.',
      feedbackTe: 'పేమెంట్ చేర్చు ఫారమ్ తెరుస్తోంది.',
    };
  }

  // 2. Navigation & Filter commands
  // Yesterday sales
  if (
    hasAny(lower, [
      'yesterday sale',
      'yesterday sales',
      'yesterdays sales',
      'ninna ammakalu',
      'ninnati ammakalu',
      'నిన్నటి అమ్మకాలు',
      'నిన్న అమ్మకాలు',
      'నిన్న సేల్స్',
    ]) ||
    (hasAny(lower, ['yesterday', 'నిన్న', 'నిన్నటి', 'ninna']) &&
      hasAny(lower, ['sale', 'sales', 'అమ్మక', 'సేల్', 'ammak']))
  ) {
    return {
      type: 'NAVIGATE',
      tab: 'sales',
      filter: 'yesterday',
      feedbackEn: `Showing yesterday's sales (${getYesterdayDateKey()}).`,
      feedbackTe: 'నిన్నటి అమ్మకాలను చూపిస్తోంది.',
    };
  }

  // Today sales
  if (
    hasAny(lower, [
      'today sale',
      'today sales',
      'todays sales',
      'ee roju ammakalu',
      'eroju ammakalu',
      'ఈరోజు అమ్మకాలు',
      'ఈ రోజు అమ్మకాలు',
      'ఈరోజు సేల్స్',
    ]) ||
    (hasAny(lower, ['today', 'ఈరోజు', 'ఈ రోజు', 'eroju']) &&
      hasAny(lower, ['sale', 'sales', 'అమ్మక', 'సేల్', 'ammak']))
  ) {
    return {
      type: 'NAVIGATE',
      tab: 'sales',
      filter: 'today',
      feedbackEn: "Showing today's sales.",
      feedbackTe: 'ఈరోజు అమ్మకాలను చూపిస్తోంది.',
    };
  }

  // Show sales (general)
  if (
    hasAny(lower, [
      'show sale',
      'show sales',
      'view sales',
      'open sales',
      'sales',
      'ammakalu',
      'అమ్మకాలు',
      'సేల్స్',
    ])
  ) {
    return {
      type: 'NAVIGATE',
      tab: 'sales',
      filter: 'all',
      feedbackEn: 'Showing all sales.',
      feedbackTe: 'అన్ని అమ్మకాలను చూపిస్తోంది.',
    };
  }

  // Low stock
  if (
    hasAny(lower, [
      'low stock',
      'less stock',
      'empty stock',
      'తక్కువ స్టాక్',
      'తగ్గిన స్టాక్',
    ])
  ) {
    return {
      type: 'NAVIGATE',
      tab: 'stock',
      filter: 'low',
      feedbackEn: 'Showing low-stock items.',
      feedbackTe: 'తక్కువ స్టాక్ ఉన్న వస్తువులను చూపిస్తోంది.',
    };
  }

  // Show stock
  if (
    hasAny(lower, [
      'show stock',
      'view stock',
      'open stock',
      'stock',
      'inventory',
      'saruku',
      'స్టాక్',
      'సరుకు',
      'సరుకులు',
    ])
  ) {
    return {
      type: 'NAVIGATE',
      tab: 'stock',
      filter: 'all',
      feedbackEn: 'Showing shop stock.',
      feedbackTe: 'దుకాణం స్టాక్ చూపిస్తోంది.',
    };
  }

  // Pending payments
  if (
    hasAny(lower, [
      'pending payment',
      'pending payments',
      'udhaar',
      'unpaid',
      'due',
      'పెండింగ్ పేమెంట్',
      'బాకీ',
      'బకాయి',
    ])
  ) {
    return {
      type: 'NAVIGATE',
      tab: 'payments',
      filter: 'pending',
      feedbackEn: 'Showing pending payments.',
      feedbackTe: 'పెండింగ్ పేమెంట్స్ చూపిస్తోంది.',
    };
  }

  // Show payments
  if (
    hasAny(lower, [
      'show payment',
      'show payments',
      'view payments',
      'payments',
      'payment',
      'పేమెంట్స్',
      'పేమెంట్',
      'చెల్లింపులు',
    ])
  ) {
    return {
      type: 'NAVIGATE',
      tab: 'payments',
      filter: 'all',
      feedbackEn: 'Showing all payments.',
      feedbackTe: 'అన్ని పేమెంట్స్ చూపిస్తోంది.',
    };
  }

  // Dashboard / Home
  if (
    hasAny(lower, [
      'home',
      'dashboard',
      'summary',
      'overview',
      'హోమ్',
      'డ్యాష్‌బోర్డ్',
      'మొదటి పేజీ',
    ])
  ) {
    return {
      type: 'NAVIGATE',
      tab: 'dashboard',
      feedbackEn: 'Showing shop dashboard.',
      feedbackTe: 'దుకాణం హోమ్ పేజీ చూపిస్తోంది.',
    };
  }

  return {
    type: 'UNKNOWN',
    raw: normalized,
    feedbackEn: `Didn't recognize "${normalized}". Try "Show sales", "Today sales", "Yesterday sales", "Show stock", or "Show payments".`,
    feedbackTe: `"${normalized}" అర్థం కాలేదు. "ఈరోజు అమ్మకాలు", "నిన్నటి అమ్మకాలు", "స్టాక్ చూపించు", లేదా "పేమెంట్స్ చూపించు" ప్రయత్నించండి.`,
  };
}

function capitalizeWords(input: string): string {
  return input
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}
