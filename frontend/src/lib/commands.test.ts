import { expect, it, vi } from 'vitest';

vi.mock('@tauri-apps/api/core', () => ({ invoke: async (_: string, c: { text?: string }) => (c.text === 'door' ? {} : { said: 'Opening Clock.' }) }));

import { nextClock, parseCommand, runCommand } from './commands';

const NOW = new Date(2026, 2, 1, 15, 0); // 1 March 2026, 3 pm
const said = (s: string, linked = false) => parseCommand(s, linked, NOW);

it.each([
  ['Open WhatsApp.', { action: 'open', text: 'WhatsApp' }],
  ['hey Ultron, can you open the camera app please', { action: 'open', text: 'camera' }],
  ['open माय जियो', { action: 'open', text: 'माय जियो' }],
  ['open settings', { action: 'settings', text: 'main' }],
  ['open Wi-Fi settings', { action: 'settings', text: 'wifi' }],
  ['Set an alarm for 7:30 am', { action: 'alarm', hour: 7, minute: 30, text: '' }],
  ['set alarm at 6 p.m. called gym', { action: 'alarm', hour: 18, minute: 0, text: 'gym' }],
  ['wake me up at 7', { action: 'alarm', hour: 7, minute: 0, text: 'Wake up' }],
  ['set a timer for 10 minutes', { action: 'timer', number: 600 }],
  ['start a 2 hour timer', { action: 'timer', number: 7200 }],
  ['remind me in 20 minutes to check the oven', { action: 'remindin', number: 1200, text: 'check the oven' }],
  ['remind me to stretch in an hour', { action: 'remindin', number: 3600, text: 'stretch' }],
  ['remind me to call mom at 5 pm', { action: 'remindat', hour: 17, minute: 0, text: 'call mom' }],
  ['remind me at 9 pm to lock the door', { action: 'remindat', hour: 21, minute: 0, text: 'lock the door' }],
  ['remind me tomorrow at 9 to pay the rent', { action: 'remindat', hour: 9, minute: 0, text: 'pay the rent' }],
  ['remind me to pay the rent tomorrow at 6 pm', { action: 'toofar' }],
  ['pause the music', { action: 'pause' }],
  ['play the next song', { action: 'next' }],
  ['volume 40%', { action: 'volume', number: 40 }],
  ['turn the volume up', { action: 'louder' }],
  ['turn on the flashlight', { action: 'torch', number: 1 }],
  ['torch off', { action: 'torch', number: 0 }],
  ["what's my battery", { action: 'battery' }],
  ['call +91 98765 43210', { action: 'call', text: '+919876543210' }],
  ['play Lonely by Akon', { action: 'playthis', text: 'Lonely by Akon' }],
  ['play a song called Kesariya on YouTube', { action: 'playthis', text: 'Kesariya' }],
])('%s', (text, want) => expect(said(text)).toEqual(want));

it.each([
  ['Abre o WhatsApp.', { action: 'open', text: 'WhatsApp' }],
  ['ei Ultron, por favor abre a câmera', { action: 'open', text: 'câmera' }],
  ['abre o aplicativo relógio', { action: 'open', text: 'relógio' }],
  ['abre as configurações', { action: 'settings', text: 'main' }],
  ['abre as configurações de wi-fi', { action: 'settings', text: 'wifi' }],
  ['abre as configuracoes de tela', { action: 'settings', text: 'display' }],
  ['coloca um alarme para às 7h30', { action: 'alarm', hour: 7, minute: 30, text: '' }],
  ['coloca despertador às 6 da tarde chamado academia', { action: 'alarm', hour: 18, minute: 0, text: 'academia' }],
  ['me acorda às 7', { action: 'alarm', hour: 7, minute: 0, text: 'Acordar' }],
  ['me acorda às 7 e meia', { action: 'alarm', hour: 7, minute: 30, text: 'Acordar' }],
  ['coloca um timer de 10 minutos', { action: 'timer', number: 600 }],
  ['temporizador de duas horas', { action: 'timer', number: 7200 }],
  ['timer de trinta segundos', { action: 'timer', number: 30 }],
  ['me lembra em 20 minutos de tirar o bolo do forno', { action: 'remindin', number: 1200, text: 'tirar o bolo do forno' }],
  ['me lembra de alongar em uma hora', { action: 'remindin', number: 3600, text: 'alongar' }],
  ['me lembra de ligar para a mãe às 5 da tarde', { action: 'remindat', hour: 17, minute: 0, text: 'ligar para a mãe' }],
  ['me lembra às 21 de fechar a porta', { action: 'remindat', hour: 21, minute: 0, text: 'fechar a porta' }],
  ['me lembra amanhã às 9 de pagar o aluguel', { action: 'remindat', hour: 9, minute: 0, text: 'pagar o aluguel' }],
  ['pausa a música', { action: 'pause' }],
  ['para a musica', { action: 'pause' }],
  ['continua a música', { action: 'play' }],
  ['toca a próxima música', { action: 'next' }],
  ['pula essa musica', { action: 'next' }],
  ['música anterior', { action: 'previous' }],
  ['aumenta o volume', { action: 'louder' }],
  ['diminui o som', { action: 'quieter' }],
  ['volume em 40%', { action: 'volume', number: 40 }],
  ['coloca o volume em 40 por cento', { action: 'volume', number: 40 }],
  ['coloca no mudo', { action: 'volume', number: 0 }],
  ['liga a lanterna', { action: 'torch', number: 1 }],
  ['acende a lanterna', { action: 'torch', number: 1 }],
  ['desliga a lanterna', { action: 'torch', number: 0 }],
  ['apaga a lanterna', { action: 'torch', number: 0 }],
  ['quanta bateria tem', { action: 'battery' }],
  ['como está a bateria', { action: 'battery' }],
  ['liga para +55 41 99999 0000', { action: 'call', text: '+5541999990000' }],
  ['toca Evidências no Spotify', { action: 'playthis', text: 'Evidências' }],
  ['resumo do dia', { action: 'brief', text: '' }],
])('%s', (text, want) => expect(said(text)).toEqual(want));

it.each([
  'open whatsapp and message Ravi, then call him back in the evening', 'turn on the lights', 'call me boss', 'call it a day', 'call Mom', 'set an alarm', 'remind me about the meeting', 'remind me to be kind',
  'set an alarm for 25', 'what is the time', 'how does a battery work', 'play a game with me', 'play chess', 'play', 'volume 400', 'set a timer for 0 seconds', '',
  // Portuguese near-misses stay with the AI: no brightness action exists, names need contacts, longer sentences are Pilot/AI.
  'liga a luz', 'aumenta o brilho', 'liga para a mãe', 'coloca um alarme', 'me lembra de ser gentil', 'que horas são', 'como funciona a bateria',
  'toca um jogo comigo', 'toca xadrez', 'volume em 400', 'timer de zero segundos', 'abre o whatsapp e manda mensagem para o Ravi',
  'desliga o celular', 'apaga a foto', 'para o carro', 'continua a história',
])('leaves "%s" to the AI', (text) => expect(said(text)).toBeNull());

it('linked to the PC, the PC does them unless you say "on my phone"', () => {
  expect(said('open youtube', true)).toBeNull();
  expect(said('open youtube on my phone', true)).toEqual({ action: 'open', text: 'youtube' });
  expect(said('turn on the torch on my phone', true)).toEqual({ action: 'torch', number: 1 });
  expect(said('abre o youtube', true)).toBeNull();
  expect(said('abre o youtube no meu celular', true)).toEqual({ action: 'open', text: 'youtube' });
  expect(said('liga a lanterna no meu celular', true)).toEqual({ action: 'torch', number: 1 });
});

it('reads clock times as the next moment they can mean', () => {
  const at = (t: string, morning = false) => nextClock(t, NOW, morning)?.toString() ?? null;
  expect(at('7')).toBe(new Date(2026, 2, 1, 19, 0).toString());
  expect(at('7', true)).toBe(new Date(2026, 2, 2, 7, 0).toString());
  expect(at('noon')).toBe(new Date(2026, 2, 2, 12, 0).toString());
  for (const bad of ['24', '7:61', '13 pm', '0 am', 'soon']) expect(at(bad)).toBeNull();
});

it('hands back what the phone cannot do', async () => {
  expect(await runCommand({ action: 'open', text: 'clock' })).toBe('Opening Clock.');
  expect(await runCommand({ action: 'open', text: 'door' })).toBeNull();
  expect(await runCommand({ action: 'toofar' })).toMatch(/24 hours/);
});

// Runs a check in a given time zone; vi.unstubAllEnvs puts TZ back afterwards.
function inZone(zone: string, run: () => void) {
  vi.stubEnv('TZ', zone);
  try {
    run();
  } finally {
    vi.unstubAllEnvs();
  }
}

it('keeps the wall-clock hour across a spring-forward change (US, 13 March 2027)', () => {
  inZone('America/New_York', () => {
    const now = new Date(2027, 2, 13, 20, 0); // Sat 8 pm, the clocks jump on Sunday at 2 am
    expect(parseCommand('set an alarm for 7 am', false, now)).toMatchObject({ action: 'alarm', hour: 7, minute: 0 });
    expect(parseCommand('remind me at 7 am to call mum', false, now)).toMatchObject({ action: 'remindat', hour: 7, minute: 0, text: 'call mum' });
    expect(nextClock('7', now, true)!.getHours()).toBe(7);
  });
});

it('keeps the wall-clock hour across a fall-back change (US, 6 November 2027)', () => {
  inZone('America/New_York', () => {
    const now = new Date(2027, 10, 6, 20, 0); // Sat 8 pm, the clocks go back on Sunday
    expect(parseCommand('set an alarm for 7 am', false, now)).toMatchObject({ action: 'alarm', hour: 7, minute: 0 });
    expect(parseCommand('remind me at 7 am to call mum', false, now)).toMatchObject({ action: 'remindat', hour: 7, minute: 0, text: 'call mum' });
    expect(nextClock('7', now, true)!.getHours()).toBe(7);
  });
});

it('reads a dot between the hour and the minutes as a colon', () => {
  expect(nextClock('5.30 pm', NOW)?.toString()).toBe(new Date(2026, 2, 1, 17, 30).toString());
  expect(parseCommand('set an alarm for 5.30 pm', false, NOW)).toEqual({ action: 'alarm', hour: 17, minute: 30, text: '' });
  expect(parseCommand('remind me at 5.30 pm to stretch', false, NOW)).toEqual({ action: 'remindat', hour: 17, minute: 30, text: 'stretch' });
  expect(parseCommand('set alarm at 5 p.m.', false, NOW)).toEqual({ action: 'alarm', hour: 17, minute: 0, text: '' });
});
