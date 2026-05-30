import { config } from 'dotenv';
import { join } from 'path';

config({ path: join(__dirname, '..', '..', '..', '.env') });
config({ path: join(process.cwd(), '.env') });
import { runWorker } from './client';

runWorker().catch((err) => {
  console.error('Worker failed:', err);
  process.exit(1);
});
