import { createApp } from './app.js';
import { loadConfig } from './config/env.js';
import { openDatabase } from './db/database.js';
import { createPythonProcessor } from './processing/python-processor.js';
import { createStorage } from './storage/create-storage.js';
import { lanAddresses } from './utils/lan-addresses.js';

const config = loadConfig();
const app = createApp({
  config,
  db: openDatabase(config.databaseFile),
  storage: createStorage(config),
  processor: createPythonProcessor(config),
});

app.listen(config.port, config.host, () => {
  console.log(`Smart Notes berjalan di http://localhost:${config.port}`);
  if (config.host === '0.0.0.0') {
    for (const address of lanAddresses()) {
      console.log(`Dari HP (Wi-Fi yang sama): http://${address}:${config.port}`);
    }
  }
  console.log(`Python processor: ${config.pythonBin}`);
});
