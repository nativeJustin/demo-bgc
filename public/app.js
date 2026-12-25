// Mock background check flow. Nothing is sent or stored; all state lives in this page.
// URL parameters: partner, logo (image URL), color (hex without #), vendor, first, last.
(() => {
  const params = new URLSearchParams(location.search);
  const partner = params.get("partner") || "Your employer";
  const vendor = params.get("vendor") || "Demo Background Check";
  const first = params.get("first") || "Jordan";
  const last = params.get("last") || "Sample";
  const logo = params.get("logo");
  const color = params.get("color");

  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => [...document.querySelectorAll(sel)];

  $$("[data-partner]").forEach((el) => (el.textContent = partner));
  $$("[data-vendor]").forEach((el) => (el.textContent = vendor));
  $$("[data-first-name]").forEach((el) => (el.textContent = first));
  document.title = `${vendor} · ${partner}`;
  if (color && /^[0-9a-f]{3,8}$/i.test(color)) document.documentElement.style.setProperty("--accent", `#${color}`);
  if (logo) {
    const img = $("#partner-logo");
    img.src = logo;
    img.alt = partner;
    img.hidden = false;
    $("#partner-initial").hidden = true;
  } else {
    $("#partner-initial").textContent = partner.trim().charAt(0).toUpperCase() || "A";
  }

  // Steps
  const steps = $$(".step");
  let index = 0;
  const show = (i) => {
    index = Math.max(0, Math.min(steps.length - 1, i));
    steps.forEach((s, n) => (s.hidden = n !== index));
    $("#progress").style.width = `${(index / (steps.length - 1)) * 100}%`;
    window.scrollTo({ top: 0 });
    onEnter(steps[index].dataset.step);
  };
  $$("[data-back]").forEach((b) => b.addEventListener("click", () => show(index - 1)));
  $$("[data-next]").forEach((b) =>
    b.addEventListener("click", () => {
      if (b.id === "info-next" && !validateInfo()) return;
      show(index + 1);
    }),
  );

  // Disclosure: must reach the bottom
  const doc = $("#disclosure-doc");
  const checkScrolled = () => {
    if (doc.scrollTop + doc.clientHeight >= doc.scrollHeight - 8) $("#disclosure-next").disabled = false;
  };
  doc.addEventListener("scroll", checkScrolled);

  // Authorization
  const sig = $("#signature");
  const updateAuth = () => {
    $("#sig-preview").textContent = sig.value;
    $("#auth-next").disabled = !($("#auth-consent").checked && sig.value.trim().length >= 3);
  };
  sig.addEventListener("input", updateAuth);
  $("#auth-consent").addEventListener("change", updateAuth);
  $("#sig-date").textContent = new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });

  // Personal info, prefilled with obviously fake data
  const form = $("#info-form");
  const sample = {
    first,
    last,
    dob: "04/12/1994",
    ssn: "•••-••-6789",
    address: "1200 Sample St, Denver, CO 80202",
    email: `${first}.${last}@example.com`.toLowerCase(),
    phone: "(555) 010-2468",
    dl: "D000-1234-5678",
    dlState: "CO",
  };
  Object.entries(sample).forEach(([k, v]) => (form.elements[k].value = v));
  const validateInfo = () => {
    let ok = true;
    [...form.elements].forEach((el) => {
      const bad = el.required && !el.value.trim();
      el.classList.toggle("invalid", bad);
      if (bad) ok = false;
    });
    return ok;
  };

  // Review
  const labels = {
    first: "First name", last: "Last name", dob: "Date of birth", ssn: "SSN",
    address: "Address", email: "Email", phone: "Phone", dl: "Driver's license", dlState: "License state",
  };
  const onEnter = (step) => {
    if (step === "disclosure") checkScrolled();
    if (step === "review") {
      $("#summary").innerHTML = "";
      Object.keys(labels).forEach((k) => {
        const dt = document.createElement("dt");
        dt.textContent = labels[k];
        const dd = document.createElement("dd");
        dd.textContent = form.elements[k].value;
        $("#summary").append(dt, dd);
      });
      $("#summary-sig").textContent = `Signed by ${sig.value.trim()}`;
    }
  };

  // Submit
  $("#submit").addEventListener("click", (e) => {
    const btn = e.currentTarget;
    btn.classList.add("loading");
    btn.textContent = "Submitting";
    setTimeout(() => {
      const id = "BGC-" + Math.random().toString(36).slice(2, 8).toUpperCase();
      $("#order-id").textContent = id;
      show(steps.length - 1);
      // Lets a host page react if it listens; the Onboarded form ignores it.
      window.parent?.postMessage({ type: "demo-bgc:completed", orderId: id }, "*");
    }, 1400);
  });

  show(0);
})();
