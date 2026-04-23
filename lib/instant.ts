// InstantDB client setup
import { init, tx, id } from '@instantdb/react';

// Initialize InstantDB with schema
const APP_ID = process.env.NEXT_PUBLIC_INSTANT_APP_ID;

if (!APP_ID) {
  // During build time, use a placeholder
  // The actual APP_ID will be available at runtime
  console.warn('NEXT_PUBLIC_INSTANT_APP_ID is not set');
}

// Create InstantDB client
// Schema will be defined in InstantDB dashboard
export const db = init({ appId: APP_ID || 'placeholder' });

// Export commonly used hooks and utilities
export const { useQuery, transact, useAuth } = db;
export { tx, id };
