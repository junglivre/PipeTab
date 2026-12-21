/// UI language for strings the helper produces (tray menu, desktop tips).
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Lang {
    En,
    Pt,
    Es,
    Ru,
    Zh,
}

/// One string in every UI language.
pub struct Tr {
    pub en: &'static str,
    pub pt: &'static str,
    pub es: &'static str,
    pub ru: &'static str,
    pub zh: &'static str,
}

impl Lang {
    /// Parses a language tag such as `en`, `pt-BR`, `zh-CN` or `ru_RU.UTF-8`.
    pub fn parse(tag: &str) -> Option<Lang> {
        let base = tag
            .split(|c| c == '-' || c == '_' || c == '.' || c == '@')
            .next()?
            .to_ascii_lowercase();
        match base.as_str() {
            "en" => Some(Lang::En),
            "pt" => Some(Lang::Pt),
            "es" => Some(Lang::Es),
            "ru" => Some(Lang::Ru),
            "zh" => Some(Lang::Zh),
            _ => None,
        }
    }

    /// Language from the session locale (`LANGUAGE`, `LC_ALL`, `LC_MESSAGES`, `LANG`).
    /// Locales without a translation get English.
    pub fn from_env() -> Lang {
        if let Ok(list) = std::env::var("LANGUAGE") {
            if let Some(lang) = list.split(':').find_map(Lang::parse) {
                return lang;
            }
        }
        for var in ["LC_ALL", "LC_MESSAGES", "LANG"] {
            if let Ok(value) = std::env::var(var) {
                if !value.is_empty() {
                    return Lang::parse(&value).unwrap_or(Lang::En);
                }
            }
        }
        Lang::En
    }

    pub fn pick(self, tr: &Tr) -> &'static str {
        match self {
            Lang::En => tr.en,
            Lang::Pt => tr.pt,
            Lang::Es => tr.es,
            Lang::Ru => tr.ru,
            Lang::Zh => tr.zh,
        }
    }
}

#[cfg(test)]
mod tests {
    use super::Lang;

    #[test]
    fn parses_common_tags() {
        assert_eq!(Lang::parse("zh-CN"), Some(Lang::Zh));
        assert_eq!(Lang::parse("zh_TW.UTF-8"), Some(Lang::Zh));
        assert_eq!(Lang::parse("en"), Some(Lang::En));
        assert_eq!(Lang::parse("en_US.UTF-8"), Some(Lang::En));
        assert_eq!(Lang::parse("pt_BR.UTF-8"), Some(Lang::Pt));
        assert_eq!(Lang::parse("pt"), Some(Lang::Pt));
        assert_eq!(Lang::parse("es-ES"), Some(Lang::Es));
        assert_eq!(Lang::parse("ru_RU.UTF-8"), Some(Lang::Ru));
        assert_eq!(Lang::parse("fr_FR.UTF-8"), None);
        assert_eq!(Lang::parse(""), None);
    }
}
