-- GymOS Seed Data
-- Seeds: 1 super_admin, 2 managers, 3 trainers, 15 users, 5 plans, memberships, payments, and 30 days of attendance logs.
-- Default demo password for all accounts: Demo@1234

DO $$
DECLARE
  v_password_hash TEXT := crypt('Demo@1234', gen_salt('bf'));

  -- Role UUIDs
  v_admin_id UUID := '00000000-0000-4000-8000-000000000001';

  v_mgr1_id UUID := '00000000-0000-4000-8000-000000000011';
  v_mgr2_id UUID := '00000000-0000-4000-8000-000000000012';

  v_trn1_id UUID := '00000000-0000-4000-8000-000000000021';
  v_trn2_id UUID := '00000000-0000-4000-8000-000000000022';
  v_trn3_id UUID := '00000000-0000-4000-8000-000000000023';

  -- Plan UUIDs
  v_plan_basic UUID := '10000000-0000-4000-8000-000000000001';
  v_plan_pro UUID := '10000000-0000-4000-8000-000000000002';
  v_plan_annual UUID := '10000000-0000-4000-8000-000000000003';
  v_plan_pt_monthly UUID := '10000000-0000-4000-8000-000000000004';
  v_plan_pt_quarter UUID := '10000000-0000-4000-8000-000000000005';

  v_user_ids UUID[] := ARRAY[
    '00000000-0000-4000-8000-000000000101'::UUID,
    '00000000-0000-4000-8000-000000000102'::UUID,
    '00000000-0000-4000-8000-000000000103'::UUID,
    '00000000-0000-4000-8000-000000000104'::UUID,
    '00000000-0000-4000-8000-000000000105'::UUID,
    '00000000-0000-4000-8000-000000000106'::UUID,
    '00000000-0000-4000-8000-000000000107'::UUID,
    '00000000-0000-4000-8000-000000000108'::UUID,
    '00000000-0000-4000-8000-000000000109'::UUID,
    '00000000-0000-4000-8000-000000000110'::UUID,
    '00000000-0000-4000-8000-000000000111'::UUID,
    '00000000-0000-4000-8000-000000000112'::UUID,
    '00000000-0000-4000-8000-000000000113'::UUID,
    '00000000-0000-4000-8000-000000000114'::UUID,
    '00000000-0000-4000-8000-000000000115'::UUID
  ];

  v_user_names TEXT[] := ARRAY[
    'Alex Rivera', 'Jordan Lee', 'Taylor Brooks', 'Morgan Patel', 'Casey Chen',
    'Riley Kim', 'Jamie Ortiz', 'Quinn Murphy', 'Avery Singh', 'Dakota Cruz',
    'Skyler Bennett', 'Cameron Diaz', 'Reese Foster', 'Parker Hayes', 'Drew Campbell'
  ];

  v_user_emails TEXT[] := ARRAY[
    'member@gymos.demo', 'member2@gymos.demo', 'member3@gymos.demo', 'member4@gymos.demo', 'member5@gymos.demo',
    'member6@gymos.demo', 'member7@gymos.demo', 'member8@gymos.demo', 'member9@gymos.demo', 'member10@gymos.demo',
    'member11@gymos.demo', 'member12@gymos.demo', 'member13@gymos.demo', 'member14@gymos.demo', 'member15@gymos.demo'
  ];

  i INT;
  d INT;
  v_mem_id UUID;
  v_plan_id UUID;
  v_trainer_id UUID;
  v_amount NUMERIC(10, 2);
  v_duration INT;
  v_nfc_id UUID;
  v_check_in TIMESTAMPTZ;
  v_check_out TIMESTAMPTZ;
  v_log_date DATE;
  v_signup_ts TIMESTAMPTZ;

BEGIN
  -- Helper inline inserts into auth.users + auth.identities + public.profiles
  -- 1. Super Admin
  INSERT INTO auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change)
  VALUES (v_admin_id, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'admin@gymos.demo', v_password_hash, now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Vikram Rao"}', now() - interval '90 days', now(), '', '', '', '')
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
  VALUES (v_admin_id, v_admin_id, v_admin_id::text, jsonb_build_object('sub', v_admin_id::text, 'email', 'admin@gymos.demo'), 'email', now(), now(), now())
  ON CONFLICT DO NOTHING;

  INSERT INTO public.profiles (id, role, full_name, email, address, phone, whatsapp, instagram, is_active, created_at)
  VALUES (v_admin_id, 'super_admin', 'Vikram Rao', 'admin@gymos.demo', '100 Ironworks Ave, Suite 1', '+1-555-0100', '+1-555-0100', '@vikram.gymos', true, now() - interval '90 days')
  ON CONFLICT (id) DO NOTHING;

  -- 2. Managers
  INSERT INTO auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change)
  VALUES
    (v_mgr1_id, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'manager@gymos.demo', v_password_hash, now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Elena Vance"}', now() - interval '60 days', now(), '', '', '', ''),
    (v_mgr2_id, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'manager2@gymos.demo', v_password_hash, now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Marcus Cole"}', now() - interval '45 days', now(), '', '', '', '')
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
  VALUES
    (v_mgr1_id, v_mgr1_id, v_mgr1_id::text, jsonb_build_object('sub', v_mgr1_id::text, 'email', 'manager@gymos.demo'), 'email', now(), now(), now()),
    (v_mgr2_id, v_mgr2_id, v_mgr2_id::text, jsonb_build_object('sub', v_mgr2_id::text, 'email', 'manager2@gymos.demo'), 'email', now(), now(), now())
  ON CONFLICT DO NOTHING;

  INSERT INTO public.profiles (id, role, full_name, email, address, phone, whatsapp, instagram, is_active, created_at)
  VALUES
    (v_mgr1_id, 'manager', 'Elena Vance', 'manager@gymos.demo', '204 Barbell Blvd', '+1-555-0111', '+1-555-0111', '@elenavance.fit', true, now() - interval '60 days'),
    (v_mgr2_id, 'manager', 'Marcus Cole', 'manager2@gymos.demo', '88 Kettlebell Ct', '+1-555-0112', '+1-555-0112', '@marcuscole_gym', true, now() - interval '45 days')
  ON CONFLICT (id) DO NOTHING;

  -- 3. Trainers
  INSERT INTO auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change)
  VALUES
    (v_trn1_id, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'trainer@gymos.demo', v_password_hash, now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Dante Thorne"}', now() - interval '50 days', now(), '', '', '', ''),
    (v_trn2_id, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'trainer2@gymos.demo', v_password_hash, now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Sofia Alvarez"}', now() - interval '40 days', now(), '', '', '', ''),
    (v_trn3_id, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'trainer3@gymos.demo', v_password_hash, now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Kieran Shaw"}', now() - interval '35 days', now(), '', '', '', '')
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
  VALUES
    (v_trn1_id, v_trn1_id, v_trn1_id::text, jsonb_build_object('sub', v_trn1_id::text, 'email', 'trainer@gymos.demo'), 'email', now(), now(), now()),
    (v_trn2_id, v_trn2_id, v_trn2_id::text, jsonb_build_object('sub', v_trn2_id::text, 'email', 'trainer2@gymos.demo'), 'email', now(), now(), now()),
    (v_trn3_id, v_trn3_id, v_trn3_id::text, jsonb_build_object('sub', v_trn3_id::text, 'email', 'trainer3@gymos.demo'), 'email', now(), now(), now())
  ON CONFLICT DO NOTHING;

  INSERT INTO public.profiles (id, role, full_name, email, address, phone, whatsapp, instagram, is_active, created_at)
  VALUES
    (v_trn1_id, 'trainer', 'Dante Thorne', 'trainer@gymos.demo', '12 Squat Rack Ln', '+1-555-0201', '+1-555-0201', '@dante_lifts', true, now() - interval '50 days'),
    (v_trn2_id, 'trainer', 'Sofia Alvarez', 'trainer2@gymos.demo', '45 Cardio Way', '+1-555-0202', '+1-555-0202', '@sofia.athletics', true, now() - interval '40 days'),
    (v_trn3_id, 'trainer', 'Kieran Shaw', 'trainer3@gymos.demo', '79 Deadlift Dr', '+1-555-0203', '+1-555-0203', '@kieran_strength', true, now() - interval '35 days')
  ON CONFLICT (id) DO NOTHING;

  -- 4. Plans (5 plans: 3 self-guided, 2 with trainer)
  INSERT INTO public.plans (id, name, price, duration_days, description, includes_trainer, is_active)
  VALUES
    (v_plan_basic, 'Open Gym Monthly', 49.00, 30, 'Full access to gym floor, free weights, and cardio equipment.', false, true),
    (v_plan_pro, 'All-Access Quarterly', 129.00, 90, '90-day floor access plus sauna, recovery lounge, and group classes.', false, true),
    (v_plan_annual, 'Iron Annual Pass', 449.00, 365, 'Full year of unlimited facility access with priority locker rental.', false, true),
    (v_plan_pt_monthly, '1-on-1 Coaching Monthly', 179.00, 30, 'Dedicated personal trainer, custom programming, and weekly check-ins.', true, true),
    (v_plan_pt_quarter, 'Elite Transformation (90D)', 479.00, 90, '90-day intensive coaching with body-comp tracking and nutrition guidance.', true, true)
  ON CONFLICT (id) DO NOTHING;

  -- 5. 15 Members (Users), Memberships, and Payments
  FOR i IN 1..15 LOOP
    v_signup_ts := now() - ((32 - i * 2) || ' days')::interval;

    INSERT INTO auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change)
    VALUES (
      v_user_ids[i],
      '00000000-0000-0000-0000-000000000000',
      'authenticated',
      'authenticated',
      v_user_emails[i],
      v_password_hash,
      now(),
      '{"provider":"email","providers":["email"]}',
      jsonb_build_object('full_name', v_user_names[i]),
      v_signup_ts,
      now(),
      '', '', '', ''
    )
    ON CONFLICT (id) DO NOTHING;

    INSERT INTO auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
    VALUES (
      v_user_ids[i],
      v_user_ids[i],
      v_user_ids[i]::text,
      jsonb_build_object('sub', v_user_ids[i]::text, 'email', v_user_emails[i]),
      'email',
      now(),
      v_signup_ts,
      now()
    )
    ON CONFLICT DO NOTHING;

    INSERT INTO public.profiles (id, role, full_name, email, address, phone, whatsapp, instagram, is_active, created_at)
    VALUES (
      v_user_ids[i],
      'user',
      v_user_names[i],
      v_user_emails[i],
      (100 + i * 7)::text || ' Fitness St, Apt ' || i::text,
      '+1-555-03' || lpad(i::text, 2, '0'),
      '+1-555-03' || lpad(i::text, 2, '0'),
      '@' || lower(replace(v_user_names[i], ' ', '_')),
      true,
      v_signup_ts
    )
    ON CONFLICT (id) DO NOTHING;

    -- Assign plans & trainers (9 members with trainers, 6 self-guided)
    IF i <= 3 THEN
      v_plan_id := v_plan_pt_monthly; v_amount := 179.00; v_duration := 30; v_trainer_id := v_trn1_id;
    ELSIF i <= 6 THEN
      v_plan_id := v_plan_pt_quarter; v_amount := 479.00; v_duration := 90; v_trainer_id := v_trn2_id;
    ELSIF i <= 9 THEN
      v_plan_id := v_plan_pt_monthly; v_amount := 179.00; v_duration := 30; v_trainer_id := v_trn3_id;
    ELSIF i <= 11 THEN
      v_plan_id := v_plan_basic; v_amount := 49.00; v_duration := 30; v_trainer_id := NULL;
    ELSIF i <= 13 THEN
      v_plan_id := v_plan_pro; v_amount := 129.00; v_duration := 90; v_trainer_id := NULL;
    ELSE
      v_plan_id := v_plan_annual; v_amount := 449.00; v_duration := 365; v_trainer_id := NULL;
    END IF;

    v_mem_id := ('20000000-0000-4000-8000-0000000001' || lpad(i::text, 2, '0'))::UUID;

    INSERT INTO public.memberships (id, user_id, plan_id, trainer_id, start_date, end_date, status, created_at)
    VALUES (
      v_mem_id,
      v_user_ids[i],
      v_plan_id,
      v_trainer_id,
      v_signup_ts::date,
      (v_signup_ts::date + v_duration),
      'active',
      v_signup_ts
    )
    ON CONFLICT (id) DO NOTHING;

    INSERT INTO public.payments (id, membership_id, method, amount, status, created_at)
    VALUES (
      ('30000000-0000-4000-8000-0000000001' || lpad(i::text, 2, '0'))::UUID,
      v_mem_id,
      CASE WHEN i % 3 = 0 THEN 'cash'::public.payment_method ELSE 'card'::public.payment_method END,
      v_amount,
      'succeeded',
      v_signup_ts
    )
    ON CONFLICT (id) DO NOTHING;
  END LOOP;

  -- Suspend 2 member NFC cards for realistic demo state (member14 & member15)
  UPDATE public.nfc_cards
  SET status = 'suspended'
  WHERE profile_id IN (v_user_ids[14], v_user_ids[15]);

  -- 6. 30 Days of Realistic Attendance Data (managers, trainers, and members)
  -- Only seed if attendance_logs is currently empty
  IF NOT EXISTS (SELECT 1 FROM public.attendance_logs LIMIT 1) THEN
    -- Attendance for Managers & Trainers (most weekdays + today)
    FOR v_nfc_id, i IN
      SELECT c.id, row_number() OVER ()
      FROM public.nfc_cards c
      JOIN public.profiles p ON p.id = c.profile_id
      WHERE p.role IN ('manager', 'trainer')
    LOOP
      FOR d IN 0..29 LOOP
        v_log_date := CURRENT_DATE - d;
        IF extract(dow FROM v_log_date) NOT IN (0) AND (d + i) % 5 <> 0 THEN
          v_check_in := (v_log_date::timestamp + interval '7 hours' + ((i * 15 + (d % 3) * 10) || ' minutes')::interval) AT TIME ZONE 'UTC';
          IF d = 0 AND i % 2 = 1 THEN
            v_check_out := NULL; -- Still checked in today
          ELSE
            v_check_out := v_check_in + interval '8 hours';
          END IF;

          INSERT INTO public.attendance_logs (profile_id, nfc_id, check_in, check_out, date)
          SELECT profile_id, id, v_check_in, v_check_out, v_log_date
          FROM public.nfc_cards WHERE id = v_nfc_id;
        END IF;
      END LOOP;
    END LOOP;

    -- Attendance for 15 Members
    FOR i IN 1..15 LOOP
      SELECT id INTO v_nfc_id FROM public.nfc_cards WHERE profile_id = v_user_ids[i];
      FOR d IN 0..29 LOOP
        v_log_date := CURRENT_DATE - d;
        -- Skip suspended cards on recent days, and vary frequency per member
        IF NOT (i >= 14 AND d < 5) AND ((d + i) % 2 = 0 OR (d + i) % 3 = 0) THEN
          v_check_in := (v_log_date::timestamp + interval '6 hours' + (((i * 23 + d * 7) % 720) || ' minutes')::interval) AT TIME ZONE 'UTC';
          IF d = 0 AND i IN (1, 2, 4, 7) THEN
            v_check_out := NULL; -- Active gym session right now
          ELSE
            v_check_out := v_check_in + interval '75 minutes' + (((i + d) % 30) || ' minutes')::interval;
          END IF;

          INSERT INTO public.attendance_logs (profile_id, nfc_id, check_in, check_out, date)
          VALUES (v_user_ids[i], v_nfc_id, v_check_in, v_check_out, v_log_date);
        END IF;
      END LOOP;
    END LOOP;
  END IF;
END $$;
