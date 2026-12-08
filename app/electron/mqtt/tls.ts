import { X509Certificate } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { createSecureContext } from 'node:tls';
import type { Connection } from '@shared/schema';

interface TlsOptions {
  rejectUnauthorized?: boolean;
  ca?: string[];
  cert?: Buffer;
  key?: Buffer;
}

function readTlsFile(filePath: string, label: string): Buffer {
  try {
    return readFileSync(filePath);
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code;
    throw new Error(`TLS setup: Could not read the ${label}${code ? ` (${code})` : ''}. Choose the file again in Advanced.`);
  }
}

export function loadTlsOptions({ protocol, tls }: Connection): TlsOptions {
  if (protocol !== 'mqtts') return {};

  const { caPath, certPath, keyPath } = tls ?? {};
  if (Boolean(certPath) !== Boolean(keyPath)) {
    throw new Error('TLS setup: Choose both a client certificate and its private key in Advanced.');
  }

  const options: TlsOptions = { rejectUnauthorized: true };
  if (caPath) {
    const ca = readTlsFile(caPath, 'CA certificate').toString('utf8');
    const certificates = ca.match(/-----BEGIN CERTIFICATE-----[\s\S]*?-----END CERTIFICATE-----/g);
    try {
      if (!certificates) throw new Error('No PEM certificates found');
      for (const certificate of certificates) new X509Certificate(certificate);
      options.ca = certificates;
    } catch {
      throw new Error('TLS setup: Choose a valid PEM CA certificate or bundle in Advanced.');
    }
  }
  if (certPath && keyPath) {
    options.cert = readTlsFile(certPath, 'client certificate');
    options.key = readTlsFile(keyPath, 'client private key');
    try {
      createSecureContext(options);
    } catch {
      throw new Error('TLS setup: Choose a valid PEM client certificate and its matching unencrypted private key in Advanced.');
    }
  }
  return options;
}
