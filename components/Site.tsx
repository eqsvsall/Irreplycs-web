'use client';

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import Heading from './Heading';

const APK = '/downloads/Irreplycs.apk';
const MUSIC = '/music/theme.mp3';

type Version = { version: string; size: number };

const features = [
  { n: '01', t: 'lirik berjalan', d: 'lirik ikut bergerak mengikuti lagu, dengan tombol sinkron kalau waktunya kurang pas.' },
  { n: '02', t: 'layar kunci', d: 'jam dan lirik tampil di layar kunci, lengkap dengan kontrol putar.' },
  { n: '03', t: 'poster lagu', d: 'buat poster dari lagu dan fotomu. background foto dihapus langsung di aplikasi.' },
  { n: '04', t: 'streak harian', d: 'dengar 10 menit sehari untuk menjaga api streak tetap menyala.' },
];

const faqs = [
  {
    q: 'kenapa instal pertama harus hapus versi lama?',
    a: 'aplikasi ini memakai kunci tanda tangan yang tetap. kalau versi lama kamu ditandatangani dengan kunci yang berbeda, android menolak menimpanya, jadi hapus dulu sekali saja. setelah itu, update tinggal ditimpa tanpa menghapus data.',
  },
  {
    q: 'bagaimana mengaktifkan lirik di layar kunci?',
    a: 'buka pengaturan, pilih layar kunci, tekan aktifkan, lalu beri izin tampil di atas aplikasi lain. pemutar muncul saat layar menyala dalam keadaan terkunci dan ada lagu yang sedang dimuat.',
  },
  {
    q: 'dynamic island tidak muncul, kenapa?',
    a: 'island butuh izin tampil di atas aplikasi lain. aktifkan dari pengaturan irreplycs, lalu putar sebuah lagu.',
  },
  {
    q: 'widget saya menampilkan error',
    a: 'hapus widget lama dari layar utama setelah memperbarui aplikasi, lalu tambahkan lagi dari daftar widget bernama irreplycs 4x1, 2x2, atau 4x2.',
  },
  {
    q: 'kenapa android memberi peringatan saat memasang?',
    a: 'aplikasi ini diunduh langsung, bukan dari play store, jadi android menampilkan peringatan sebelum memasang. itu wajar untuk apk di luar toko aplikasi.',
  },
];

const marquee = ['lirik berjalan', 'lirik di layar kunci', 'poster lagu', 'hapus background foto', 'streak harian'];

export default function Site() {
  const root = useRef<HTMLDivElement>(null);
  const [info, setInfo] = useState<Version | null>(null);
  const [hasMusic, setHasMusic] = useState(false);
  const [playing, setPlaying] = useState(false);
  const audio = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    fetch('/downloads/version.json')
      .then((r) => (r.ok ? (r.json() as Promise<Version>) : null))
      .then((d) => d && setInfo(d))
      .catch(() => undefined);
    // the music button only appears when a track has been placed at /music/theme.mp3
    fetch(MUSIC, { method: 'HEAD' })
      .then((r) => setHasMusic(r.ok && (r.headers.get('content-type') || '').startsWith('audio')))
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const el = root.current;
    if (!el) return;

    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
        lenis.on('scroll', ScrollTrigger.update);
        const tick = (time: number) => lenis.raf(time * 1000);
        gsap.ticker.add(tick);
        gsap.ticker.lagSmoothing(0);

        const onAnchor = (e: Event) => {
          const a = (e.currentTarget as HTMLAnchorElement).getAttribute('href');
          if (!a || a === '#') return;
          const target = document.querySelector<HTMLElement>(a);
          if (target) {
            e.preventDefault();
            lenis.scrollTo(target, { offset: -70 });
          }
        };
        const anchors = Array.from(el.querySelectorAll<HTMLAnchorElement>('a[href^="#"]'));
        anchors.forEach((a) => a.addEventListener('click', onAnchor));

        // headings: word by word
        el.querySelectorAll<HTMLElement>('[data-words]').forEach((h) => {
          gsap.from(h.querySelectorAll('.wi'), {
            yPercent: 115,
            rotate: 5,
            opacity: 0,
            duration: 0.95,
            ease: 'power4.out',
            stagger: 0.07,
            scrollTrigger: { trigger: h, start: 'top 90%', once: true },
          });
        });

        // cards, rows and blocks: enter as they come into view
        gsap.set('.reveal', { opacity: 0, y: 50 });
        ScrollTrigger.batch('.reveal', {
          start: 'top 92%',
          once: true,
          onEnter: (batch) =>
            gsap.to(batch, { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out', stagger: 0.1, overwrite: true }),
        });

        // clysxall is struck out while scrolling
        gsap.set('.sl', { rotation: -4, transformOrigin: 'left center', scaleX: 0 });
        gsap.to('.hero-strike', {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: { start: 0, end: 280, scrub: true },
        });
        gsap.to('.big-strike', {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: { trigger: '#nama', start: 'top 60%', end: 'top 20%', scrub: true },
        });
        gsap.set('.nl', { scaleX: 0, transformOrigin: 'left center' });
        gsap.to('.nl', {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: { trigger: '#nama', start: 'top 30%', end: 'top -10%', scrub: true },
        });

        // hover motion on feature rows
        const cleanups: Array<() => void> = [];
        el.querySelectorAll<HTMLElement>('.row').forEach((row) => {
          const title = row.querySelector('h3');
          const num = row.querySelector('.n');
          const enter = () => {
            gsap.to(row, { x: 14, duration: 0.4, ease: 'power3.out' });
            gsap.to(title, { x: 8, duration: 0.4, ease: 'power3.out' });
            gsap.to(num, { scale: 1.25, duration: 0.4, ease: 'back.out(2)' });
          };
          const leave = () => {
            gsap.to([row, title], { x: 0, duration: 0.5, ease: 'power3.out' });
            gsap.to(num, { scale: 1, duration: 0.4, ease: 'power3.out' });
          };
          row.addEventListener('pointerenter', enter);
          row.addEventListener('pointerleave', leave);
          cleanups.push(() => {
            row.removeEventListener('pointerenter', enter);
            row.removeEventListener('pointerleave', leave);
          });
        });

        // magnetic buttons
        el.querySelectorAll<HTMLElement>('.btn').forEach((b) => {
          const mx = gsap.quickTo(b, 'x', { duration: 0.4, ease: 'power3.out' });
          const my = gsap.quickTo(b, 'y', { duration: 0.4, ease: 'power3.out' });
          const move = (e: PointerEvent) => {
            const r = b.getBoundingClientRect();
            mx((e.clientX - (r.left + r.width / 2)) * 0.18);
            my((e.clientY - (r.top + r.height / 2)) * 0.25);
          };
          const out = () => {
            mx(0);
            my(0);
          };
          b.addEventListener('pointermove', move);
          b.addEventListener('pointerleave', out);
          cleanups.push(() => {
            b.removeEventListener('pointermove', move);
            b.removeEventListener('pointerleave', out);
          });
        });

        return () => {
          cleanups.forEach((fn) => fn());
          anchors.forEach((a) => a.removeEventListener('click', onAnchor));
          gsap.ticker.remove(tick);
          lenis.destroy();
        };
      });
    }, el);

    return () => {
      ctx.revert();
      mm.revert();
    };
  }, []);

  const getAudio = () => {
    if (!audio.current) {
      audio.current = new Audio(MUSIC);
      audio.current.loop = true;
      audio.current.volume = 0.6;
    }
    return audio.current;
  };

  const toggleMusic = () => {
    const a = getAudio();
    if (a.paused) {
      a.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
    } else {
      a.pause();
      setPlaying(false);
    }
  };

  // browsers block sound until the visitor interacts, so the first tap or key press anywhere starts the music
  useEffect(() => {
    if (!hasMusic) return;
    const start = (e: Event) => {
      if ((e.target as HTMLElement | null)?.closest?.('.music')) return;
      getAudio().play().then(() => setPlaying(true)).catch(() => undefined);
    };
    window.addEventListener('pointerdown', start, { once: true });
    window.addEventListener('keydown', start, { once: true });
    return () => {
      window.removeEventListener('pointerdown', start);
      window.removeEventListener('keydown', start);
    };
  }, [hasMusic]);

  const mb = info ? Math.round(info.size / 1048576) : 72;
  const ver = info ? info.version.replace(/^v/, '') : '4.20.1';

  return (
    <div ref={root}>
      <header className="nav">
        <div className="wrap navbar">
          <a className="brand" href="#top">
            <img src="/assets/icon.png" alt="" width={38} height={38} />
            irreplycs
          </a>
          <nav className="nav-links" aria-label="utama">
            <a className="t" href="#fitur">fitur</a>
            <a className="t" href="#unduh">unduh</a>
            <a className="t" href="#faq">faq</a>
            <a className="btn sm" href={APK} download>unduh</a>
          </nav>
        </div>
      </header>

      <main id="top">
        <div className="hero">
          <div className="wrap herogrid">
            <div>
              <span className="label reveal">irreplycs &nbsp;·&nbsp; aplikasi musik untuk android</span>
              <Heading as="h1" text="putar lagunya. *lirik* ikut jalan." />
              <p className="lead reveal">
                irreplycs adalah pemutar musik android dengan <b>lirik tersinkron</b> di layar kunci, dynamic island yang bisa diketuk,
                widget layar utama, pembuat poster lagu, dan streak harian yang menjaga kebiasaan dengarmu.
              </p>
              <div className="cta reveal">
                <a className="btn pill" href={APK} download>
                  <span className="dot" />
                  unduh untuk android
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 4v14M6 12l6 6 6-6" /></svg>
                </a>
              </div>
              <p className="meta mono reveal">versi {ver} · {mb} mb · android 10+ · dikembangkan oleh eqsvsall</p>
              <p className="was reveal">
                dulu <span className="strike">clysxall<i className="sl hero-strike" /></span>, sekarang irreplycs
              </p>
            </div>
            <div className="stage" role="img" aria-label="logo irreplycs: huruf p dengan bintang di ujungnya, tergambar bertahap">
              <div className="logo" aria-hidden="true">
                <img className="l" src="/assets/p_line.png" alt="" />
                <img className="b" src="/assets/p_bowl.png" alt="" />
                <img className="s" src="/assets/p_star.png" alt="" />
              </div>
              <div className="tag" aria-hidden="true">irreplycs<i /></div>
            </div>
          </div>
        </div>

        <div className="marquee" aria-hidden="true">
          <div className="track">
            {[0, 1].map((k) => (
              <div className="set" key={k}>
                {marquee.map((m) => (
                  <span key={`${k}${m}`}>{m}</span>
                ))}
              </div>
            ))}
          </div>
        </div>

        <section className="rename" id="nama">
          <div className="wrap">
            <p className="big">
              <span className="line">dulu <span className="old">clysxall<i className="sl big-strike" /></span>.</span>
              <span className="line">sekarang <span className="new">irreplycs<i className="nl" /></span>.</span>
            </p>
            <p className="sub reveal">aplikasi yang sama, nama baru. yang lama tinggal dicoret.</p>
          </div>
        </section>

        <section id="fitur">
          <div className="wrap">
            <Heading text="isi di *dalamnya*" />
            <ul className="feat">
              {features.map((f) => (
                <li className="row reveal" key={f.n}>
                  <span className="n">{f.n}</span>
                  <h3>{f.t}</h3>
                  <p>{f.d}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="dl" id="unduh">
          <div className="wrap">
            <Heading text="unduh *irreplycs*" />
            <div className="stats reveal">
              <div><b>v{ver}</b><span>versi</span></div>
              <div><b>android 10+</b><span>sistem</span></div>
              <div><b>eqsvsall</b><span>pengembang</span></div>
            </div>
            <a className="btn" href={APK} download>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3v12m0 0l-5-5m5 5l5-5M5 20h14" /></svg>
              unduh apk
            </a>
            <div className="tbl">
              <div className="reveal"><span>sistem</span><p>android 10 atau yang lebih baru</p></div>
              <div className="reveal"><span>bahasa</span><p>indonesia</p></div>
              <div className="reveal"><span>paket</span><p>com.vexlune.app</p></div>
              <div className="reveal"><span>ukuran</span><p>{mb} mb</p></div>
            </div>
            <p className="small reveal">unduh irreplycs hanya dari halaman ini.</p>
          </div>
        </section>

        <section className="faq" id="faq">
          <div className="wrap">
            <Heading text="pertanyaan yang *sering* muncul" />
            {faqs.map((f) => (
              <details className="reveal" key={f.q}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </section>
      </main>

      <footer>
        <div className="wrap foot">
          <p className="credit">beberapa aplikasi dan web ini terinspirasi dari auvalys, developer dapz.dev</p>
          <p className="dev"><b>irreplycs</b>, dulu clysxall · developed by eqsvsall</p>
        </div>
      </footer>

      {hasMusic && (
        <button className={playing ? 'music on' : 'music'} onClick={toggleMusic} aria-pressed={playing}>
          <span className="eq" aria-hidden="true"><i /><i /><i /></span>
          {playing ? 'jeda musik' : 'putar musik'}
        </button>
      )}
    </div>
  );
}
