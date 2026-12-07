import { Globe, MapPin, Monitor, Moon, Sun } from 'lucide-react';
import type { TranslationDictionary } from '../i18n/translations';
import type { Language, ThemeMode } from '../types';

interface HeaderProps {
  lang: Language;
  onLangChange: (lang: Language) => void;
  theme: ThemeMode;
  onThemeChange: (theme: ThemeMode) => void;
  t: TranslationDictionary;
}

export function Header({
  lang,
  onLangChange,
  theme,
  onThemeChange,
  t,
}: HeaderProps) {
  const themeOptions: { value: ThemeMode; label: string; Icon: typeof Monitor }[] = [
    { value: 'system', label: t.themeSystem, Icon: Monitor },
    { value: 'light', label: t.themeLight, Icon: Sun },
    { value: 'dark', label: t.themeDark, Icon: Moon },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-950/85">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-sm shadow-emerald-500/25">
            <MapPin className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-base font-semibold tracking-tight text-slate-900 sm:text-lg dark:text-slate-50">
              {t.appName}
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t.appSubtitle}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Language Switcher (EN / KM) */}
          <div
            className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-100 p-0.5 dark:border-slate-800 dark:bg-slate-900"
            role="group"
            aria-label={t.languageLabel}
          >
            <span className="hidden items-center px-2 text-slate-400 sm:inline-flex dark:text-slate-500">
              <Globe className="h-3.5 w-3.5" />
            </span>
            <button
              type="button"
              onClick={() => onLangChange('en')}
              aria-pressed={lang === 'en'}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                lang === 'en'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-slate-50'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => onLangChange('km')}
              aria-pressed={lang === 'km'}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                lang === 'km'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-slate-50'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
              }`}
            >
              ខ្មែរ
            </button>
          </div>

          {/* Theme Switcher (System / Light / Dark) */}
          <div
            className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-100 p-0.5 dark:border-slate-800 dark:bg-slate-900"
            role="group"
            aria-label={t.themeLabel}
          >
            {themeOptions.map(({ value, label, Icon }) => {
              const active = theme === value;
              return (
                <button
                  key={value}
                  type="button"
                  onClick={() => onThemeChange(value)}
                  aria-pressed={active}
                  title={label}
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                    active
                      ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-slate-50'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">{label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </header>
  );
}
