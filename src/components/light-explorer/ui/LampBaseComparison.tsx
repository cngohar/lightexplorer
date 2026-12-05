import { getSources } from '@/data/sources'

export default function LampBaseComparison({ screwGhost, onToggle }: { screwGhost: boolean; onToggle?: () => void }) {
  return <details className="mt-2 rounded-lg border border-[#e0d3b4] bg-[#fffaf0] p-2 text-xs text-[#4a4033]">
    <summary className="cursor-pointer font-semibold">Post-1879 preview (c. 1881)</summary>
    <div className="mt-2 grid grid-cols-2 gap-2 text-center">
      <figure>
        <div aria-hidden="true" className="relative mx-auto h-18 w-20">
          <div className="absolute inset-x-6 top-0 h-12 rounded-t-full border-2 border-[#7a8a87] bg-[#e7eeea]" />
          <div className="absolute inset-x-5 top-6 h-5 border-x-4 border-[#a37545] bg-[repeating-linear-gradient(0deg,#92775a_0_1px,#d2bb96_1px_3px)]" />
          <div className="absolute inset-x-1 bottom-0 h-8 rounded-md border border-[#543e2b] bg-[#987755] shadow-inner" />
        </div>
        <figcaption className="mt-1"><strong>1879</strong><br />Flat neck strips, cord and a wooden socket</figcaption>
      </figure>
      <figure>
        <div aria-hidden="true" className="relative mx-auto h-18 w-20">
          <div className="absolute inset-x-5 top-0 h-9 rounded-t-full border-2 border-[#7a8a87] bg-[#e7eeea]" />
          <div className="absolute inset-x-5 bottom-1 h-10 rounded-b-lg border border-[#7a5735] bg-[repeating-linear-gradient(-12deg,#aa793f_0_2px,#dfb77d_2px_5px)]" />
          <div className="absolute inset-x-8 bottom-0 h-1 rounded-full bg-[#44362b]" />
        </div>
        <figcaption className="mt-1"><strong>c. 1881</strong><br />Threaded shell and end contact</figcaption>
      </figure>
    </div>
    {onToggle && <button type="button" aria-pressed={screwGhost} onClick={onToggle}
      className="mt-2 block min-h-8 rounded border border-[#cbb98e] px-2 font-semibold aria-pressed:bg-[#efe1bf]">{screwGhost ? 'Hide the 3D screw base' : 'Show the 3D screw base'}</button>}
    <a className="mt-2 inline-block text-[#345e70] underline" href={getSources(['si-screw-1881'])[0].url} target="_blank" rel="noreferrer">Smithsonian socket display</a>
  </details>
}
