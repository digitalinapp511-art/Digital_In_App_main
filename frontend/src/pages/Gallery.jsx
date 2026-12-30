import fun1 from "../assets/fun1.png";
import fun2 from "../assets/fun2.jpeg";
import fun3 from "../assets/fun3.jpeg";
import go1 from "../assets/go1.jpeg";
import go2 from "../assets/go2.jpeg";
import go3 from "../assets/go3.png";
import team1 from "../assets/team1.jpeg";
import team2 from "../assets/team2.jpeg";
import team3 from "../assets/team3.jpeg";

const galleryData = [
  { title: "Grand Opening", subtitle: "Celebrating our Dehradun office launch.", images: [go1, go2, go3] },
  { title: "Our Team", subtitle: "The people building products together.", images: [team1, team2, team3] },
  { title: "Culture & Fun Fridays", subtitle: "Moments outside code reviews and sprints.", images: [fun1, fun2, fun3] },
];

function Gallery() {
  return (
    <main className="bg-[#FAFAFA] text-slate-900">
      <section className="relative overflow-hidden bg-[#09090B] py-20 text-white">
        <div className="pointer-events-none absolute inset-0 bg-tech-grid-dark opacity-70" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="font-mono-tech text-[11px] font-medium uppercase tracking-[0.18em] text-indigo-400">
            Life at Digital In App
          </p>
          <h1 className="mt-4 font-display text-4xl font-extrabold tracking-tight md:text-5xl">
            Gallery
          </h1>
          <p className="mt-4 max-w-2xl text-[16px] leading-7 text-slate-400">
            Snapshots from our Dehradun studio, team milestones, and celebrations.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl space-y-16 px-4 py-20 sm:px-6 lg:px-8">
        {galleryData.map((section) => (
          <div key={section.title}>
            <h2 className="font-display text-2xl font-extrabold tracking-tight text-slate-950">
              {section.title}
            </h2>
            <p className="mt-1 text-sm text-slate-500">{section.subtitle}</p>
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {section.images.map((img, idx) => (
                <div
                  key={idx}
                  className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
                >
                  <img
                    src={img}
                    alt={`${section.title} ${idx + 1}`}
                    loading="lazy"
                    className="aspect-[4/3] w-full object-cover transition duration-500 hover:scale-105"
                  />
                </div>
              ))}
            </div>
          </div>
        ))}
      </section>
    </main>
  );
}

export default Gallery;
