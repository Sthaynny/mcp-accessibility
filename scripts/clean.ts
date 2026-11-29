import { rmSync } from 'node:fs';

// Remove o build anterior para não publicar arquivos órfãos.
rmSync(new URL('../dist/', import.meta.url), { recursive: true, force: true });
