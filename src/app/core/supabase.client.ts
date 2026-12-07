import { createClient } from '@supabase/supabase-js';

import { environment } from '../../environments/environment';

/**
 * The publishable key is safe in the browser: every table is protected by
 * Row Level Security and the app only talks to the database through the
 * security-definer functions (login, content, questions, submit, results).
 */
export const supabase = createClient(environment.supabaseUrl, environment.supabaseKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});
