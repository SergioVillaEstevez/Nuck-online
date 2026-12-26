export interface Doll {
  id: string;
  name: string;
  skin: string;
  hair: string;
  shirt: string;
  pants: string;
  style: 'spike' | 'bob' | 'puff' | 'bun' | 'hood' | 'cap' | 'long' | 'crown' | 'mohawk' | 'twin' | 'braid' | 'helmet' | 'mask' | 'beard' | 'robot';
  eyes: 'open' | 'happy' | 'wink';
  mark: 'dice' | 'star' | 'heart' | 'none' | 'bolt' | 'moon' | 'gem';
}

export const STARTER_DOLLS: Doll[] = [
  { id: 'pipo', name: 'Pipo', skin: '#ffd0b0', hair: '#4a2e1c', shirt: '#ffd23a', pants: '#2f6bff', style: 'spike', eyes: 'happy', mark: 'dice' },
  { id: 'lula', name: 'Lula', skin: '#f3c3a4', hair: '#ff4d8d', shirt: '#ff4d8d', pants: '#7b4dff', style: 'bun', eyes: 'happy', mark: 'heart' },
  { id: 'nube', name: 'Nube', skin: '#ffe0c2', hair: '#7ecbff', shirt: '#2f6bff', pants: '#1a120e', style: 'puff', eyes: 'open', mark: 'star' },
  { id: 'oro', name: 'Oro', skin: '#e8b892', hair: '#ffd23a', shirt: '#ffd23a', pants: '#8a5a12', style: 'crown', eyes: 'open', mark: 'star' },
  { id: 'noche', name: 'Noche', skin: '#d7a888', hair: '#3a1878', shirt: '#241830', pants: '#120c18', style: 'hood', eyes: 'wink', mark: 'none' },
  { id: 'menta', name: 'Menta', skin: '#ffd0b0', hair: '#178a48', shirt: '#2ebd6a', pants: '#0e4a28', style: 'cap', eyes: 'happy', mark: 'dice' },
  { id: 'fresa', name: 'Fresa', skin: '#f6c2ae', hair: '#d1253c', shirt: '#ff5a6a', pants: '#7a1830', style: 'long', eyes: 'open', mark: 'heart' },
  { id: 'limon', name: 'Limón', skin: '#ffe0b8', hair: '#e0b000', shirt: '#fff1a8', pants: '#2ebd6a', style: 'spike', eyes: 'wink', mark: 'none' },
  { id: 'gafas', name: 'Gafas', skin: '#e7b898', hair: '#2a241c', shirt: '#7ecbff', pants: '#1a3f8a', style: 'bob', eyes: 'open', mark: 'none' },
  { id: 'lazo', name: 'Lazo', skin: '#ffd0c8', hair: '#7b4dff', shirt: '#ffd0ea', pants: '#ff4d8d', style: 'bun', eyes: 'happy', mark: 'heart' },
  { id: 'chicle', name: 'Chicle', skin: '#f8c8b4', hair: '#ff8ac4', shirt: '#ff4d8d', pants: '#ffd23a', style: 'puff', eyes: 'wink', mark: 'dice' },
  { id: 'campeon', name: 'Campeón', skin: '#e8c0a0', hair: '#1a120e', shirt: '#1a120e', pants: '#ffd23a', style: 'crown', eyes: 'happy', mark: 'star' },
];

export interface PassDoll extends Doll {
  level: number;
}

export const PASS_DOLLS: PassDoll[] = [
  { id: 'brasa', name: 'Brasa', level: 7, skin: '#e8b090', hair: '#e23b2f', shirt: '#ff6a2a', pants: '#1a120e', style: 'mohawk', eyes: 'happy', mark: 'bolt' },
  { id: 'perla', name: 'Perla', level: 14, skin: '#ffe0c8', hair: '#f4f1ea', shirt: '#7ecbff', pants: '#1a3f8a', style: 'twin', eyes: 'open', mark: 'heart' },
  { id: 'roble', name: 'Roble', level: 21, skin: '#d7a888', hair: '#6b3e1e', shirt: '#2ebd6a', pants: '#3a2412', style: 'braid', eyes: 'open', mark: 'none' },
  { id: 'rayo', name: 'Rayo', level: 28, skin: '#f0c8a4', hair: '#ffd23a', shirt: '#1a120e', pants: '#ffd23a', style: 'helmet', eyes: 'wink', mark: 'bolt' },
  { id: 'luna', name: 'Luna', level: 35, skin: '#f3d0be', hair: '#d7d0ff', shirt: '#3a1878', pants: '#120c18', style: 'long', eyes: 'open', mark: 'moon' },
  { id: 'coral', name: 'Coral', level: 42, skin: '#f6c2ae', hair: '#ff8a6a', shirt: '#ff4d8d', pants: '#0e4a48', style: 'mask', eyes: 'happy', mark: 'none' },
  { id: 'zafiro', name: 'Zafiro', level: 49, skin: '#e7b898', hair: '#1a3f8a', shirt: '#2f6bff', pants: '#0a1630', style: 'bob', eyes: 'open', mark: 'gem' },
  { id: 'volcan', name: 'Volcán', level: 56, skin: '#c98868', hair: '#3a2412', shirt: '#d1253c', pants: '#1a120e', style: 'beard', eyes: 'wink', mark: 'none' },
  { id: 'marea', name: 'Marea', level: 63, skin: '#f0c8a8', hair: '#0e6e8a', shirt: '#7ecbff', pants: '#0e4a48', style: 'cap', eyes: 'happy', mark: 'star' },
  { id: 'trono', name: 'Trono', level: 69, skin: '#e8c0a0', hair: '#ffd23a', shirt: '#7b4dff', pants: '#ffd23a', style: 'crown', eyes: 'happy', mark: 'gem' },
  { id: 'robot', name: 'Robot', level: 70, skin: '#c9d6e6', hair: '#8fa0b8', shirt: '#e0486e', pants: '#64748c', style: 'robot', eyes: 'open', mark: 'none' },
];

export const DOLLS: Doll[] = [...STARTER_DOLLS, ...PASS_DOLLS];

export interface Pet {
  id: string;
  name: string;
  kind: PetKind;
  body: string;
  spot: string;
}

export type PetKind =
  | 'cat' | 'dog' | 'frog' | 'owl' | 'fish' | 'bunny'
  | 'chick' | 'fox' | 'bear' | 'penguin' | 'crab' | 'turtle'
  | 'panda' | 'wolf' | 'octopus' | 'bee' | 'dragon' | 'unicorn';

export interface PassPet extends Pet {
  level: number;
}

export const STARTER_PETS: Pet[] = [
  { id: 'michi', name: 'Michi', kind: 'cat', body: '#f0a050', spot: '#fff6e8' },
  { id: 'chucho', name: 'Chucho', kind: 'dog', body: '#c47a3a', spot: '#f3d2a4' },
  { id: 'sapo', name: 'Sapo', kind: 'frog', body: '#3dba4a', spot: '#d8f5a2' },
  { id: 'buho', name: 'Búho', kind: 'owl', body: '#6b4a2a', spot: '#f4f1ea' },
  { id: 'pez', name: 'Pez', kind: 'fish', body: '#ff6a2a', spot: '#ffe08a' },
  { id: 'conejo', name: 'Conejo', kind: 'bunny', body: '#f4f1ea', spot: '#ff8ac4' },
];

export const PASS_PETS: PassPet[] = [
  { id: 'pio', name: 'Pío', level: 4, kind: 'chick', body: '#ffe14a', spot: '#ff8a1e' },
  { id: 'zorro', name: 'Zorro', level: 11, kind: 'fox', body: '#e26a22', spot: '#fff6e8' },
  { id: 'oso', name: 'Oso', level: 18, kind: 'bear', body: '#8a5a32', spot: '#f3d2a4' },
  { id: 'pingu', name: 'Pingüino', level: 25, kind: 'penguin', body: '#1a120e', spot: '#fff6e8' },
  { id: 'cangrejo', name: 'Cangrejo', level: 32, kind: 'crab', body: '#e23b2f', spot: '#ffd23a' },
  { id: 'tortuga', name: 'Tortuga', level: 39, kind: 'turtle', body: '#2ebd6a', spot: '#c47a3a' },
  { id: 'panda', name: 'Panda', level: 46, kind: 'panda', body: '#fff6e8', spot: '#1a120e' },
  { id: 'lobo', name: 'Lobo', level: 53, kind: 'wolf', body: '#8a93a3', spot: '#fff6e8' },
  { id: 'pulpo', name: 'Pulpo', level: 58, kind: 'octopus', body: '#7b4dff', spot: '#ff8ac4' },
  { id: 'abeja', name: 'Abeja', level: 62, kind: 'bee', body: '#ffd23a', spot: '#1a120e' },
  { id: 'dragon', name: 'Dragón', level: 66, kind: 'dragon', body: '#2ebd6a', spot: '#ff6a2a' },
  { id: 'unicornio', name: 'Unicornio', level: 68, kind: 'unicorn', body: '#f4f1ea', spot: '#ffd23a' },
];

export const PETS: Pet[] = [...STARTER_PETS, ...PASS_PETS];

const DEFAULT_ID = 'pipo';

export function isPet(id: string): boolean {
  return PETS.some((pet) => pet.id === id);
}

export function dollById(id: string): Doll | Pet {
  return DOLLS.find((doll) => doll.id === id) ?? PETS.find((pet) => pet.id === id) ?? DOLLS[0]!;
}

export function dollId(id: string): string {
  return dollById(id).id || DEFAULT_ID;
}

function rect(x: number, y: number, w: number, h: number, fill: string): string {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`;
}

function hair(doll: Doll): string {
  const c = doll.hair;
  switch (doll.style) {
    case 'spike':
      return rect(6, 2, 1, 2, c) + rect(8, 1, 1, 3, c) + rect(10, 2, 1, 2, c) + rect(5, 4, 6, 2, c);
    case 'bob':
      return rect(4, 4, 8, 2, c) + rect(4, 6, 1, 3, c) + rect(11, 6, 1, 3, c);
    case 'puff':
      return rect(3, 3, 10, 3, c) + rect(3, 6, 1, 2, c) + rect(12, 6, 1, 2, c);
    case 'bun':
      return rect(6, 1, 4, 3, c) + rect(4, 4, 8, 2, c) + rect(4, 6, 1, 2, c) + rect(11, 6, 1, 2, c);
    case 'hood':
      return rect(3, 3, 10, 3, c) + rect(3, 6, 2, 4, c) + rect(11, 6, 2, 4, c);
    case 'cap':
      return rect(4, 2, 8, 2, c) + rect(3, 4, 10, 1, c);
    case 'long':
      return rect(4, 3, 8, 2, c) + rect(4, 5, 1, 7, c) + rect(11, 5, 1, 7, c);
    case 'crown':
      return rect(5, 1, 2, 2, '#ffd23a') + rect(9, 1, 2, 2, '#ffd23a') + rect(7, 2, 2, 1, '#ffd23a') + rect(4, 3, 8, 2, '#e0a010');
    case 'mohawk':
      return rect(7, 1, 2, 4, c) + rect(5, 4, 6, 2, c);
    case 'twin':
      return rect(2, 2, 3, 3, c) + rect(11, 2, 3, 3, c) + rect(5, 4, 6, 2, c);
    case 'braid':
      return rect(4, 3, 8, 2, c) + rect(11, 5, 1, 6, c) + rect(11, 11, 2, 1, c);
    case 'helmet':
      return rect(4, 1, 8, 5, c) + rect(3, 5, 10, 1, c);
    case 'mask':
      return rect(4, 3, 8, 2, c);
    case 'beard':
      return rect(4, 3, 8, 3, c);
    default:
      return '';
  }
}

function face(doll: Doll): string {
  const ink = '#1a120e';
  const blush = rect(5, 8, 1, 1, '#ff8aa8') + rect(10, 8, 1, 1, '#ff8aa8');
  const smile = rect(7, 9, 2, 1, '#c47a62');
  if (doll.id === 'gafas') {
    const frame = rect(5, 6, 3, 1, ink) + rect(5, 8, 3, 1, ink) + rect(5, 6, 1, 3, ink) + rect(7, 6, 1, 3, ink)
      + rect(8, 6, 3, 1, ink) + rect(8, 8, 3, 1, ink) + rect(8, 6, 1, 3, ink) + rect(10, 6, 1, 3, ink);
    const lens = rect(6, 7, 1, 1, '#7ecbff') + rect(9, 7, 1, 1, '#7ecbff');
    return frame + lens + blush + smile;
  }
  const eyes = rect(6, 7, 1, 1, ink) + rect(9, 7, 1, 1, ink);
  if (doll.style === 'beard') return eyes + blush + smile + rect(6, 10, 4, 2, doll.hair);
  if (doll.style === 'mask') {
    return rect(4, 6, 8, 3, '#1a120e') + rect(6, 7, 1, 1, '#ffd23a') + rect(9, 7, 1, 1, '#ffd23a') + smile;
  }
  return eyes + blush + smile;
}

function mark(doll: Doll): string {
  if (doll.mark === 'dice') return rect(7, 12, 2, 2, '#fffdf8') + rect(7, 12, 1, 1, '#1a120e');
  if (doll.mark === 'star') return rect(7, 12, 2, 2, '#ffd23a');
  if (doll.mark === 'heart') return rect(7, 12, 2, 2, '#ff4d8d');
  if (doll.mark === 'bolt') return rect(7, 12, 1, 2, '#ffd23a') + rect(8, 13, 1, 1, '#ffd23a');
  if (doll.mark === 'moon') return rect(7, 12, 2, 2, '#d7d0ff');
  if (doll.mark === 'gem') return rect(8, 12, 1, 1, '#7ecbff') + rect(7, 13, 2, 1, '#7ecbff');
  return '';
}

function petSvg(pet: Pet): string {
  const ink = '#1a120e';
  const b = pet.body;
  const s = pet.spot;
  const shadow = rect(4, 19, 8, 1, '#00000044');
  let shape = '';
  switch (pet.kind) {
    case 'cat':
      shape = rect(3, 3, 3, 3, b) + rect(10, 3, 3, 3, b) + rect(4, 4, 1, 1, s) + rect(11, 4, 1, 1, s)
        + rect(3, 5, 10, 6, b) + rect(6, 7, 1, 1, ink) + rect(9, 7, 1, 1, ink) + rect(7, 9, 2, 1, s)
        + rect(4, 11, 8, 6, b) + rect(6, 13, 4, 3, s) + rect(12, 10, 2, 4, b)
        + rect(5, 17, 2, 2, ink) + rect(9, 17, 2, 2, ink);
      break;
    case 'dog':
      shape = rect(2, 6, 2, 4, b) + rect(12, 6, 2, 4, b) + rect(4, 4, 8, 6, b)
        + rect(6, 7, 1, 1, ink) + rect(9, 7, 1, 1, ink) + rect(6, 9, 4, 2, s) + rect(7, 9, 2, 1, ink)
        + rect(4, 11, 8, 6, b) + rect(12, 8, 2, 3, b) + rect(5, 17, 2, 2, ink) + rect(9, 17, 2, 2, ink);
      break;
    case 'frog':
      shape = rect(3, 3, 4, 4, s) + rect(9, 3, 4, 4, s) + rect(4, 4, 2, 2, ink) + rect(10, 4, 2, 2, ink)
        + rect(3, 6, 10, 6, b) + rect(6, 10, 4, 1, ink)
        + rect(4, 12, 8, 5, b) + rect(6, 14, 4, 2, s) + rect(2, 17, 4, 2, b) + rect(10, 17, 4, 2, b);
      break;
    case 'owl':
      shape = rect(4, 2, 2, 2, b) + rect(10, 2, 2, 2, b) + rect(3, 4, 10, 8, b)
        + rect(4, 6, 3, 3, s) + rect(9, 6, 3, 3, s) + rect(5, 7, 1, 1, ink) + rect(10, 7, 1, 1, ink)
        + rect(7, 10, 2, 2, '#ffd23a') + rect(4, 12, 8, 5, b) + rect(3, 12, 2, 4, s) + rect(11, 12, 2, 4, s)
        + rect(6, 17, 1, 2, '#ffd23a') + rect(9, 17, 1, 2, '#ffd23a');
      break;
    case 'fish':
      shape = rect(3, 6, 8, 7, b) + rect(11, 5, 3, 3, b) + rect(11, 11, 3, 3, b)
        + rect(6, 4, 3, 2, s) + rect(5, 8, 2, 2, s) + rect(6, 9, 1, 1, ink)
        + rect(4, 13, 6, 2, s) + rect(6, 15, 4, 2, b);
      break;
    case 'bunny':
      shape = rect(4, 1, 2, 6, b) + rect(10, 1, 2, 6, b) + rect(5, 2, 1, 4, s) + rect(10, 2, 1, 4, s)
        + rect(3, 6, 10, 6, b) + rect(6, 8, 1, 1, ink) + rect(9, 8, 1, 1, ink) + rect(7, 10, 2, 1, s)
        + rect(4, 12, 8, 5, b) + rect(12, 13, 2, 2, s) + rect(5, 17, 2, 2, s) + rect(9, 17, 2, 2, s);
      break;
    case 'chick':
      shape = rect(6, 3, 4, 2, s) + rect(4, 5, 8, 8, b) + rect(6, 7, 1, 1, ink) + rect(9, 7, 1, 1, ink)
        + rect(7, 9, 2, 1, s) + rect(3, 10, 2, 2, b) + rect(11, 10, 2, 2, b)
        + rect(6, 13, 4, 4, b) + rect(6, 17, 1, 2, s) + rect(9, 17, 1, 2, s);
      break;
    case 'fox':
      shape = rect(3, 3, 3, 3, b) + rect(10, 3, 3, 3, b) + rect(4, 5, 8, 6, b)
        + rect(6, 7, 1, 1, ink) + rect(9, 7, 1, 1, ink) + rect(6, 9, 4, 2, s) + rect(7, 9, 2, 1, ink)
        + rect(4, 11, 8, 6, b) + rect(6, 13, 4, 3, s) + rect(12, 12, 2, 4, b) + rect(13, 15, 2, 2, s);
      break;
    case 'bear':
      shape = rect(3, 3, 3, 3, b) + rect(10, 3, 3, 3, b) + rect(3, 5, 10, 6, b)
        + rect(6, 7, 1, 1, ink) + rect(9, 7, 1, 1, ink) + rect(6, 9, 4, 2, s) + rect(7, 9, 2, 1, ink)
        + rect(3, 11, 10, 6, b) + rect(6, 13, 4, 3, s) + rect(4, 17, 2, 2, ink) + rect(10, 17, 2, 2, ink);
      break;
    case 'penguin':
      shape = rect(4, 3, 8, 5, b) + rect(6, 5, 1, 1, s) + rect(9, 5, 1, 1, s)
        + rect(7, 7, 2, 1, '#ffd23a') + rect(3, 8, 10, 9, b) + rect(6, 9, 4, 6, s)
        + rect(3, 10, 2, 4, b) + rect(11, 10, 2, 4, b) + rect(5, 17, 2, 2, '#ffd23a') + rect(9, 17, 2, 2, '#ffd23a');
      break;
    case 'crab':
      shape = rect(2, 6, 3, 3, b) + rect(11, 6, 3, 3, b) + rect(3, 8, 10, 6, b)
        + rect(5, 4, 1, 3, b) + rect(10, 4, 1, 3, b) + rect(4, 3, 2, 2, s) + rect(10, 3, 2, 2, s)
        + rect(6, 10, 1, 1, ink) + rect(9, 10, 1, 1, ink)
        + rect(4, 14, 2, 3, b) + rect(7, 14, 2, 3, b) + rect(10, 14, 2, 3, b);
      break;
    case 'turtle':
      shape = rect(6, 3, 4, 4, b) + rect(7, 4, 1, 1, ink) + rect(9, 4, 1, 1, ink)
        + rect(4, 7, 8, 8, s) + rect(5, 8, 6, 6, '#2ebd6a') + rect(6, 9, 4, 4, '#178a48')
        + rect(3, 15, 2, 2, b) + rect(11, 15, 2, 2, b) + rect(6, 15, 1, 3, b) + rect(9, 15, 1, 3, b);
      break;
    case 'panda':
      shape = rect(3, 3, 3, 3, s) + rect(10, 3, 3, 3, s) + rect(3, 5, 10, 6, b)
        + rect(5, 7, 2, 2, s) + rect(9, 7, 2, 2, s) + rect(6, 7, 1, 1, ink) + rect(9, 7, 1, 1, ink)
        + rect(4, 11, 8, 6, b) + rect(3, 12, 2, 4, s) + rect(11, 12, 2, 4, s)
        + rect(5, 17, 2, 2, s) + rect(9, 17, 2, 2, s);
      break;
    case 'wolf':
      shape = rect(3, 2, 3, 4, b) + rect(10, 2, 3, 4, b) + rect(4, 5, 8, 6, b)
        + rect(6, 7, 1, 1, ink) + rect(9, 7, 1, 1, ink) + rect(6, 9, 4, 2, s) + rect(7, 9, 2, 1, ink)
        + rect(4, 11, 8, 6, b) + rect(6, 13, 4, 2, s) + rect(12, 11, 2, 5, b);
      break;
    case 'octopus':
      shape = rect(3, 3, 10, 8, b) + rect(6, 6, 1, 1, s) + rect(9, 6, 1, 1, s)
        + rect(7, 8, 2, 1, ink) + rect(3, 11, 2, 6, b) + rect(6, 11, 2, 7, b)
        + rect(9, 11, 2, 6, b) + rect(12, 11, 2, 5, b);
      break;
    case 'bee':
      shape = rect(6, 2, 1, 2, s) + rect(9, 2, 1, 2, s) + rect(4, 4, 8, 8, b)
        + rect(4, 6, 8, 2, s) + rect(4, 9, 8, 2, s) + rect(6, 6, 1, 1, ink) + rect(9, 6, 1, 1, ink)
        + rect(2, 6, 2, 3, '#d7e8ff') + rect(12, 6, 2, 3, '#d7e8ff') + rect(6, 12, 1, 4, s) + rect(9, 12, 1, 4, s);
      break;
    case 'dragon':
      shape = rect(4, 2, 2, 3, s) + rect(10, 2, 2, 3, s) + rect(3, 4, 10, 6, b)
        + rect(12, 6, 3, 2, b) + rect(6, 6, 1, 1, ink) + rect(9, 6, 1, 1, ink)
        + rect(1, 8, 3, 3, s) + rect(12, 8, 3, 3, s) + rect(4, 10, 8, 6, b) + rect(12, 12, 2, 4, s);
      break;
    case 'unicorn':
      shape = rect(7, 1, 2, 4, s) + rect(4, 5, 8, 6, b) + rect(3, 6, 2, 4, s) + rect(11, 6, 2, 4, s)
        + rect(6, 7, 1, 1, ink) + rect(9, 7, 1, 1, ink) + rect(7, 9, 2, 1, '#ff8ac4')
        + rect(4, 11, 8, 6, b) + rect(12, 12, 2, 3, s) + rect(5, 17, 2, 2, s) + rect(9, 17, 2, 2, s);
      break;
    default:
      shape = rect(4, 4, 8, 12, b);
  }
  return `<svg class="doll" viewBox="0 0 16 20" shape-rendering="crispEdges" aria-hidden="true">${shadow}${shape}</svg>`;
}

function robotBody(): string {
  return [
    rect(4, 19, 8, 1, '#00000044'),
    rect(7, 0, 2, 1, '#ff4d8d'), rect(7, 1, 1, 2, '#8fa0b8'), rect(8, 1, 1, 2, '#64748c'),
    rect(3, 3, 10, 7, '#c9d6e6'), rect(3, 9, 10, 1, '#8fa0b8'), rect(2, 5, 1, 3, '#64748c'), rect(13, 5, 1, 3, '#64748c'),
    rect(4, 4, 8, 4, '#24183a'), rect(5, 5, 2, 2, '#5df2ff'), rect(9, 5, 2, 2, '#5df2ff'),
    rect(6, 8, 4, 1, '#64748c'),
    rect(4, 10, 8, 6, '#e0486e'), rect(4, 15, 8, 1, '#a82a4c'), rect(3, 11, 1, 3, '#e0486e'), rect(12, 11, 1, 3, '#e0486e'),
    rect(2, 14, 2, 1, '#c9d6e6'), rect(12, 14, 2, 1, '#c9d6e6'),
    rect(6, 11, 4, 3, '#24183a'), rect(7, 12, 2, 1, '#ffd23a'),
    rect(5, 16, 2, 3, '#64748c'), rect(9, 16, 2, 3, '#64748c'), rect(4, 18, 3, 1, '#1a120e'), rect(9, 18, 3, 1, '#1a120e'),
  ].join('');
}

export function dollSvg(id: string): string {
  const pet = PETS.find((entry) => entry.id === id);
  if (pet) return petSvg(pet);
  const found = dollById(id);
  const doll = 'kind' in found ? DOLLS[0]! : found;
  const body = doll.style === 'robot' ? robotBody() : [
    rect(4, 19, 8, 1, '#00000044'),
    rect(5, 15, 2, 4, doll.pants),
    rect(9, 15, 2, 4, doll.pants),
    rect(5, 18, 2, 1, '#1a120e'),
    rect(9, 18, 2, 1, '#1a120e'),
    rect(4, 10, 8, 6, doll.shirt),
    rect(3, 11, 1, 3, doll.shirt),
    rect(12, 11, 1, 3, doll.shirt),
    rect(2, 14, 2, 1, doll.skin),
    rect(12, 14, 2, 1, doll.skin),
    hair(doll),
    rect(5, 5, 6, 6, doll.skin),
    face(doll),
    mark(doll),
  ].join('');
  return `<svg class="doll" viewBox="0 0 16 20" shape-rendering="crispEdges" aria-hidden="true">${body}</svg>`;
}
