-- Restrict platform locales to English, French, and Arabic (remove Spanish)

update public.profiles
set preferred_locale = 'en'
where preferred_locale = 'es';

update public.game_sessions
set locale = 'en'
where locale = 'es';

update public.stroop_flex_attempt_history
set locale = 'en'
where locale = 'es';

alter table public.profiles
  drop constraint if exists profiles_preferred_locale_check;

alter table public.profiles
  add constraint profiles_preferred_locale_check
  check (preferred_locale in ('en', 'fr', 'ar'));

alter table public.stroop_flex_attempt_history
  drop constraint if exists stroop_history_locale_check;

alter table public.stroop_flex_attempt_history
  add constraint stroop_history_locale_check
  check (locale in ('en', 'fr', 'ar'));
