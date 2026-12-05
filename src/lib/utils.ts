export function censorName(name: string): string {
  if (!name || name.length === 0) return '***';
  
  const words = name.trim().split(' ');
  
  if (words.length === 1) {
    const word = words[0];
    if (word.length <= 3) return word;
    return word.substring(0, 3) + '*'.repeat(word.length - 3);
  }
  
  const firstName = words[0];
  const lastNames = words.slice(1).join(' ');
  
  const visibleChars = Math.min(3, lastNames.length);
  const censoredPart = '*'.repeat(Math.max(0, lastNames.length - visibleChars));
  const lastNameCensored = lastNames.substring(0, visibleChars) + censoredPart;
  
  return `${firstName} ${lastNameCensored}`;
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
}
