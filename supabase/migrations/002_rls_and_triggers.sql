-- GymOS Triggers and Row Level Security (RLS) Policies

-- 1. Trigger: Auto-create an NFC card for every new manager, trainer, or user profile
CREATE OR REPLACE FUNCTION public.handle_new_profile_nfc()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  new_serial TEXT;
BEGIN
  IF NEW.role IN ('manager', 'trainer', 'user') THEN
    LOOP
      new_serial := 'NFC-' || upper(substr(md5(random()::text || clock_timestamp()::text || NEW.id::text), 1, 8));
      EXIT WHEN NOT EXISTS (SELECT 1 FROM public.nfc_cards WHERE serial_number = new_serial);
    END LOOP;

    INSERT INTO public.nfc_cards (profile_id, serial_number, status)
    VALUES (NEW.id, new_serial, 'active')
    ON CONFLICT (profile_id) DO NOTHING;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_profile_created_nfc ON public.profiles;
CREATE TRIGGER on_profile_created_nfc
  AFTER INSERT ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_profile_nfc();

-- 2. Helper function to get the authenticated user's role without RLS recursion
CREATE OR REPLACE FUNCTION public.get_my_role()
RETURNS public.user_role
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid();
$$;

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.nfc_cards ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attendance_logs ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- PROFILES POLICIES
-- ============================================================================
CREATE POLICY "Super admin full access on profiles"
  ON public.profiles FOR ALL
  USING (public.get_my_role() = 'super_admin')
  WITH CHECK (public.get_my_role() = 'super_admin');

CREATE POLICY "Managers can view manager, trainer, and user profiles"
  ON public.profiles FOR SELECT
  USING (
    public.get_my_role() = 'manager'
    AND role IN ('manager', 'trainer', 'user')
  );

CREATE POLICY "Managers can insert trainer and user profiles"
  ON public.profiles FOR INSERT
  WITH CHECK (
    public.get_my_role() = 'manager'
    AND role IN ('trainer', 'user')
  );

CREATE POLICY "Managers can update trainer and user profiles"
  ON public.profiles FOR UPDATE
  USING (
    public.get_my_role() = 'manager'
    AND role IN ('trainer', 'user')
  )
  WITH CHECK (
    public.get_my_role() = 'manager'
    AND role IN ('trainer', 'user')
  );

CREATE POLICY "Trainers can view own profile and assigned users"
  ON public.profiles FOR SELECT
  USING (
    public.get_my_role() = 'trainer'
    AND (
      id = auth.uid()
      OR EXISTS (
        SELECT 1 FROM public.memberships m
        WHERE m.user_id = profiles.id
          AND m.trainer_id = auth.uid()
      )
    )
  );

CREATE POLICY "Users can view own profile"
  ON public.profiles FOR SELECT
  USING (id = auth.uid());

-- ============================================================================
-- NFC CARDS POLICIES
-- ============================================================================
CREATE POLICY "Super admin full access on nfc_cards"
  ON public.nfc_cards FOR ALL
  USING (public.get_my_role() = 'super_admin')
  WITH CHECK (public.get_my_role() = 'super_admin');

CREATE POLICY "Managers can view nfc_cards"
  ON public.nfc_cards FOR SELECT
  USING (public.get_my_role() = 'manager');

CREATE POLICY "Managers can update trainer and user nfc_cards"
  ON public.nfc_cards FOR UPDATE
  USING (
    public.get_my_role() = 'manager'
    AND EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = nfc_cards.profile_id
        AND p.role IN ('trainer', 'user')
    )
  )
  WITH CHECK (
    public.get_my_role() = 'manager'
    AND EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = nfc_cards.profile_id
        AND p.role IN ('trainer', 'user')
    )
  );

CREATE POLICY "Trainers can view own and assigned users nfc_cards"
  ON public.nfc_cards FOR SELECT
  USING (
    public.get_my_role() = 'trainer'
    AND (
      profile_id = auth.uid()
      OR EXISTS (
        SELECT 1 FROM public.memberships m
        WHERE m.user_id = nfc_cards.profile_id
          AND m.trainer_id = auth.uid()
      )
    )
  );

CREATE POLICY "Users can view own nfc_card"
  ON public.nfc_cards FOR SELECT
  USING (profile_id = auth.uid());

-- ============================================================================
-- PLANS POLICIES
-- ============================================================================
CREATE POLICY "Super admin full access on plans"
  ON public.plans FOR ALL
  USING (public.get_my_role() = 'super_admin')
  WITH CHECK (public.get_my_role() = 'super_admin');

CREATE POLICY "Authenticated users can view active plans"
  ON public.plans FOR SELECT
  USING (auth.uid() IS NOT NULL AND is_active = true);

-- ============================================================================
-- MEMBERSHIPS POLICIES
-- ============================================================================
CREATE POLICY "Super admin full access on memberships"
  ON public.memberships FOR ALL
  USING (public.get_my_role() = 'super_admin')
  WITH CHECK (public.get_my_role() = 'super_admin');

CREATE POLICY "Managers can manage memberships"
  ON public.memberships FOR ALL
  USING (public.get_my_role() = 'manager')
  WITH CHECK (public.get_my_role() = 'manager');

CREATE POLICY "Trainers can view assigned memberships"
  ON public.memberships FOR SELECT
  USING (
    public.get_my_role() = 'trainer'
    AND trainer_id = auth.uid()
  );

CREATE POLICY "Users can view own memberships"
  ON public.memberships FOR SELECT
  USING (user_id = auth.uid());

-- ============================================================================
-- PAYMENTS POLICIES
-- ============================================================================
CREATE POLICY "Super admin full access on payments"
  ON public.payments FOR ALL
  USING (public.get_my_role() = 'super_admin')
  WITH CHECK (public.get_my_role() = 'super_admin');

CREATE POLICY "Managers can view and create payments"
  ON public.payments FOR SELECT
  USING (public.get_my_role() = 'manager');

CREATE POLICY "Managers can insert payments"
  ON public.payments FOR INSERT
  WITH CHECK (public.get_my_role() = 'manager');

CREATE POLICY "Users can view own payments"
  ON public.payments FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.memberships m
      WHERE m.id = payments.membership_id
        AND m.user_id = auth.uid()
    )
  );

-- ============================================================================
-- ATTENDANCE LOGS POLICIES
-- ============================================================================
CREATE POLICY "Super admin full access on attendance_logs"
  ON public.attendance_logs FOR ALL
  USING (public.get_my_role() = 'super_admin')
  WITH CHECK (public.get_my_role() = 'super_admin');

CREATE POLICY "Managers can view all attendance_logs"
  ON public.attendance_logs FOR SELECT
  USING (public.get_my_role() = 'manager');

CREATE POLICY "Trainers can view own and assigned users attendance_logs"
  ON public.attendance_logs FOR SELECT
  USING (
    public.get_my_role() = 'trainer'
    AND (
      profile_id = auth.uid()
      OR EXISTS (
        SELECT 1 FROM public.memberships m
        WHERE m.user_id = attendance_logs.profile_id
          AND m.trainer_id = auth.uid()
      )
    )
  );

CREATE POLICY "Users can view own attendance_logs"
  ON public.attendance_logs FOR SELECT
  USING (profile_id = auth.uid());
