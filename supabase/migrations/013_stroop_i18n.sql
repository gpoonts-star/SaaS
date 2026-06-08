-- Stroop Flex multilingual: profile locale, history locale, catalog i18n in config JSONB
-- Run after 012_backfill_attempt_history.sql

-- ---------------------------------------------------------------------------
-- User language preference
-- ---------------------------------------------------------------------------
alter table public.profiles
  add column if not exists preferred_locale text not null default 'en';

alter table public.profiles
  drop constraint if exists profiles_preferred_locale_check;

alter table public.profiles
  add constraint profiles_preferred_locale_check
  check (preferred_locale in ('en', 'fr', 'es', 'ar'));

-- ---------------------------------------------------------------------------
-- Record locale on sessions and attempt history (for analytics / audits)
-- ---------------------------------------------------------------------------
alter table public.game_sessions
  add column if not exists locale text;

alter table public.stroop_flex_attempt_history
  add column if not exists locale text not null default 'en';

alter table public.stroop_flex_attempt_history
  drop constraint if exists stroop_history_locale_check;

alter table public.stroop_flex_attempt_history
  add constraint stroop_history_locale_check
  check (locale in ('en', 'fr', 'es', 'ar'));

create index if not exists stroop_history_locale_idx
  on public.stroop_flex_attempt_history (locale, played_at desc);

update public.game_sessions gs
set locale = 'en'
where gs.locale is null
  and exists (
    select 1 from public.games g
    where g.id = gs.game_id and g.slug = 'stroop-flex'
  );

-- ---------------------------------------------------------------------------
-- Stroop Flex game + level translations (merged into config.i18n)
-- ---------------------------------------------------------------------------
update public.games
set
  config = coalesce(config, '{}'::jsonb) || jsonb_build_object(
    'category', 'mind',
    'colorCountDefault', 4,
    'i18n', jsonb_build_object(
      'en', jsonb_build_object(
        'title', 'Stroop Flex',
        'description', 'Train your brain: tap the ink color, not the word. A classic attention challenge.'
      ),
      'fr', jsonb_build_object(
        'title', 'Stroop Flex',
        'description', 'Entraînez votre cerveau : touchez la couleur de l''encre, pas le mot.'
      ),
      'es', jsonb_build_object(
        'title', 'Stroop Flex',
        'description', 'Entrena tu cerebro: toca el color de la tinta, no la palabra.'
      ),
      'ar', jsonb_build_object(
        'title', 'ستروب فليكس',
        'description', 'درّب عقلك: اضغط لون الحبر وليس الكلمة.'
      )
    )
  )
where slug = 'stroop-flex';

do $$
declare
  v_game_id uuid;
  v_i18n jsonb;
begin
  select id into v_game_id from public.games where slug = 'stroop-flex';
  if v_game_id is null then return end if;

  v_i18n := jsonb_build_object(
    '1', jsonb_build_object(
      'en', jsonb_build_object('title','Warm Up','description','Mostly matching word and color — learn the rules.'),
      'fr', jsonb_build_object('title','Échauffement','description','Mot et couleur souvent identiques — apprenez la règle.'),
      'es', jsonb_build_object('title','Calentamiento','description','Palabra y color coinciden — aprende las reglas.'),
      'ar', jsonb_build_object('title','الإحماء','description','الكلمة واللون متطابقان غالباً — تعلّم القواعد.')
    ),
    '2', jsonb_build_object(
      'en', jsonb_build_object('title','First Stretch','description','A few tricky mismatches appear.'),
      'fr', jsonb_build_object('title','Premier défi','description','Quelques pièges apparaissent.'),
      'es', jsonb_build_object('title','Primer reto','description','Aparecen algunas trampas.'),
      'ar', jsonb_build_object('title','التحدي الأول','description','تظهر بعض الفخاخ.')
    ),
    '3', jsonb_build_object(
      'en', jsonb_build_object('title','Focus Flow','description','Half the rounds will try to fool you.'),
      'fr', jsonb_build_object('title','Flux concentré','description','La moitié des manches vous trompent.'),
      'es', jsonb_build_object('title','Flujo focal','description','La mitad de las rondas engañan.'),
      'ar', jsonb_build_object('title','تركيز متدفق','description','نصف الجولات تحاول خداعك.')
    ),
    '4', jsonb_build_object(
      'en', jsonb_build_object('title','Quick Eye','description','Less time per round — stay sharp.'),
      'fr', jsonb_build_object('title','Œil vif','description','Moins de temps — restez vif.'),
      'es', jsonb_build_object('title','Ojo rápido','description','Menos tiempo — mantente alerta.'),
      'ar', jsonb_build_object('title','عين سريعة','description','وقت أقل — ابقَ يقظاً.')
    ),
    '5', jsonb_build_object(
      'en', jsonb_build_object('title','Color Clash','description','More mismatches than matches.'),
      'fr', jsonb_build_object('title','Choc des couleurs','description','Plus de pièges que de matches.'),
      'es', jsonb_build_object('title','Choque de color','description','Más trampas que coincidencias.'),
      'ar', jsonb_build_object('title','صدام الألوان','description','فخاخ أكثر من التطابق.')
    ),
    '6', jsonb_build_object(
      'en', jsonb_build_object('title','Speed Stroop','description','Fast decisions only.'),
      'fr', jsonb_build_object('title','Stroop rapide','description','Décisions rapides uniquement.'),
      'es', jsonb_build_object('title','Stroop veloz','description','Solo decisiones rápidas.'),
      'ar', jsonb_build_object('title','ستروب سريع','description','قرارات سريعة فقط.')
    ),
    '7', jsonb_build_object(
      'en', jsonb_build_object('title','Brain Sprint','description','Six colors in rotation.'),
      'fr', jsonb_build_object('title','Sprint cérébral','description','Six couleurs en rotation.'),
      'es', jsonb_build_object('title','Sprint mental','description','Seis colores en rotación.'),
      'ar', jsonb_build_object('title','سباق الدماغ','description','ستة ألوان بالتناوب.')
    ),
    '8', jsonb_build_object(
      'en', jsonb_build_object('title','Flex Master','description','Most rounds are incongruent.'),
      'fr', jsonb_build_object('title','Maître Flex','description','La plupart des manches sont pièges.'),
      'es', jsonb_build_object('title','Maestro Flex','description','La mayoría de rondas son trampas.'),
      'ar', jsonb_build_object('title','سيد فليكس','description','معظم الجولات فخاخ.')
    ),
    '9', jsonb_build_object(
      'en', jsonb_build_object('title','Elite Mind','description','Near-perfect focus required.'),
      'fr', jsonb_build_object('title','Esprit d''élite','description','Concentration quasi parfaite requise.'),
      'es', jsonb_build_object('title','Mente élite','description','Enfoque casi perfecto.'),
      'ar', jsonb_build_object('title','عقل النخبة','description','تركيز شبه مثالي مطلوب.')
    ),
    '10', jsonb_build_object(
      'en', jsonb_build_object('title','Stroop Legend','description','The ultimate solo challenge.'),
      'fr', jsonb_build_object('title','Légende Stroop','description','Le défi solo ultime.'),
      'es', jsonb_build_object('title','Leyenda Stroop','description','El desafío solo definitivo.'),
      'ar', jsonb_build_object('title','أسطورة ستروب','description','التحدي الفردي الأقصى.')
    )
  );

  update public.game_levels gl
  set config = coalesce(gl.config, '{}'::jsonb) || jsonb_build_object(
    'i18n', v_i18n -> (gl.sort_order::text)
  )
  where gl.game_id = v_game_id;
end $$;
