import 'react-native-url-polyfill/auto';
import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';

const supabaseUrl = 'https://hrykfcjnlnchybgkirto.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhyeWtmY2pubG5jaHliZ2tpcnRvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njg1MzYwODUsImV4cCI6MjA4NDExMjA4NX0.hJbT7V-_JwAgXHKibnGJcQGRnmDR3JMLw_BBHKaauJk';

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Supabase configuration missing');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
