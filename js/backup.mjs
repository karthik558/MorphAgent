// Binary envelope: format marker, 16-byte salt, 12-byte nonce, authenticated ciphertext.
const encoder = new TextEncoder();
async function key(password, salt) {
  if (password.length < 12) throw Error('Use a password of at least 12 characters.');
  const material = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({name:'PBKDF2', salt, iterations:600000, hash:'SHA-256'},
    material, {name:'AES-GCM', length:256}, false, ['encrypt','decrypt']);
}
export async function encryptSettings(data, password) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const plain = encoder.encode(JSON.stringify(data));
  if (plain.length > 8 * 1024 * 1024) throw Error('Settings exceed the 8 MB backup limit.');
  const encrypted = await crypto.subtle.encrypt({name:'AES-GCM',iv}, await key(password,salt), plain);
  return new Blob(['MA01', salt, iv, encrypted], {type:'application/octet-stream'});
}
export async function decryptSettings(file, password) {
  if (file.size > 8 * 1024 * 1024 + 48 || file.size < 48 || await file.slice(0,4).text() !== 'MA01') {
    throw Error('Choose a valid MorphAgent encrypted backup.');
  }
  const bytes = new Uint8Array(await file.arrayBuffer());
  const secret = await key(password,bytes.slice(4,20));
  try {
    const plain = await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.slice(20,32)}, secret, bytes.slice(32));
    return JSON.parse(new TextDecoder().decode(plain));
  } catch { throw Error('Incorrect password or damaged backup. No settings changed.'); }
}
