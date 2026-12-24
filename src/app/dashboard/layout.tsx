import { FooterBar } from "@/components/FooterBar";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#f3f5f8]">
      <div className="mx-auto max-w-[1400px] px-4 py-4">{children}</div>
      <FooterBar />
    </div>
  );
}
