/* ==========================================================================
   SITE FOR YOU. — Partnership Page (/partner/) Behavior
   Calculator, Ecosystem Diagram, Timeline, FAQ, and Partnership Form
   ========================================================================== */
(function () {
  "use strict";

  var cfg = window.SITE_CONFIG || {};
  var pCfg = cfg.partnership || {};
  var calcCfg = pCfg.calculator || {
    minProjectValue: 300,
    maxProjectValue: 5000,
    stepProjectValue: 50,
    defaultProjectValue: 1000,
    minCommission: 5,
    maxCommission: 20,
    stepCommission: 1,
    defaultCommission: 10,
    minProjects: 1,
    maxProjects: 5,
    stepProjects: 1,
    defaultProjects: 1
  };
  var formCfg = pCfg.form || {
    identifier: "partnership-inquiry",
    subjectPrefix: "[Site For You] Neue Partnerschaftsanfrage"
  };

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  function tr(key, fallback, vars) {
    if (window.SFY_I18N && window.SFY_I18N.t) return window.SFY_I18N.t(key, vars);
    return fallback !== undefined ? fallback : key;
  }

  /* ---------- 1. Header & Sticky Contact Metrics ---------- */
  var header = $("#header");
  var hero = $(".hero");
  var contactSection = $("#partner-kontakt");
  var contactSticky = $("#contact-sticky");
  var veil = $("#depth-veil");
  var veilTimer = 0;

  function syncStickyMetrics() {
    var vw = window.innerWidth || document.documentElement.clientWidth || 1280;
    var vh = window.innerHeight || document.documentElement.clientHeight || 800;
    var hh = header ? Math.round(header.getBoundingClientRect().height || header.offsetHeight || (vw >= 720 ? 76 : 64)) : (vw >= 720 ? 76 : 64);
    document.documentElement.style.setProperty("--header-h", hh + "px");

    if (!contactSticky) return;
    if (vw < 900) {
      contactSticky.classList.remove("is-sticky-disabled");
      document.documentElement.style.removeProperty("--contact-sticky-top");
      return;
    }
    var idealPad = Math.round(Math.max(18, Math.min(40, vh * 0.04)));
    var stickyTop = hh + idealPad;
    var stickyH = contactSticky.offsetHeight || 0;
    var bottomMargin = 20;
    if (stickyTop + stickyH + bottomMargin > vh) {
      stickyTop = Math.max(hh + 12, vh - stickyH - bottomMargin);
    }
    contactSticky.classList.toggle("is-sticky-disabled", (hh + 12 + stickyH + 12) > vh);
    document.documentElement.style.setProperty("--contact-sticky-top", stickyTop + "px");
  }

  function onScrollHeader() {
    var y = window.scrollY;
    var hh = header ? header.offsetHeight : 64;
    var pastHero = hero ? y > hero.offsetHeight - hh - 4 : y > 40;
    var inDarkContact = false;
    if (contactSection && pastHero) {
      var cr = contactSection.getBoundingClientRect();
      inDarkContact = cr.top <= hh && cr.bottom > hh;
    }
    if (header) {
      header.classList.toggle("is-solid", pastHero && !inDarkContact);
      header.classList.toggle("is-dark-section", inDarkContact);
    }
  }

  window.addEventListener("scroll", onScrollHeader, { passive: true });
  window.addEventListener("resize", function () {
    syncStickyMetrics();
    onScrollHeader();
  });
  syncStickyMetrics();
  onScrollHeader();

  function pulseDepth() {
    if (!veil || reduceMotion) return;
    clearTimeout(veilTimer);
    veil.classList.add("is-active");
    veilTimer = setTimeout(function () { veil.classList.remove("is-active"); }, 520);
  }

  function scrollToSection(el, afterScroll) {
    if (!el) return;
    pulseDepth();
    $$(".reveal", el).forEach(function (r) { r.classList.add("is-in"); });
    var formEl = $("#partner-form");
    if (el.id === "partner-kontakt" && formEl) formEl.classList.add("is-in");

    var hh = header ? header.offsetHeight : 64;
    var curY = window.scrollY || window.pageYOffset || 0;
    var destY = Math.max(0, Math.round(el.getBoundingClientRect().top + curY - hh - 16));
    window.scrollTo({ top: destY, behavior: reduceMotion ? "auto" : "smooth" });
    if (afterScroll) setTimeout(afterScroll, reduceMotion ? 0 : 520);
  }

  $$('a[href^="#"]').forEach(function (a) {
    if (a.hasAttribute("data-select-model")) return;
    a.addEventListener("click", function (ev) {
      var id = a.getAttribute("href");
      if (!id || id === "#") return;
      var target = $(id);
      if (!target) return;
      ev.preventDefault();
      scrollToSection(target);
    });
  });

  /* ---------- 2. Reveal Animations ---------- */
  var reveals = $$(".reveal");
  var partnerForm = $("#partner-form");
  if (partnerForm) {
    $$("#partner-form > fieldset, #partner-form > .field, #partner-form > .p-calc-opt, #partner-form > .form__submit").forEach(function (el, idx) {
      el.classList.add("seq-item");
      el.style.setProperty("--d", (idx * 45) + "ms");
    });
  }

  if ("IntersectionObserver" in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add("is-in");
        } else if (!e.target.contains(document.activeElement)) {
          e.target.classList.remove("is-in");
        }
      });
    }, { threshold: 0, rootMargin: "0px" });
    reveals.forEach(function (el) { io.observe(el); });
    if (partnerForm) io.observe(partnerForm);

    if (hero) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (!e.isIntersecting) {
            hero.classList.add("is-reset");
          } else if (hero.classList.contains("is-reset")) {
            void hero.offsetWidth;
            hero.classList.remove("is-reset");
          }
        });
      }, { threshold: 0 }).observe(hero);
    }
  } else {
    reveals.forEach(function (el) { el.classList.add("is-in"); });
    if (partnerForm) partnerForm.classList.add("is-in");
  }

  /* ---------- 3. Hero Interactive Ecosystem Diagram ---------- */
  (function initEcosystem() {
    var eco = $("#eco-diagram");
    var hint = $("#eco-hint");
    if (!eco || !hint) return;

    var nodes = $$(".eco__node", eco);
    var activeNode = null;
    var pinnedNode = null;
    var hintKeys = {
      partner: "partner.hero.hintPartner",
      studio: "partner.hero.hintStudio",
      client: "partner.hero.hintClient"
    };

    function setFocus(key) {
      activeNode = key;
      eco.classList.remove("has-focus-partner", "has-focus-studio", "has-focus-client");
      nodes.forEach(function (n) {
        var match = n.getAttribute("data-node") === key;
        n.classList.toggle("is-active", match);
        n.setAttribute("aria-pressed", (n.getAttribute("data-node") === pinnedNode) ? "true" : "false");
      });
      if (key && hintKeys[key]) {
        eco.classList.add("has-focus-" + key);
        hint.textContent = tr(hintKeys[key], hint.textContent);
      } else {
        hint.textContent = tr("partner.hero.hintDefault", hint.textContent);
      }
    }

    nodes.forEach(function (btn) {
      var key = btn.getAttribute("data-node");
      btn.addEventListener("mouseenter", function () { setFocus(key); });
      btn.addEventListener("focus", function () { setFocus(key); });
      btn.addEventListener("click", function () {
        pinnedNode = (pinnedNode === key) ? null : key;
        setFocus(pinnedNode);
      });
    });

    eco.addEventListener("mouseleave", function () {
      if (!eco.contains(document.activeElement)) setFocus(pinnedNode);
    });
    eco.addEventListener("focusout", function (ev) {
      if (!eco.contains(ev.relatedTarget)) setFocus(pinnedNode);
    });

    if (window.SFY_I18N && window.SFY_I18N.onChange) {
      window.SFY_I18N.onChange(function () {
        setFocus(activeNode || pinnedNode);
      });
    }
  })();

  /* ---------- 4. Timeline Scroll Progress ---------- */
  (function initTimeline() {
    var tl = $("#timeline");
    var bar = $("#timeline-progress");
    if (!tl || !bar) return;
    var steps = $$(".timeline__step", tl);

    function updateTimeline() {
      if (reduceMotion) {
        bar.style.setProperty("--tl-progress", "100%");
        steps.forEach(function (s) { s.classList.add("is-active"); });
        return;
      }
      var rect = tl.getBoundingClientRect();
      var vh = window.innerHeight || 800;
      var start = vh * 0.82;
      var end = vh * 0.28;
      var ratio = (start - rect.top) / Math.max(1, (rect.height + start - end));
      var clamped = Math.max(0.15, Math.min(1, ratio));
      bar.style.setProperty("--tl-progress", Math.round(clamped * 100) + "%");

      var activeCount = Math.max(1, Math.min(steps.length, Math.ceil(clamped * steps.length)));
      steps.forEach(function (s, idx) {
        s.classList.toggle("is-active", idx < activeCount);
      });
    }

    window.addEventListener("scroll", updateTimeline, { passive: true });
    window.addEventListener("resize", updateTimeline);
    updateTimeline();
  })();

  /* ---------- 5. Interactive Commission Calculator ---------- */
  var calcState = {
    projectValue: calcCfg.defaultProjectValue,
    commissionPct: calcCfg.defaultCommission,
    projectsCount: calcCfg.defaultProjects
  };

  var LOCALE_MAP = {
    "de": "de-AT",
    "en": "en-IE",
    "uk": "uk-UA",
    "tr": "tr-TR",
    "it": "it-IT",
    "zh-Hans": "zh-CN",
    "ar": "ar-AE"
  };

  function getActiveLocale() {
    var lang = (window.SFY_I18N && window.SFY_I18N.getLang) ? window.SFY_I18N.getLang() : "de";
    return LOCALE_MAP[lang] || "de-AT";
  }

  function formatEur(amount) {
    var safe = Number.isFinite(amount) ? amount : 0;
    var hasFraction = Math.abs(safe - Math.round(safe)) > 0.001;
    try {
      return new Intl.NumberFormat(getActiveLocale(), {
        style: "currency",
        currency: "EUR",
        minimumFractionDigits: hasFraction ? 2 : 0,
        maximumFractionDigits: hasFraction ? 2 : 0
      }).format(safe);
    } catch (e) {
      return Math.round(safe) + " €";
    }
  }

  function normalizeStepValue(raw, min, max, step, fallback) {
    var num = typeof raw === "number" ? raw : parseFloat(String(raw).replace(",", "."));
    if (!Number.isFinite(num)) return fallback;
    var clamped = Math.min(max, Math.max(min, num));
    var steps = Math.round((clamped - min) / step);
    var snapped = min + steps * step;
    var decimals = (String(step).split(".")[1] || "").length;
    snapped = Number(snapped.toFixed(decimals));
    return Math.min(max, Math.max(min, snapped));
  }

  function setRangeVisual(rangeEl, val, min, max) {
    if (!rangeEl) return;
    var pct = ((val - min) / Math.max(1, max - min)) * 100;
    rangeEl.style.setProperty("--range-pct", pct.toFixed(1) + "%");
  }

  var pNumEl = $("#calc-project-num");
  var pRangeEl = $("#calc-project-range");
  var cNumEl = $("#calc-comm-num");
  var cRangeEl = $("#calc-comm-range");
  var nNumEl = $("#calc-count-num");
  var nRangeEl = $("#calc-count-range");
  var minusBtn = $("#calc-count-minus");
  var plusBtn = $("#calc-count-plus");
  var outProjectEl = $("#calc-out-project");
  var outMonthlyEl = $("#calc-out-monthly");
  var outAnnualEl = $("#calc-out-annual");
  var barPartnerEl = $("#calc-bar-partner");
  var barPctEl = $("#calc-bar-pct");
  var resetBtn = $("#calc-reset");
  var calcPreviewEl = $("#p-calc-preview");

  /* Sync HTML attributes & bounds from central config.js */
  function syncCalcAttributes() {
    var pairs = [
      [pNumEl, pRangeEl, calcCfg.minProjectValue, calcCfg.maxProjectValue, calcCfg.stepProjectValue],
      [cNumEl, cRangeEl, calcCfg.minCommission, calcCfg.maxCommission, calcCfg.stepCommission],
      [nNumEl, nRangeEl, calcCfg.minProjects, calcCfg.maxProjects, calcCfg.stepProjects]
    ];
    pairs.forEach(function (item) {
      for (var i = 0; i < 2; i++) {
        if (!item[i]) continue;
        item[i].setAttribute("min", String(item[2]));
        item[i].setAttribute("max", String(item[3]));
        item[i].setAttribute("step", String(item[4]));
      }
    });
    var bPmin = $("#calc-bound-pmin");
    var bPmax = $("#calc-bound-pmax");
    var bNmin = $("#calc-bound-nmin");
    var bNmax = $("#calc-bound-nmax");
    if (bPmin) bPmin.textContent = formatEur(calcCfg.minProjectValue);
    if (bPmax) bPmax.textContent = formatEur(calcCfg.maxProjectValue);
    if (bNmin) bNmin.textContent = String(calcCfg.minProjects);
    if (bNmax) bNmax.textContent = String(calcCfg.maxProjects);
  }

  var displayed = { perProject: 100, monthly: 100, annual: 1200 };
  var animFrame = 0;

  function computeCalc() {
    var perProject = Math.round(calcState.projectValue * calcState.commissionPct) / 100;
    var monthly = Math.round(perProject * calcState.projectsCount * 100) / 100;
    var annual = Math.round(monthly * 12 * 100) / 100;
    return { perProject: perProject, monthly: monthly, annual: annual };
  }

  function renderOutputs(vals) {
    if (outProjectEl) outProjectEl.textContent = formatEur(vals.perProject);
    if (outMonthlyEl) outMonthlyEl.textContent = formatEur(vals.monthly);
    if (outAnnualEl) outAnnualEl.textContent = formatEur(vals.annual);
  }

  function updateCalculator(animate, skipNumInput) {
    if (!skipNumInput) {
      if (pNumEl) pNumEl.value = calcState.projectValue;
      if (cNumEl) cNumEl.value = calcState.commissionPct;
      if (nNumEl) nNumEl.value = calcState.projectsCount;
    }
    if (pRangeEl) {
      pRangeEl.value = calcState.projectValue;
      setRangeVisual(pRangeEl, calcState.projectValue, calcCfg.minProjectValue, calcCfg.maxProjectValue);
    }
    if (cRangeEl) {
      cRangeEl.value = calcState.commissionPct;
      setRangeVisual(cRangeEl, calcState.commissionPct, calcCfg.minCommission, calcCfg.maxCommission);
    }
    if (nRangeEl) {
      nRangeEl.value = calcState.projectsCount;
      setRangeVisual(nRangeEl, calcState.projectsCount, calcCfg.minProjects, calcCfg.maxProjects);
    }

    if (barPartnerEl) barPartnerEl.style.width = calcState.commissionPct + "%";
    if (barPctEl) barPctEl.textContent = calcState.commissionPct + "%";

    var target = computeCalc();

    if (calcPreviewEl) {
      var perMonthTxt = tr("partner.calc.perMonthSuffix", "/ Monat");
      calcPreviewEl.textContent =
        formatEur(calcState.projectValue) + " × " +
        calcState.commissionPct + "% × " +
        calcState.projectsCount + " = " +
        formatEur(target.monthly) + " " + perMonthTxt;
    }

    if (animFrame) cancelAnimationFrame(animFrame);

    if (!animate || reduceMotion) {
      displayed = target;
      renderOutputs(target);
      return;
    }

    var start = {
      perProject: displayed.perProject,
      monthly: displayed.monthly,
      annual: displayed.annual
    };
    var t0 = performance.now();
    var dur = 200;

    function tick(now) {
      var p = Math.min(1, (now - t0) / dur);
      var ease = 1 - Math.pow(1 - p, 3);
      var cur = {
        perProject: start.perProject + (target.perProject - start.perProject) * ease,
        monthly: start.monthly + (target.monthly - start.monthly) * ease,
        annual: start.annual + (target.annual - start.annual) * ease
      };
      renderOutputs(cur);
      if (p < 1) {
        animFrame = requestAnimationFrame(tick);
      } else {
        displayed = target;
        renderOutputs(target);
      }
    }
    animFrame = requestAnimationFrame(tick);
  }

  function bindCalcPair(rangeEl, numEl, key, min, max, step, defVal) {
    if (!rangeEl || !numEl) return;
    rangeEl.addEventListener("input", function () {
      calcState[key] = normalizeStepValue(rangeEl.value, min, max, step, defVal);
      updateCalculator(true, false);
    });
    numEl.addEventListener("input", function () {
      var parsed = parseFloat(String(numEl.value).replace(",", "."));
      if (Number.isFinite(parsed) && parsed >= min && parsed <= max) {
        var snapped = normalizeStepValue(parsed, min, max, step, defVal);
        if (Math.abs(snapped - parsed) < 0.001) {
          calcState[key] = snapped;
          updateCalculator(true, true);
        }
      }
    });
    function commit() {
      calcState[key] = normalizeStepValue(numEl.value, min, max, step, defVal);
      updateCalculator(false, false);
    }
    numEl.addEventListener("blur", commit);
    numEl.addEventListener("keydown", function (ev) {
      if (ev.key === "Enter") {
        ev.preventDefault();
        commit();
      }
    });
  }

  syncCalcAttributes();
  bindCalcPair(pRangeEl, pNumEl, "projectValue", calcCfg.minProjectValue, calcCfg.maxProjectValue, calcCfg.stepProjectValue, calcCfg.defaultProjectValue);
  bindCalcPair(cRangeEl, cNumEl, "commissionPct", calcCfg.minCommission, calcCfg.maxCommission, calcCfg.stepCommission, calcCfg.defaultCommission);
  bindCalcPair(nRangeEl, nNumEl, "projectsCount", calcCfg.minProjects, calcCfg.maxProjects, calcCfg.stepProjects, calcCfg.defaultProjects);

  if (minusBtn) {
    minusBtn.addEventListener("click", function () {
      calcState.projectsCount = normalizeStepValue(calcState.projectsCount - calcCfg.stepProjects, calcCfg.minProjects, calcCfg.maxProjects, calcCfg.stepProjects, calcCfg.defaultProjects);
      updateCalculator(true, false);
    });
  }
  if (plusBtn) {
    plusBtn.addEventListener("click", function () {
      calcState.projectsCount = normalizeStepValue(calcState.projectsCount + calcCfg.stepProjects, calcCfg.minProjects, calcCfg.maxProjects, calcCfg.stepProjects, calcCfg.defaultProjects);
      updateCalculator(true, false);
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener("click", function () {
      calcState.projectValue = calcCfg.defaultProjectValue;
      calcState.commissionPct = calcCfg.defaultCommission;
      calcState.projectsCount = calcCfg.defaultProjects;
      updateCalculator(true, false);
    });
  }

  updateCalculator(false, false);

  /* ---------- 6. Portfolio Project Links from config.js ---------- */
  $$("[data-project-link]").forEach(function (link) {
    var key = link.getAttribute("data-project-link");
    var proj = (cfg.projects || {})[key];
    if (proj && proj.url) {
      link.setAttribute("href", proj.url);
    }
  });

  /* ---------- 7. FAQ Accessible Accordion ---------- */
  (function initFaq() {
    var list = $("#faq-list");
    if (!list) return;
    var btns = $$(".faq-btn", list);

    btns.forEach(function (btn) {
      var panelId = btn.getAttribute("aria-controls");
      var panel = panelId ? document.getElementById(panelId) : null;
      if (!panel) return;

      btn.addEventListener("click", function () {
        var expanded = btn.getAttribute("aria-expanded") === "true";
        var next = !expanded;
        btn.setAttribute("aria-expanded", next ? "true" : "false");

        if (next) {
          panel.removeAttribute("hidden");
          void panel.offsetHeight;
          panel.classList.add("is-open");
        } else {
          panel.classList.remove("is-open");
          if (reduceMotion) {
            panel.setAttribute("hidden", "");
          } else {
            var onEnd = function () {
              if (!panel.classList.contains("is-open")) {
                panel.setAttribute("hidden", "");
              }
              panel.removeEventListener("transitionend", onEnd);
            };
            panel.addEventListener("transitionend", onEnd);
          }
        }
      });
    });
  })();

  /* ---------- 8. Model Selection CTAs -> Form Integration ---------- */
  var modelGroup = $("#p-model-group");
  var modelRadios = $$('input[name="Kooperationsmodell"]', partnerForm);
  var modelErrEl = $("#p-model-err");
  var modelConfirm = $("#p-model-confirm");
  var calcOptWrap = $("#p-calc-opt-wrap");
  var includeCalcInput = $("#p-include-calc");

  function getSelectedModel() {
    for (var i = 0; i < modelRadios.length; i++) {
      if (modelRadios[i].checked) return modelRadios[i].value;
    }
    return "";
  }

  function clearModelError() {
    if (modelGroup) modelGroup.classList.remove("is-invalid");
    if (modelErrEl) {
      modelErrEl.textContent = "";
      modelErrEl.removeAttribute("data-err-key");
    }
  }

  function syncConditionalCalcOption(val) {
    var isReferral = val === "referral";
    if (calcOptWrap) {
      if (isReferral) {
        calcOptWrap.removeAttribute("hidden");
        calcOptWrap.removeAttribute("inert");
      } else {
        calcOptWrap.setAttribute("hidden", "");
        calcOptWrap.setAttribute("inert", "");
      }
    }
    if (includeCalcInput) {
      includeCalcInput.disabled = !isReferral;
      if (!isReferral) includeCalcInput.checked = false;
    }
  }

  function getModelLabel(val) {
    var keyMap = {
      referral: "partner.form.optReferral",
      project: "partner.form.optProject",
      whitelabel: "partner.form.optWhitelabel",
      open: "partner.form.optOpen"
    };
    return keyMap[val] ? tr(keyMap[val], val) : val;
  }

  function showModelConfirmation(val) {
    syncConditionalCalcOption(val);
    if (!modelConfirm) return;
    if (!val) {
      modelConfirm.hidden = true;
      modelConfirm.textContent = "";
      return;
    }
    modelConfirm.textContent = tr("partner.form.modelSelectedNotice", "Ausgewähltes Modell: " + getModelLabel(val), { model: getModelLabel(val) });
    modelConfirm.hidden = false;
  }

  function setSelectedModel(val) {
    modelRadios.forEach(function (r) {
      r.checked = (r.value === val);
    });
    showModelConfirmation(val);
    if (val) clearModelError();
  }

  modelRadios.forEach(function (r) {
    r.addEventListener("change", function () {
      if (!r.checked) return;
      showModelConfirmation(r.value);
      clearModelError();
    });
  });

  syncConditionalCalcOption(getSelectedModel());

  $$("[data-select-model]").forEach(function (cta) {
    cta.addEventListener("click", function (ev) {
      ev.preventDefault();
      var model = cta.getAttribute("data-select-model");
      if (model) {
        setSelectedModel(model);
      }
      /* Avoid opening virtual keyboard on touch devices when scrolling from model CTAs */
      var finePtr = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
      scrollToSection(contactSection, function () {
        if (!finePtr) return;
        var nameInp = $("#p-name");
        if (nameInp && !nameInp.value) nameInp.focus({ preventScroll: true });
      });
    });
  });

  /* ---------- 9. Partnership Contact Form (Formspree AJAX) ---------- */
  var mail = (cfg.email || "").trim();
  var mailFallback = $("#p-mail-fallback");
  var mailLink = $("#p-mail-link");
  if (mail && mailFallback && mailLink) {
    mailLink.href = "mailto:" + mail;
    mailLink.textContent = mail;
    mailFallback.hidden = false;
  }

  var nameInput = $("#p-name");
  var companyInput = $("#p-company");
  var emailInput = $("#p-email");
  var websiteInput = $("#p-website");
  var messageInput = $("#p-message");
  var submitBtn = $("#p-submit");
  var submitLabel = $(".btn__label", submitBtn);
  var statusEl = $("#p-status");
  var busy = false;
  var attemptRef = null;
  var lastStatus = null;
  var emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var endpointRe = /^https:\/\/formspree\.io\/f\/[A-Za-z0-9]+$/;

  function singleLine(s, max) {
    return String(s).replace(/[\u0000-\u001F\u007F-\u009F\u2028\u2029]+/g, " ").replace(/\s+/g, " ").trim().slice(0, max);
  }

  function makeReference() {
    var c = window.crypto;
    if (!c || !c.getRandomValues) return null;
    var b = c.getRandomValues(new Uint8Array(4));
    var hex = Array.prototype.map.call(b, function (x) { return ("0" + x.toString(16)).slice(-2); }).join("").toUpperCase();
    var d = new Date();
    var p = function (n) { return ("0" + n).slice(-2); };
    return "SFY-" + d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + "-" + hex;
  }

  function normalizeUrl(raw) {
    var s = singleLine(raw, 200).replace(/\s/g, "");
    if (!s) return "";
    if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(s)) s = "https://" + s;
    try {
      var u = new URL(s);
      if ((u.protocol !== "http:" && u.protocol !== "https:") || u.hostname.indexOf(".") < 1 || /\.$/.test(u.hostname)) return "";
      return u.href;
    } catch (e) { return ""; }
  }

  function setFieldError(input, msg, errKey) {
    var field = input && input.closest ? input.closest(".field") : null;
    if (!field) return;
    var errEl = $(".err", field);
    if (errEl) {
      errEl.textContent = msg;
      if (msg && errKey) errEl.setAttribute("data-err-key", errKey);
      else errEl.removeAttribute("data-err-key");
    }
    field.classList.toggle("is-invalid", !!msg);
    if (msg) input.setAttribute("aria-invalid", "true");
    else input.removeAttribute("aria-invalid");
  }

  function validateForm() {
    var first = null;
    function bad(input, key, fallback) {
      setFieldError(input, tr(key, fallback), key);
      first = first || input;
    }

    if (!singleLine(nameInput.value, 100)) bad(nameInput, "partner.form.errName", "Bitte geben Sie Ihren Vor- und Nachnamen an.");
    else setFieldError(nameInput, "");

    var em = emailInput.value.trim();
    if (!em) bad(emailInput, "partner.form.errEmailRequired", "Bitte geben Sie Ihre E-Mail-Adresse an.");
    else if (!emailRe.test(em)) bad(emailInput, "partner.form.errEmailInvalid", "Bitte geben Sie eine gültige E-Mail-Adresse ein.");
    else setFieldError(emailInput, "");

    if (websiteInput.value.trim() && !normalizeUrl(websiteInput.value)) {
      bad(websiteInput, "partner.form.errUrlInvalid", "Bitte geben Sie eine gültige Website-Adresse ein.");
    } else setFieldError(websiteInput, "");

    if (!getSelectedModel()) {
      if (modelGroup) modelGroup.classList.add("is-invalid");
      if (modelErrEl) {
        modelErrEl.textContent = tr("partner.form.errModel", "Bitte wählen Sie eine Art der Zusammenarbeit aus.");
        modelErrEl.setAttribute("data-err-key", "partner.form.errModel");
      }
      first = first || modelRadios[0];
    } else {
      clearModelError();
    }

    if (!messageInput.value.trim()) bad(messageInput, "partner.form.errMessage", "Bitte schreiben Sie mir eine kurze Nachricht.");
    else setFieldError(messageInput, "");

    if (first) first.focus();
    return !first;
  }

  [nameInput, emailInput, websiteInput, messageInput].forEach(function (inp) {
    if (!inp) return;
    inp.addEventListener("input", function () {
      var field = inp.closest(".field");
      if (field && field.classList.contains("is-invalid")) setFieldError(inp, "");
    });
  });

  function showStatus(type, titleKey, textKey, withMail, vars, noFocus) {
    lastStatus = { type: type, titleKey: titleKey, textKey: textKey, withMail: withMail, vars: vars };
    statusEl.className = "status is-visible is-" + type;
    statusEl.textContent = "";
    var strong = document.createElement("strong");
    strong.textContent = tr(titleKey, titleKey, vars);
    var span = document.createElement("span");
    span.textContent = tr(textKey, textKey, vars);
    statusEl.appendChild(strong);
    statusEl.appendChild(span);
    if (withMail && mail) {
      span.appendChild(document.createTextNode(tr("partner.form.directMail", " Sie können mir auch direkt schreiben: ")));
      var a = document.createElement("a");
      a.href = "mailto:" + mail;
      a.dir = "ltr";
      a.textContent = mail;
      span.appendChild(a);
      span.appendChild(document.createTextNode("."));
    }
    void statusEl.offsetWidth;
    statusEl.classList.add("is-in");
    if (!noFocus) statusEl.focus({ preventScroll: true });
  }

  function hideStatus() {
    lastStatus = null;
    statusEl.className = "status";
    statusEl.textContent = "";
  }

  function setBusy(on) {
    busy = on;
    submitBtn.disabled = on;
    submitBtn.classList.toggle("is-loading", on);
    if (on) submitBtn.setAttribute("aria-busy", "true");
    else submitBtn.removeAttribute("aria-busy");
    if (submitLabel) {
      submitLabel.textContent = on ? tr("partner.form.submitting", "Wird gesendet") : tr("partner.form.submit", "Unverbindlich Kontakt aufnehmen");
    }
  }

  if (partnerForm) {
    partnerForm.addEventListener("submit", function (ev) {
      ev.preventDefault();
      if (busy) return;
      hideStatus();
      if (!validateForm()) return;

      if (partnerForm.elements._gotcha && partnerForm.elements._gotcha.value) return;

      var endpoint = (cfg.FORMSPREE_ENDPOINT || "").trim();
      if (!endpointRe.test(endpoint)) {
        showStatus("error", "partner.form.statusUnconfiguredTitle", "partner.form.statusUnconfiguredText", true);
        return;
      }

      if (!attemptRef) attemptRef = makeReference();
      if (!attemptRef) {
        showStatus("error", "partner.form.statusNoCryptoTitle", "partner.form.statusNoCryptoText", true);
        return;
      }

      var senderName = singleLine(nameInput.value, 100);
      var companyName = singleLine(companyInput.value, 120);
      var activeLang = (window.SFY_I18N && window.SFY_I18N.getLang) ? window.SFY_I18N.getLang() : "de";
      var activeLangName = (window.SFY_I18N && window.SFY_I18N.getNativeName) ? window.SFY_I18N.getNativeName(activeLang) : "Deutsch";

      var data = new FormData();
      data.set("Form_ID", formCfg.identifier || "partnership-inquiry");
      data.set("Anfragenummer", attemptRef);
      data.set("Name", senderName);
      if (companyName) data.set("Unternehmen", companyName);
      data.set("email", emailInput.value.trim());
      if (websiteInput.value.trim()) data.set("Website", normalizeUrl(websiteInput.value));
      var selectedModel = getSelectedModel();
      data.set("Kooperationsmodell", selectedModel + " (" + getModelLabel(selectedModel) + ")");
      data.set("Nachricht", messageInput.value.trim());

      if (selectedModel === "referral" && includeCalcInput && includeCalcInput.checked) {
        var calcVals = computeCalc();
        data.set(
          "Rechenbeispiel_Orientierung",
          "Unverbindliche Beispielrechnung: Projektwert " + calcState.projectValue + " EUR, " +
          "Beispiel-Provision " + calcState.commissionPct + "%, " +
          calcState.projectsCount + " Projekte/Monat -> " +
          calcVals.perProject + " EUR/Projekt (" + calcVals.monthly + " EUR/Monat)"
        );
      }

      data.set("Sprache", activeLang + " (" + activeLangName + ")");
      data.set("_subject", (formCfg.subjectPrefix || "[Site For You] Neue Partnerschaftsanfrage") + " | " + (companyName || senderName));

      var sentRef = attemptRef;
      var ctrl = "AbortController" in window ? new AbortController() : null;
      var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 20000) : null;
      setBusy(true);

      fetch(endpoint, {
        method: "POST",
        headers: { Accept: "application/json" },
        body: data,
        signal: ctrl ? ctrl.signal : undefined
      }).then(function (res) {
        return res.json().catch(function () { return null; }).then(function (json) {
          if (!res.ok || !json || json.ok !== true || json.errors) {
            throw new Error("Formspree HTTP " + res.status);
          }
        });
      }).then(function () {
        partnerForm.reset();
        showModelConfirmation("");
        attemptRef = null;
        showStatus("success", "partner.form.statusSuccessTitle", "partner.form.statusSuccessText", false, { ref: sentRef });
      }).catch(function () {
        showStatus("error", "partner.form.statusErrorTitle", "partner.form.statusErrorText", true);
      }).then(function () {
        if (timer) clearTimeout(timer);
        setBusy(false);
      });
    });
  }

  /* ---------- 10. Language Change Listener ---------- */
  if (window.SFY_I18N && window.SFY_I18N.onChange) {
    window.SFY_I18N.onChange(function () {
      syncCalcAttributes();
      updateCalculator(false, false);
      syncStickyMetrics();
      var currentModel = getSelectedModel();
      if (currentModel) {
        showModelConfirmation(currentModel);
      }
      $$(".err[data-err-key]").forEach(function (errEl) {
        var k = errEl.getAttribute("data-err-key");
        if (k) errEl.textContent = tr(k, errEl.textContent);
      });
      if (lastStatus) {
        showStatus(lastStatus.type, lastStatus.titleKey, lastStatus.textKey, lastStatus.withMail, lastStatus.vars, true);
      }
    });
  }
})();
