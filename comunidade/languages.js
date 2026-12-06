(() => {
  const copy = {
    pt: {
      language: "Idioma", eyebrow: "Grupo oficial da Jaguaretê Dicas de Foz no WhatsApp", share: "Compartilhar convite pelo WhatsApp",
      intro: "Pensando em visitar as Cataratas? Converse com outros viajantes sobre como dividir seus dias entre Foz do Iguaçu, Puerto Iguazú e Ciudad del Este.",
      action: "Abrir convite no WhatsApp", note: "O convite leva ao mesmo grupo em qualquer idioma. Você decide se quer entrar ao abrir o WhatsApp."
    },
    en: {
      language: "Language", eyebrow: "Jaguaretê Dicas de Foz’s official WhatsApp group", share: "Share the invitation on WhatsApp",
      intro: "Planning a trip to Iguazu Falls? Swap ideas with other travelers about how to split your time between Foz do Iguaçu, Puerto Iguazú and Ciudad del Este.",
      action: "Open WhatsApp invitation", note: "The invitation leads to the same group in every language. You decide whether to join once you open WhatsApp."
    },
    es: {
      language: "Idioma", eyebrow: "Grupo oficial de Jaguaretê Dicas de Foz en WhatsApp", share: "Compartir la invitación por WhatsApp",
      intro: "¿Vas a visitar las Cataratas del Iguazú? Conversa con otros viajeros sobre cómo repartir tus días entre Foz do Iguaçu, Puerto Iguazú y Ciudad del Este.",
      action: "Abrir invitación en WhatsApp", note: "La invitación lleva al mismo grupo en todos los idiomas. Al abrir WhatsApp, tú decides si quieres unirte."
    },
    fr: {
      language: "Langue", eyebrow: "Groupe WhatsApp officiel de Jaguaretê Dicas de Foz", share: "Partager l’invitation sur WhatsApp",
      intro: "Vous préparez un voyage aux chutes d’Iguazú ? Échangez avec d’autres voyageurs pour savoir comment répartir votre séjour entre Foz do Iguaçu, Puerto Iguazú et Ciudad del Este.",
      action: "Ouvrir l’invitation dans WhatsApp", note: "Quelle que soit la langue de cette page, l’invitation mène au même groupe. Une fois dans WhatsApp, vous décidez si vous souhaitez le rejoindre."
    },
    de: {
      language: "Sprache", eyebrow: "Die offizielle WhatsApp-Gruppe von Jaguaretê Dicas de Foz", share: "Einladung über WhatsApp teilen",
      intro: "Du planst eine Reise zu den Iguazú-Wasserfällen? Tausche dich mit anderen Reisenden darüber aus, wie du deine Zeit auf Foz do Iguaçu, Puerto Iguazú und Ciudad del Este verteilen kannst.",
      action: "Einladung in WhatsApp öffnen", note: "Die Einladung führt in jeder Sprache zur selben Gruppe. In WhatsApp entscheidest du, ob du beitreten möchtest."
    },
    it: {
      language: "Lingua", eyebrow: "Gruppo WhatsApp ufficiale di Jaguaretê Dicas de Foz", share: "Condividi l’invito su WhatsApp",
      intro: "Stai organizzando un viaggio alle cascate dell’Iguazú? Confrontati con altri viaggiatori su come dividere le tue giornate tra Foz do Iguaçu, Puerto Iguazú e Ciudad del Este.",
      action: "Apri l’invito su WhatsApp", note: "L’invito porta allo stesso gruppo in tutte le lingue. Una volta aperto WhatsApp, decidi tu se entrare."
    },
    zh: {
      language: "语言", eyebrow: "Jaguaretê Dicas de Foz 官方 WhatsApp 群组", share: "通过 WhatsApp 分享邀请",
      intro: "打算去伊瓜苏瀑布吗？和其他旅行者聊聊，看看怎样安排在巴西伊瓜苏市（Foz do Iguaçu）、阿根廷伊瓜苏港（Puerto Iguazú）和巴拉圭东方市（Ciudad del Este）的行程。",
      action: "在 WhatsApp 中打开邀请", note: "无论选择哪种语言，邀请都会指向同一个群组。打开 WhatsApp 后，你可以自行决定是否加入。"
    },
    ja: {
      language: "言語", eyebrow: "Jaguaretê Dicas de Foz 公式 WhatsApp グループ", share: "WhatsAppで招待をシェア",
      intro: "イグアスの滝への旅行を計画中ですか？ フォス・ド・イグアス、プエルト・イグアス、シウダー・デル・エステの3都市をどう巡るか、ほかの旅行者と情報交換してみましょう。",
      action: "WhatsAppで招待を開く", note: "どの言語を選んでも、招待先は同じグループです。参加するかどうかは、WhatsAppを開いてから決められます。"
    },
    ko: {
      language: "언어", eyebrow: "Jaguaretê Dicas de Foz 공식 WhatsApp 그룹", share: "WhatsApp으로 초대장 공유하기",
      intro: "이구아수 폭포 여행을 준비하고 계신가요? 포스두이구아수, 푸에르토이과수, 시우다드델에스테에서 각각 며칠을 보낼지 다른 여행자들과 이야기를 나눠 보세요.",
      action: "WhatsApp에서 초대장 열기", note: "어떤 언어를 선택해도 같은 그룹으로 연결됩니다. WhatsApp을 연 뒤 참여 여부를 직접 결정할 수 있습니다."
    },
    ru: {
      language: "Язык", eyebrow: "Официальная группа Jaguaretê Dicas de Foz в WhatsApp", share: "Поделиться приглашением в WhatsApp",
      intro: "Планируете поездку к водопадам Игуасу? Обсудите с другими путешественниками, сколько дней провести в Фос-ду-Игуасу, Пуэрто-Игуасу и Сьюдад-дель-Эсте.",
      action: "Открыть приглашение в WhatsApp", note: "На любом языке приглашение ведёт в одну и ту же группу. Открыв WhatsApp, вы сами решаете, вступать ли в неё."
    },
    gn: {
      language: "Ñe’ẽ", eyebrow: "Jaguaretê Dicas de Foz aty tee WhatsApp-pe", share: "Embohasa pe ñepepirũ WhatsApp rupive",
      intro: "Rehosépa ytu guasúpe? Eñomongeta ambue tapicha ndive Foz do Iguaçu, Puerto Iguazú ha Ciudad del Este rehe.",
      action: "Eipe’a pe ñepepirũ WhatsApp-pe", note: "Opaite ñe’ẽme, pe aty ha’e peteĩnte. Reipe’ávo WhatsApp, nde reiporavo reikétapa pe atýpe."
    }
  };
  const selector = document.querySelector("#language");
  const fields = document.querySelectorAll("[data-i18n]");
  function base(tag) {
    return String(tag || "").toLowerCase().split(/[-_]/)[0];
  }
  function supported(lang) {
    return Object.hasOwn(copy, lang);
  }
  function render(lang) {
    const strings = copy[lang];
    document.documentElement.lang = ({pt: "pt-BR", zh: "zh-Hans"})[lang] || lang;
    document.title = "Foz por Dentro | " + strings.eyebrow;
    document.querySelector('meta[name="description"]').content = strings.intro;
    for (const field of fields) field.textContent = strings[field.dataset.i18n];
    selector.value = lang;
    document.querySelector("#home").href = lang === "ru" ? "/" : "/?lang=" + lang;
    const publicUrl = "https://www.jaguaretedicasdefoz.com.br/comunidade/?lang=" + lang;
    document.querySelector("#share").href = "https://wa.me/?text=" + encodeURIComponent(publicUrl);
  }
  const url = new URL(location.href);
  const requested = base(url.searchParams.get("lang"));
  let saved = "";
  try { saved = base(localStorage.getItem("gio-language")); } catch {}
  const preferred = (navigator.languages || [navigator.language]).map(base).find(supported);
  render([requested, saved, preferred].find(supported) || "pt");
  document.querySelector("#language-picker").hidden = false;
  selector.addEventListener("change", () => {
    const lang = selector.value;
    if (!supported(lang)) return;
    if (lang !== "ru") {
      try { localStorage.setItem("gio-language", lang); } catch {}
    }
    render(lang);
    const current = new URL(location.href);
    current.searchParams.set("lang", lang);
    history.replaceState(null, "", current);
  });
})();
