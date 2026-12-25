'use strict';
/* Ovozli va video qo'ng'iroq (WebRTC). Signallar ham chat kaliti bilan shifrlanadi. */
const Call = {
  cur: null,
  ringer: null,

  async start(chat, video) {
    if (Call.cur) return;
    if (!Net.ready) return toast("Server bilan aloqa yo'q");
    const c = Call.cur = { chat, cid: uid(), video, out: true, state: "Chaqirilmoqda…", queue: [] };
    Call.draw();
    try {
      await Call.media(c);
      if (Call.cur !== c) return;
      const offer = await c.pc.createOffer();
      await c.pc.setLocalDescription(offer);
      if (Call.cur !== c) return;
      const ok = await Net.signal(chat, { k: 'call', a: 'offer', cid: c.cid, video, sdp: offer.sdp });
      if (!ok) throw new Error('aloqa');
      c.limit = setTimeout(() => Call.finish('Javob berilmadi'), 45000);
      Call.ring(true);
    } catch (e) { if (Call.cur === c) Call.fail(e); }
  },

  async accept() {
    const c = Call.cur;
    if (!c || c.out || c.pc || c.busy) return;
    c.busy = true;
    c.state = 'Ulanmoqda…';
    Call.ring(false);
    Call.draw();
    try {
      await Call.media(c);
      if (Call.cur !== c) return;
      await c.pc.setRemoteDescription({ type: 'offer', sdp: c.sdp });
      await Call.drain(c);
      const answer = await c.pc.createAnswer();
      await c.pc.setLocalDescription(answer);
      await Net.signal(c.chat, { k: 'call', a: 'answer', cid: c.cid, sdp: answer.sdp });
    } catch (e) { if (Call.cur === c) Call.fail(e); }
  },

  async media(c) {
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: true, noiseSuppression: true },
      video: c.video ? { facingMode: 'user', width: { ideal: 1280 } } : false,
    });
    if (Call.cur !== c) { stream.getTracks().forEach((t) => t.stop()); return; }
    c.stream = stream;
    c.speaker = c.video;
    window.Droid?.callMode(true, c.speaker);
    const pc = c.pc = new RTCPeerConnection({ iceServers: CONFIG.ice });
    stream.getTracks().forEach((t) => pc.addTrack(t, stream));
    pc.onicecandidate = (e) => {
      if (e.candidate && Call.cur === c) Net.signal(c.chat, { k: 'call', a: 'ice', cid: c.cid, cand: e.candidate.toJSON() });
    };
    pc.ontrack = (e) => { c.remote = e.streams[0]; if (Call.cur === c) Call.draw(); };
    pc.onconnectionstatechange = () => {
      if (Call.cur !== c) return;
      if (pc.connectionState === 'connected' && !c.t0) {
        clearTimeout(c.limit);
        Call.ring(false);
        c.t0 = Date.now();
        c.tick = setInterval(Call.time, 1000);
        Call.draw();
      } else if (pc.connectionState === 'failed') Call.finish("Aloqa uzildi");
    };
    Call.draw();
  },

  async drain(c) {
    for (const cand of c.queue.splice(0)) await c.pc.addIceCandidate(cand).catch(() => {});
  },

  async onSignal(chat, m) {
    const c = Call.cur;
    if (m.a === 'offer') {
      if (c) return void Net.signal(chat, { k: 'call', a: 'busy', cid: m.cid });
      Call.cur = { chat, cid: m.cid, video: !!m.video, out: false, sdp: m.sdp, queue: [], state: m.video ? "Video qo'ng'iroq" : "Ovozli qo'ng'iroq" };
      Call.cur.limit = setTimeout(() => Call.finish(''), 50000);
      Call.draw();
      Call.ring(true);
      notify(S.peers[chat].name, "Sizga qo'ng'iroq qilmoqda");
      return;
    }
    if (!c || c.cid !== m.cid || c.chat !== chat) return;
    if (m.a === 'answer' && c.out && c.pc) {
      clearTimeout(c.limit);
      c.limit = setTimeout(() => { if (!c.t0) Call.finish("Ulanib bo'lmadi"); }, 30000);
      Call.ring(false);
      c.state = 'Ulanmoqda…';
      Call.draw();
      try {
        await c.pc.setRemoteDescription({ type: 'answer', sdp: m.sdp });
        await Call.drain(c);
      } catch (e) { Call.fail(e); }
    } else if (m.a === 'ice') {
      if (c.pc?.remoteDescription) await c.pc.addIceCandidate(m.cand).catch(() => {});
      else if (c.queue.length < 200) c.queue.push(m.cand);
    } else if (m.a === 'end') Call.finish(c.out && !c.t0 ? "Qo'ng'iroq rad etildi" : '', false);
    else if (m.a === 'busy') Call.finish('Suhbatdosh band', false);
  },

  offline() {
    if (Call.cur?.out && !Call.cur.t0) Call.finish('Suhbatdosh hozir tarmoqda emas', false);
  },
  fail(e) {
    console.error(e);
    Call.finish(['NotAllowedError', 'NotFoundError'].includes(e.name)
      ? 'Mikrofon yoki kameraga ruxsat berilmagan' : "Qo'ng'iroq amalga oshmadi");
  },

  finish(text, tell = true) {
    const c = Call.cur;
    if (!c) return;
    Call.cur = null;
    clearTimeout(c.limit);
    clearInterval(c.tick);
    Call.ring(false);
    c.stream?.getTracks().forEach((t) => t.stop());
    c.pc?.close();
    window.Droid?.callMode(false, false);
    if (tell) Net.signal(c.chat, { k: 'call', a: 'end', cid: c.cid });
    $('#call').hidden = true;
    $('#call').replaceChildren();
    if (text) toast(text);
    // Tarixga faqat qo'ng'iroq qilgan tomon yozadi, ikkinchisiga xabar bo'lib boradi
    if (c.out) sendMsg('call', { video: c.video, dur: c.t0 ? Math.round((Date.now() - c.t0) / 1000) : 0 }, null, c.chat);
  },

  ring(on) {
    clearInterval(Call.ringer?.t);
    Call.ringer?.ctx.close();
    Call.ringer = null;
    if (!on) return;
    const ctx = new AudioContext();
    const out = Call.cur.out;
    const beep = () => (out ? [[425, 0, 1]] : [[660, 0, 0.35], [880, 0.4, 0.35], [660, 0.8, 0.35]]).forEach(([f, at, len]) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      g.gain.value = out ? 0.05 : 0.16;
      o.frequency.value = f;
      o.connect(g).connect(ctx.destination);
      o.start(ctx.currentTime + at);
      o.stop(ctx.currentTime + at + len);
    });
    beep();
    Call.ringer = { ctx, t: setInterval(beep, out ? 4000 : 2200) };
  },

  time() {
    const el = $('#call .state');
    if (el && Call.cur?.t0) el.textContent = clock((Date.now() - Call.cur.t0) / 1000);
  },
  toggle(kind) {
    const t = Call.cur?.stream?.getTracks().find((x) => x.kind === kind);
    if (t) { t.enabled = !t.enabled; Call.draw(); }
  },
  draw() {
    const c = Call.cur;
    if (!c) return;
    const p = S.peers[c.chat];
    const on = (kind) => c.stream?.getTracks().find((x) => x.kind === kind)?.enabled !== false;
    const btn = (icon, label, fn, cls) => h('button', { class: cls, onclick: fn, title: label, 'aria-label': label }, svg(icon));
    const live = (tag, stream, props) => { const e = h(tag, { autoplay: true, playsInline: true, ...props }); e.srcObject = stream; return e; };
    const wait = !c.out && !c.busy;
    const box = $('#call');
    box.hidden = false;
    box.replaceChildren(...[
      c.remote && live(c.video ? 'video' : 'audio', c.remote),
      c.video && c.stream && live('video', c.stream, { muted: true, class: 'me' }),
      h('div', { class: 'info' }, !(c.video && c.t0) && avatar(p, 130), h('b', {}, p.name), h('span', { class: 'state' }, c.state)),
      h('div', { class: 'btns' },
        !wait && btn(on('audio') ? 'mic' : 'micoff', 'Mikrofon', () => Call.toggle('audio'), on('audio') ? '' : 'off'),
        !wait && c.video && btn('video', 'Kamera', () => Call.toggle('video'), on('video') ? '' : 'off'),
        !wait && window.Droid && btn('speaker', 'Karnay', () => {
          c.speaker = !c.speaker;
          window.Droid.callMode(true, c.speaker);
          Call.draw();
        }, c.speaker ? 'off' : ''),
        btn('phone', 'Tugatish', () => Call.finish(''), 'bye'),
        wait && btn('phone', 'Javob berish', Call.accept, 'yes')),
    ].filter(Boolean));
    Call.time();
  },
};
