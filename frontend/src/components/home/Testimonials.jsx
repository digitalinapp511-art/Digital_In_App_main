import { memo, useEffect } from "react";
import { Star } from "lucide-react";
import video2 from "../../assets/Video2.mp4";
import video1 from "../../assets/Video1.mp4";
import video1Poster from "../../assets/Video1-poster.jpg";
import video2Poster from "../../assets/Video2-poster.jpg";
import { useSiteConfig } from "../../context/SiteConfigContext";

const reviews = [
  {
    text: "Digital In App designed a very professional website for my company. The team paid attention to every detail and delivered right on schedule. Completely satisfied with their work.",
    name: "Rahul Sharma",
    role: "Founder, RS Traders",
    initials: "RS",
  },
  {
    text: "We really liked the services of Digital In App. Excellent work on our website, GMB page, Google Ads, Meta Ads, and SEO. Very professional team with strong results.",
    name: "Jagdish Nath Goswami",
    role: "Founder & CEO, Jrhotel Guest Place",
    initials: "JG",
  },
  {
    text: "The Digital In App team delivered a clean, modern, and reliable digital solution. Their communication, design sense, and ongoing support were very helpful for our growth.",
    name: "Nathan Junior",
    role: "CEO, Hi-Tech Parks",
    initials: "NJ",
  },
];

const videoReviews = [
  {
    video: video1,
    poster: video1Poster,
    name: "Digvijay Singh",
    role: "Founder, Tattoo Galaxy",
    desc: "Client video testimonial from Digvijay Singh, Founder of Tattoo Galaxy, reviewing Digital In App's web & digital engineering delivery.",
  },
  {
    video: video2,
    poster: video2Poster,
    name: "Enock",
    role: "Founder, NIGOOT",
    desc: "Client video testimonial from Enock, Founder of NIGOOT, sharing feedback on working with Digital In App Pvt. Ltd.",
  },
];

const Testimonials = memo(() => {
  const { config } = useSiteConfig();
  const list = config.testimonials || reviews;

  useEffect(() => {
    const id = "dia-video-schema";
    document.getElementById(id)?.remove();
    const s = document.createElement("script");
    s.id = id;
    s.type = "application/ld+json";
    s.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@graph": videoReviews.map((v) => ({
        "@type": "VideoObject",
        name: `${v.name} (${v.role}) — Digital In App Client Review`,
        description: v.desc,
        thumbnailUrl: `https://digitalinapp.in/images/og-default.png`,
        uploadDate: "2026-06-01T00:00:00+05:30",
        publisher: {
          "@type": "Organization",
          name: "Digital In App Pvt. Ltd.",
          logo: { "@type": "ImageObject", url: "https://digitalinapp.in/logo.png" },
        },
      })),
    });
    document.head.appendChild(s);
    return () => document.getElementById(id)?.remove();
  }, []);
  return (
    <section className="border-t border-slate-200/80 bg-white py-20 md:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="font-mono-tech text-[11px] font-medium uppercase tracking-[0.18em] text-indigo-600">
            Client Feedback
          </p>
          <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-slate-950 md:text-4xl">
            Trusted by founders &amp; business leaders
          </h2>
        </div>

        {/* TEXT TESTIMONIALS */}
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {list.map((item) => (
            <div
              key={item.name}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-[#FAFAFA] p-7"
            >
              <div>
                <div className="flex gap-1 text-amber-400">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} size={14} fill="currentColor" />
                  ))}
                </div>
                <p className="mt-5 text-sm leading-7 text-slate-700">
                  “{item.text}”
                </p>
              </div>

              <div className="mt-7 flex items-center gap-3 border-t border-slate-200/80 pt-5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-950 font-display text-xs font-bold text-white">
                  {item.initials}
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-950">{item.name}</p>
                  <p className="text-xs text-slate-500">{item.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* VIDEO TESTIMONIALS */}
        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {videoReviews.map((item) => (
            <div
              key={item.name}
              className="overflow-hidden rounded-2xl border border-slate-200 bg-[#09090B] text-white"
            >
              <video
                controls
                preload="none"
                playsInline
                poster={item.poster}
                aria-label={`${item.name} — ${item.role} video review`}
                className="aspect-video w-full bg-slate-950 object-cover"
              >
                <source src={item.video} type="video/mp4" />
              </video>
              <div className="flex items-center justify-between px-6 py-4">
                <div>
                  <p className="font-display text-sm font-bold text-white">
                    {item.name}
                  </p>
                  <p className="text-xs text-slate-400">{item.role}</p>
                </div>
                <span className="rounded-full border border-white/10 bg-white/[0.06] px-3 py-1 font-mono-tech text-[10px] uppercase tracking-wider text-slate-300">
                  Video Review
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
});

export default Testimonials;
