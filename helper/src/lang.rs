/// UI language for strings the helper produces (tray menu, desktop tips).
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Lang {
    En,
    Zh,
}

impl Lang {
    /// Parses a language tag such as `en`, `zh`, `zh-CN` or `zh_CN.UTF-8`.
    pub fn parse(tag: &str) -> Option<Lang> {
        let base = tag
            .split(|c| c == '-' || c == '_' || c == '.' || c == '@')
            .next()?
            .to_ascii_lowercase();
        match base.as_str() {
            "zh" => Some(Lang::Zh),
            "en" => Some(Lang::En),
            _ => None,
        }
    }

    /// Language from the session locale (`LANGUAGE`, `LC_ALL`, `LC_MESSAGES`, `LANG`).
    /// Chinese locales get Chinese; everything else gets English.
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

    pub fn pick(self, en: &'static str, zh: &'static str) -> &'static str {
        match self {
            Lang::En => en,
            Lang::Zh => zh,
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
        assert_eq!(Lang::parse("pt_BR.UTF-8"), None);
        assert_eq!(Lang::parse(""), None);
    }
}
