import { buildQRPayload, parseQRPayload } from '../src/utils/qrHelper';

describe('qrHelper', () => {
  const booking = {
    id: 'bkg_001',
    event_id: 'evt_001',
    seats: ['A1', 'A2'],
  };
  const userId = 'usr_001';

  it('builds a valid JSON payload string', () => {
    const payload = buildQRPayload(booking, userId);
    expect(typeof payload).toBe('string');
    const parsed = JSON.parse(payload);
    expect(parsed.bookingId).toBe('bkg_001');
    expect(parsed.userId).toBe('usr_001');
    expect(parsed.seats).toEqual(['A1', 'A2']);
    expect(parsed.issuedAt).toBeDefined();
  });

  it('parseQRPayload returns object for valid JSON', () => {
    const payload = buildQRPayload(booking, userId);
    const parsed = parseQRPayload(payload);
    expect(parsed).not.toBeNull();
    expect(parsed.bookingId).toBe('bkg_001');
  });

  it('parseQRPayload returns null for invalid JSON', () => {
    expect(parseQRPayload('not-valid-json')).toBeNull();
    expect(parseQRPayload('')).toBeNull();
  });
});
