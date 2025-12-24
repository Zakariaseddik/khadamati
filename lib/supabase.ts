import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://nxopzxwoywhbykqbqrai.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im54b3B6eHdveXdoYnlrcWJxcmFpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjUxNzk3OTQsImV4cCI6MjA4MDc1NTc5NH0.3deo0yVANgZDJg9dRI44FLooLjXXUuPLiHWZlrET70g';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Database = {
  public: {
    Tables: {
      clients: {
        Row: {
          id: string;
          user_id: string;
          nom: string;
          email: string;
          telephone: string;
          adresse: string;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['clients']['Row'], 'id' | 'created_at'>;
        Update: Partial<Database['public']['Tables']['clients']['Insert']>;
      };
      travailleurs: {
        Row: {
          id: string;
          user_id: string;
          nom: string;
          email: string;
          telephone: string;
          adresse: string;
          metier: string;
          description: string;
          tarif: number;
          photo_url: string | null;
          note_moyenne: number;
          nombre_evaluations: number;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['travailleurs']['Row'], 'id' | 'created_at' | 'note_moyenne' | 'nombre_evaluations'>;
        Update: Partial<Database['public']['Tables']['travailleurs']['Insert']>;
      };
      services: {
        Row: {
          id: string;
          client_id: string;
          travailleur_id: string;
          statut: 'en_attente' | 'accepte' | 'termine' | 'annule';
          date: string;
          heure: string;
          description: string;
          note_client: number | null;
          commentaire_client: string | null;
          created_at: string;
        };
        Insert: Omit<Database['public']['Tables']['services']['Row'], 'id' | 'created_at' | 'note_client' | 'commentaire_client'>;
        Update: Partial<Database['public']['Tables']['services']['Insert']>;
      };
      messages: {
        Row: {
          id: string;
          service_id: string;
          sender_type: 'client' | 'travailleur';
          sender_id: string;
          message: string;
          timestamp: string;
        };
        Insert: Omit<Database['public']['Tables']['messages']['Row'], 'id' | 'timestamp'>;
        Update: Partial<Database['public']['Tables']['messages']['Insert']>;
      };
    };
  };
};
