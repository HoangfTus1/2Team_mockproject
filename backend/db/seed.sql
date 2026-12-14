INSERT INTO schools (name) VALUES
  ('Abydos'), ('Gehenna'), ('Trinity'), ('Millennium'),
  ('Hyakkiyako'), ('Red Winter'), ('Valkyrie')
ON CONFLICT (name) DO NOTHING;

INSERT INTO characters (name, school_id, role, weapon_type, attack_type, base_hp, base_attack, move_speed, description)
SELECT v.name, s.id, v.role, v.weapon, v.atk_type, v.hp, v.atk, v.spd, v.descr
FROM (VALUES
  ('Shiroko', 'Abydos',     'Attacker', 'AR', 'Explosive', 900,  70, 4.2, 'Fast, reliable all-rounder. Great for learning the game.'),
  ('Hoshino', 'Abydos',     'Tanker',   'SG', 'Explosive', 1800, 45, 3.0, 'Slow and sturdy shotgunner who holds the front line.'),
  ('Aru',     'Gehenna',    'Attacker', 'SR', 'Mystic',    700,  95, 3.4, 'Long-range damage dealer with low survivability.'),
  ('Iori',    'Gehenna',    'Attacker', 'SG', 'Explosive', 1100, 65, 3.6, 'Close-range burst damage with decent durability.'),
  ('Yuuka',   'Millennium', 'Tanker',   'SMG','Mystic',    1600, 50, 3.4, 'Tough frontliner with steady sustained fire.'),
  ('Aris',    'Millennium', 'Attacker', 'RG', 'Mystic',    800,  110, 2.8, 'Heavy piercing shots, slow movement.'),
  ('Hina',    'Gehenna',    'Attacker', 'MG', 'Explosive', 1000, 80, 3.2, 'Sustained machine-gun suppression against large hordes.'),
  ('Azusa',   'Trinity',    'Attacker', 'SR', 'Explosive', 650,  100, 3.8, 'Glass-cannon sniper who needs space to work.'),
  ('Tsurugi', 'Trinity',    'Attacker', 'SG', 'Explosive', 1400, 70, 3.5, 'Relentless bruiser who heals by dealing damage.'),
  ('Aoba',    'Millennium', 'Attacker', 'SMG','Piercing',  1150, 55, 4.0, 'Fast rusher who dashes through hordes along a rail.'),
  ('Kei',     'Millennium', 'Supporter','HG', 'Mystic',    1300, 60, 3.4, 'Support who creates a field that boosts critical hits.'),
  ('Mika',    'Trinity',    'Attacker', 'SG', 'Mystic',    1200, 75, 3.3, 'Explosive shooter whose special round blasts whole groups.'),
  ('Neru',    'Millennium', 'Attacker', 'SMG','Piercing',  1000, 60, 4.0, 'Rapid-fire gunner who doubles her bullets in overdrive.'),
  ('Momoi',   'Millennium', 'Attacker', 'MG', 'Explosive', 1050, 55, 3.2, 'Locks onto a whole crowd and fires a quick barrage.')
) AS v(name, school, role, weapon, atk_type, hp, atk, spd, descr)
JOIN schools s ON s.name = v.school
ON CONFLICT (name) DO NOTHING;
