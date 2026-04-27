-- Migration 003: Add missing UPDATE and DELETE RLS policies for budget_categories
-- Without these, category edits and deletions are silently rejected by Supabase

CREATE POLICY "Users can update own categories" ON budget_categories FOR UPDATE
  USING (budget_id IN (SELECT id FROM budgets WHERE user_id = auth.uid()));

CREATE POLICY "Users can delete own categories" ON budget_categories FOR DELETE
  USING (budget_id IN (SELECT id FROM budgets WHERE user_id = auth.uid()));
