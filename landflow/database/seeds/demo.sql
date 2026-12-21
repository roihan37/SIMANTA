-- Snapshot lengkap setiap kali status berubah. Semua identitas sintetis.
INSERT INTO work_event
SELECT i, start_time + delay * interval '1 day', lpad(i::text,6,'0'), 'SU-'||i,'SIM-'||i,
 (array['Gunung Tandala','Karsamenak','Cibunigeulis','Bungursari'])[1+i%4],
 case when i%4<2 then 'Kawalu' else 'Bungursari' end,
 4+(i/5)%3, 'Tim '||(1+i%5), 'Petugas '||(1+i%13), label,
 case label when 'Cari GS/SU' then 'Arsip belum ditemukan' when 'Revisi' then 'Periksa batas' else '' end,
 case when label='Cari GS/SU' then start_time+interval '3 days' end
FROM generate_series(1,1800) i
CROSS JOIN LATERAL (select timestamptz '2024-01-01 08:00+07' + ((i*71)%1095)*interval '1 day' as start_time) s
CROSS JOIN (values (0,'Inventarisasi'),(1,'Cari GS/SU'),(3,'Pemetaan'),(5,'QC'),(6,'Revisi'),(8,'QC'),(9,'Integrasi'),(11,'Pengembalian'),(12,'Selesai'),(4,'Belum tuntas')) v(delay,label)
WHERE delay=0 OR (delay=1 AND i%23<>0) OR
(delay=4 AND i%23=1) OR
(i%23>2 AND delay>=3 AND delay<>4 AND (delay<5 OR i%23>3) AND (delay<6 OR i%23>4)
AND (delay<8 OR i%23>5) AND (delay<9 OR i%23>6) AND (delay<11 OR i%23>7) AND (delay<12 OR i%23>8)
AND (delay NOT IN (6,8) OR i%3=0 OR i%23 in (5,6)))
ON CONFLICT DO NOTHING;
