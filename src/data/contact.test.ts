import { describe, it, expect } from 'vitest';
import { buildMailto, buildVCard, contact } from './contact';

describe('contact', () => {
  it('vCard has name, email and links but never a phone number', () => {
    const card = buildVCard();
    expect(card).toContain('FN:Vinay Kumar Vangala');
    expect(card).toContain(`EMAIL;TYPE=INTERNET:${contact.email}`);
    expect(card).not.toMatch(/TEL|\+91|\d{10}/);
    expect(card.split('\r\n')[0]).toBe('BEGIN:VCARD');
  });

  it('mailto links encode spaces as %20 and carry the subject preset', () => {
    const url = buildMailto('Question', 'Hi Vinay, a quick question & more');
    expect(url.startsWith(`mailto:${contact.email}?`)).toBe(true);
    expect(url).toContain('subject=Question%3A%20hello%20from%20your%20portfolio');
    expect(url).toContain('body=Hi%20Vinay%2C%20a%20quick%20question%20%26%20more');
    expect(url).not.toContain('+');
  });
});
