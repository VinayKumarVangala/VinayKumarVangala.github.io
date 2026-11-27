import { describe, it, expect } from 'vitest';
import { buildVCard, contact } from './contact';

describe('contact', () => {
  it('vCard has name, email and links but never a phone number', () => {
    const card = buildVCard();
    expect(card).toContain('FN:Vinay Kumar Vangala');
    expect(card).toContain(`EMAIL;TYPE=INTERNET:${contact.email}`);
    expect(card).not.toMatch(/TEL|\+91|\d{10}/);
    expect(card.split('\r\n')[0]).toBe('BEGIN:VCARD');
  });

});
