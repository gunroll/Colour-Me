import Header from "../components/Header";

export default function About() {
  return (
    <div className="flex min-h-dvh flex-col bg-[#fbfaf6]">
      <Header />
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col gap-4 px-6 py-10">
        <h1 className="font-display text-2xl font-bold tracking-tight text-neutral-900">
          About Colour Reveal
        </h1>
        <p className="text-sm leading-relaxed text-neutral-600">
          Colour Reveal turns a short message into an abstract
          colour-by-numbers artwork. The composition looks like an
          intentional piece of design — irregular shapes, considered
          colours — but hidden inside it is a phrase only colour can reveal.
        </p>
        <p className="text-sm leading-relaxed text-neutral-600">
          Pick a message, choose a style, and generate a puzzle. Share the
          link with someone. As they colour it in, the message slowly comes
          into focus, and only becomes obvious once the very last region is
          filled.
        </p>
        <p className="text-sm leading-relaxed text-neutral-600">
          Every puzzle is generated entirely in your browser from a seed —
          nothing is stored on a server, so a link is all it takes to
          reproduce the exact same artwork for anyone who opens it.
        </p>
      </div>
    </div>
  );
}
