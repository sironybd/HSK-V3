import { ARCHIVE } from '../data/archive';
import { HSK_LEVELS } from '../data/hskLevels';

export function HskIntroSection() {
  return (
    <section id="about" className="py-14 lg:py-20 bg-[#F6F7F8] border-b border-[#E2E5E9]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Narrative */}
          <div className="lg:col-span-5">
            <p className="text-xs font-mono text-[#6B7280]">About the Standard</p>
            <h2 className="mt-2 font-serif text-2xl sm:text-3xl font-medium text-[#111827]">
              Understanding HSK 3.0
            </h2>
            <p className="mt-4 text-sm sm:text-base text-[#4B5563] leading-relaxed">
              HSK 3.0 (<em>International Chinese Language Education Chinese Proficiency Grading Standards</em>) expands the classic six-level exam into a structured <strong>three-band, nine-level</strong> system—Elementary (1–3), Intermediate (4–6), and Advanced (7–9).
            </p>
            <p className="mt-3 text-sm text-[#4B5563] leading-relaxed">
              It introduces separate goals for <strong>character recognition</strong> (reading) and <strong>handwriting</strong> (writing from memory), alongside a stronger focus on real spoken listening and grammar mastery from the very beginning.
            </p>

            <dl className="mt-6 pt-5 border-t border-[#E2E5E9] space-y-3 text-sm">
              <div className="flex items-baseline justify-between gap-4">
                <dt className="text-[#4B5563]">Elementary Band</dt>
                <dd className="font-mono text-xs text-[#111827]">Levels 1, 2 &amp; 3</dd>
              </div>
              <div className="flex items-baseline justify-between gap-4">
                <dt className="text-[#4B5563]">Intermediate Band</dt>
                <dd className="font-mono text-xs text-[#111827]">Levels 4, 5 &amp; 6</dd>
              </div>
              <div className="flex items-baseline justify-between gap-4">
                <dt className="text-[#4B5563]">Advanced Band</dt>
                <dd className="font-mono text-xs text-[#6B7280]">Levels 7–9 (beyond this library)</dd>
              </div>
            </dl>
          </div>

          {/* Right Official Level 1–4 Syllabus Table */}
          <div className="lg:col-span-7">
            <div className="bg-white border border-[#E2E5E9] rounded-md overflow-hidden">
              <div className="px-5 py-3.5 border-b border-[#E2E5E9] flex items-baseline justify-between gap-4">
                <h3 className="text-sm font-semibold text-[#111827]">
                  Levels 1–4 proficiency requirements
                </h3>
                <span className="text-xs font-mono text-[#6B7280]">Cumulative totals</span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-[#F9FAFB] border-b border-[#E2E5E9] text-xs text-[#4B5563]">
                      <th className="py-3 px-4 font-medium whitespace-nowrap">Level</th>
                      <th className="py-3 px-4 font-medium text-right whitespace-nowrap">Words</th>
                      <th className="py-3 px-4 font-medium text-right whitespace-nowrap">Read Chars</th>
                      <th className="py-3 px-4 font-medium text-right whitespace-nowrap">Write Chars</th>
                      <th className="py-3 px-4 font-medium text-right whitespace-nowrap">Grammar</th>
                      <th className="py-3 px-4 font-medium text-right whitespace-nowrap">Library Files</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EFF1F4]">
                    {HSK_LEVELS.map((lvl) => {
                      const stats = ARCHIVE.levels.find((l) => l.level === lvl.level);
                      return (
                        <tr key={lvl.level} className="hover:bg-[#F9FAFB]">
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <div className="font-medium text-[#111827]">HSK {lvl.level}</div>
                            <div className="text-xs text-[#6B7280]">{lvl.bandLabel.replace(' Band', '')}</div>
                          </td>
                          <td className="py-3.5 px-4 text-right font-mono tabular-nums text-[#111827]">
                            {lvl.wordsCumulative.toLocaleString()}
                          </td>
                          <td className="py-3.5 px-4 text-right font-mono tabular-nums text-[#374151]">
                            {lvl.recognitionChars.toLocaleString()}
                          </td>
                          <td className="py-3.5 px-4 text-right font-mono tabular-nums text-[#374151]">
                            {lvl.handwritingChars === 0 ? '—' : lvl.handwritingChars}
                          </td>
                          <td className="py-3.5 px-4 text-right font-mono tabular-nums text-[#374151]">
                            {lvl.grammarPoints}
                          </td>
                          <td className="py-3.5 px-4 text-right font-mono tabular-nums text-xs text-[#6B7280] whitespace-nowrap">
                            {stats?.audioCount ?? 0} MP3 · {stats?.pdfCount ?? 0} PDF
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            <p className="mt-3 text-xs text-[#6B7280] leading-relaxed">
              Levels 1 and 2 share a 100-character handwriting foundation introduced across elementary study. Grammar counts represent new items required at each individual level.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
