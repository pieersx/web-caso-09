import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

export class JsonStore {
  constructor(filePath, seed = []) {
    this.filePath = filePath;
    this.seed = seed;
  }

  async read() {
    await mkdir(path.dirname(this.filePath), { recursive: true });
    try {
      return JSON.parse(await readFile(this.filePath, 'utf8'));
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
      await this.write(this.seed);
      return structuredClone(this.seed);
    }
  }

  async write(records) {
    await mkdir(path.dirname(this.filePath), { recursive: true });
    await writeFile(this.filePath, JSON.stringify(records, null, 2));
  }
}
