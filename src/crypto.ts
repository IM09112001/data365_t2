const PBKDF2_ITERATIONS = 100_000;

function bufToB64(buf: ArrayBuffer): string {
  return btoa(String.fromCharCode(...new Uint8Array(buf)));
}

function b64ToBuf(b64: string): Uint8Array<ArrayBuffer> {
  return Uint8Array.from(atob(b64), (c) => c.charCodeAt(0)) as Uint8Array<ArrayBuffer>;
}

export function generateSalt(): string {
  return bufToB64(crypto.getRandomValues(new Uint8Array(32)).buffer);
}

async function deriveKey(password: string, salt: Uint8Array<ArrayBuffer>): Promise<CryptoKey> {
  const enc = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    enc.encode(password),
    'PBKDF2',
    false,
    ['deriveKey']
  );
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations: PBKDF2_ITERATIONS, hash: 'SHA-256' },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

export async function encryptVault(plaintext: string, password: string, saltB64: string): Promise<{ iv: string; encrypted: string }> {
  const salt = b64ToBuf(saltB64);
  const key = await deriveKey(password, salt);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const enc = new TextEncoder();
  const ciphertext = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(plaintext));
  return {
    iv: bufToB64(iv.buffer),
    encrypted: bufToB64(ciphertext),
  };
}

export async function decryptVault(encrypted: string, iv: string, password: string, saltB64: string): Promise<string> {
  const salt = b64ToBuf(saltB64);
  const key = await deriveKey(password, salt);
  const decrypted = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: b64ToBuf(iv) },
    key,
    b64ToBuf(encrypted)
  );
  return new TextDecoder().decode(decrypted);
}

export async function verifyPassword(password: string, saltB64: string, iv: string, encrypted: string): Promise<boolean> {
  try {
    await decryptVault(encrypted, iv, password, saltB64);
    return true;
  } catch {
    return false;
  }
}
