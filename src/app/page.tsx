import { Button } from "@/components/ui/Button";

export default function Home() {
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#030014]">
      {/* 배경 장식 (Gradients) */}
      <div className="pointer-events-none absolute top-[-10%] left-[-10%] h-[40%] w-[40%] rounded-full bg-purple-600/20 blur-[120px]" />
      <div className="pointer-events-none absolute right-[-10%] bottom-[-10%] h-[40%] w-[40%] rounded-full bg-indigo-600/20 blur-[120px]" />

      <div className="relative z-10 mx-auto flex max-w-4xl flex-col items-center px-4 text-center">
        {/* 상단 뱃지 */}
        <div className="mb-8 inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 backdrop-blur-md transition-colors hover:bg-white/10">
          <span className="flex h-2 w-2 animate-pulse rounded-full bg-green-400"></span>
          <span className="text-sm font-medium text-zinc-300">V1.0 is now live</span>
        </div>

        {/* 메인 타이틀 */}
        <h1 className="mb-6 bg-gradient-to-br from-white to-zinc-500 bg-clip-text text-5xl font-bold tracking-tight text-transparent drop-shadow-sm md:text-7xl">
          Fight Simulator
        </h1>

        {/* 설명 텍스트 */}
        <p className="mb-10 max-w-2xl text-lg leading-relaxed text-zinc-400 md:text-xl">
          가장 현실적이고 역동적인 시뮬레이터를 경험하세요. Next.js와 Tailwind CSS로 구축된 압도적인
          퍼포먼스와 극강의 디자인을 지금 바로 확인해보세요.
        </p>

        {/* 액션 버튼 */}
        <div className="flex flex-col items-center gap-4 sm:flex-row">
          <Button variant="primary" size="lg" className="w-full sm:w-auto">
            시작하기
          </Button>
          <Button variant="secondary" size="lg" className="w-full sm:w-auto">
            문서 보기
          </Button>
        </div>
      </div>

      {/* 장식용 그리드 라인 */}
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#4f4f4f2e_1px,transparent_1px),linear-gradient(to_bottom,#4f4f4f2e_1px,transparent_1px)] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] bg-[size:4rem_4rem]" />
    </main>
  );
}
