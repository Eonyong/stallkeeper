-- 테스트 데이터 전체 삭제
-- Supabase Dashboard > SQL Editor 에서 실행

DELETE FROM reviews      WHERE user_id  IN (SELECT id FROM profiles WHERE email LIKE '%@stallkeeper.test');
DELETE FROM favorites    WHERE user_id  IN (SELECT id FROM profiles WHERE email LIKE '%@stallkeeper.test');
DELETE FROM menu_items   WHERE stall_id IN (SELECT id FROM stalls   WHERE vendor_id IN (SELECT id FROM profiles WHERE email LIKE '%@stallkeeper.test'));
DELETE FROM stalls       WHERE vendor_id IN (SELECT id FROM profiles WHERE email LIKE '%@stallkeeper.test');
DELETE FROM stall_reports WHERE reporter_id IN (SELECT id FROM profiles WHERE email LIKE '%@stallkeeper.test');
DELETE FROM profiles     WHERE email LIKE '%@stallkeeper.test';
DELETE FROM auth.users   WHERE email LIKE '%@stallkeeper.test';
